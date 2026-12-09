import { cache } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { CATALOG_PAGE_SIZE, SECTION_LIMITS, type BookStatus } from '@/lib/constants';
import { publicQuery } from '@/lib/public-query';
import { createPublicClient } from '@/lib/supabase/public';
import { isValidSlug } from '@/lib/utils/slug';
import { DB_FUNCTIONS, TABLES, type SearchBooksRow } from '@/types/database';
import {
  BOOK_FULL_SELECT,
  BOOK_SUMMARY_SELECT,
  mapBook,
  mapBookSummary,
  type Book,
  type BookSummary,
  type CatalogFilters,
  type CatalogResult,
  type RawBook,
  type RawBookSummary,
} from './types';

// ---------------------------------------------------------------------------
// Busca paginada (compartilhada entre o catálogo e a lista do painel)
// ---------------------------------------------------------------------------

export type BookSearchParams = {
  search: string;
  category: string;
  author: string;
  status: BookStatus | 'all';
  sort: string;
  page: number;
  pageSize: number;
};

export function emptyCatalogResult(page: number, pageSize: number): CatalogResult {
  return { books: [], total: 0, page, pageSize, pageCount: 0 };
}

/**
 * Faz a busca em dois passos:
 *  1. a função search_books do banco devolve os livros da página, já na ordem certa;
 *  2. uma segunda consulta traz os dados desses livros (autores, categoria e capa).
 */
export async function runBookSearch(
  supabase: SupabaseClient,
  params: BookSearchParams,
): Promise<CatalogResult> {
  const pageSize = Math.min(Math.max(1, params.pageSize), 100);
  const page = Math.max(1, Math.floor(params.page) || 1);

  const { data: found, error } = await supabase.rpc(DB_FUNCTIONS.searchBooks, {
    p_search: params.search || null,
    p_category: params.category || null,
    p_author: params.author || null,
    p_status: params.status,
    p_sort: params.sort,
    p_limit: pageSize,
    p_offset: (page - 1) * pageSize,
  });

  if (error) throw new Error(error.message);

  const rows = (found ?? []) as unknown as SearchBooksRow[];
  if (rows.length === 0) return emptyCatalogResult(page, pageSize);

  const ids = rows.map((row) => row.book_id);
  const total = Number(rows[0].total_count) || rows.length;

  const { data, error: booksError } = await supabase
    .from(TABLES.books)
    .select(BOOK_SUMMARY_SELECT)
    .in('id', ids)
    .eq('book_images.kind', 'front_cover');

  if (booksError) throw new Error(booksError.message);

  const byId = new Map<string, BookSummary>();
  for (const raw of (data ?? []) as unknown as RawBookSummary[]) {
    byId.set(raw.id, mapBookSummary(raw));
  }

  // Mantém a ordem definida pelo banco.
  const books: BookSummary[] = [];
  for (const id of ids) {
    const book = byId.get(id);
    if (book) books.push(book);
  }

  return { books, total, page, pageSize, pageCount: Math.ceil(total / pageSize) };
}

// ---------------------------------------------------------------------------
// Catálogo
// ---------------------------------------------------------------------------

/** Página do catálogo, com busca, filtros e ordenação. Só livros publicados. */
export async function searchCatalog(filters: CatalogFilters): Promise<CatalogResult> {
  return publicQuery('catálogo', emptyCatalogResult(filters.page, CATALOG_PAGE_SIZE), () =>
    runBookSearch(createPublicClient(), {
      search: filters.search,
      category: filters.category,
      author: filters.author,
      status: 'published',
      sort: filters.sort,
      page: filters.page,
      pageSize: CATALOG_PAGE_SIZE,
    }),
  );
}

/** Quantos livros publicados existem no acervo. Usado na apresentação da biblioteca. */
export async function countPublishedBooks(): Promise<number> {
  return publicQuery('contagem de livros', 0, async () => {
    const { count, error } = await createPublicClient()
      .from(TABLES.books)
      .select('id', { count: 'exact', head: true })
      .eq('status', 'published');

    if (error) throw new Error(error.message);
    return count ?? 0;
  });
}

// ---------------------------------------------------------------------------
// Vitrines da página inicial
// ---------------------------------------------------------------------------

type ShelfKind = 'featured' | 'releases' | 'popular' | 'latest';

async function loadShelf(kind: ShelfKind, limit: number): Promise<BookSummary[]> {
  return publicQuery('vitrines', [], async () => {
    let query = createPublicClient()
      .from(TABLES.books)
      .select(BOOK_SUMMARY_SELECT)
      .eq('status', 'published')
      .eq('book_images.kind', 'front_cover');

    if (kind === 'featured') query = query.eq('is_featured', true);
    if (kind === 'releases') query = query.eq('is_new_release', true);
    if (kind === 'popular') query = query.gt('view_count', 0);

    const ordered =
      kind === 'popular'
        ? query.order('view_count', { ascending: false })
        : kind === 'latest'
          ? query.order('published_at', { ascending: false, nullsFirst: false })
          : query.order('display_order', { ascending: true });

    const { data, error } = await ordered.order('created_at', { ascending: false }).limit(limit);

    if (error) throw new Error(error.message);
    return ((data ?? []) as unknown as RawBookSummary[]).map(mapBookSummary);
  });
}

/** Livros marcados como destaque no painel. */
export async function getFeaturedBooks(limit: number = SECTION_LIMITS.featured) {
  return loadShelf('featured', limit);
}

/** Livros marcados como lançamento no painel. */
export async function getNewReleases(limit: number = SECTION_LIMITS.releases) {
  return loadShelf('releases', limit);
}

/** Livros mais visitados. A seção só aparece se estiver ligada nas configurações. */
export async function getPopularBooks(limit: number = SECTION_LIMITS.popular) {
  return loadShelf('popular', limit);
}

/** Últimos livros publicados. Usado quando ainda não há destaques. */
export async function getLatestBooks(limit: number = SECTION_LIMITS.featured) {
  return loadShelf('latest', limit);
}

// ---------------------------------------------------------------------------
// Página do livro
// ---------------------------------------------------------------------------

async function loadBookBySlug(slug: string): Promise<Book | null> {
  if (!isValidSlug(slug)) return null;

  return publicQuery('livro', null, async () => {
    const { data, error } = await createPublicClient()
      .from(TABLES.books)
      .select(BOOK_FULL_SELECT)
      .eq('slug', slug)
      .eq('status', 'published')
      .maybeSingle();

    if (error) throw new Error(error.message);
    return data ? mapBook(data as unknown as RawBook) : null;
  });
}

/** Livro publicado, pelo endereço. Devolve null quando não existe ou está em rascunho. */
export const getBookBySlug = cache(loadBookBySlug);

/** Outros livros da mesma categoria. Sem categoria, traz livros do catálogo. */
export async function getRelatedBooks(
  book: Pick<Book, 'id' | 'category'>,
  limit: number = SECTION_LIMITS.related,
): Promise<BookSummary[]> {
  return publicQuery('relacionados', [], async () => {
    const supabase = createPublicClient();

    const load = async (categoryId: string | null): Promise<BookSummary[]> => {
      let query = supabase
        .from(TABLES.books)
        .select(BOOK_SUMMARY_SELECT)
        .eq('status', 'published')
        .neq('id', book.id)
        .eq('book_images.kind', 'front_cover');

      if (categoryId) query = query.eq('category_id', categoryId);

      const { data, error } = await query
        .order('display_order', { ascending: true })
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) throw new Error(error.message);
      return ((data ?? []) as unknown as RawBookSummary[]).map(mapBookSummary);
    };

    if (book.category) {
      const sameCategory = await load(book.category.id);
      if (sameCategory.length > 0) return sameCategory;
    }

    return load(null);
  });
}

// ---------------------------------------------------------------------------
// Mapa do site
// ---------------------------------------------------------------------------

export type PublishedBookEntry = {
  slug: string;
  updatedAt: string;
};

/** Endereço e data de alteração de todos os livros publicados (para o sitemap). */
export async function getPublishedBookEntries(): Promise<PublishedBookEntry[]> {
  return publicQuery('sitemap', [], async () => {
    const supabase = createPublicClient();
    const entries: PublishedBookEntry[] = [];
    const batchSize = 1000;

    for (let from = 0; from < 50000; from += batchSize) {
      const { data, error } = await supabase
        .from(TABLES.books)
        .select('slug, updated_at')
        .eq('status', 'published')
        .order('created_at', { ascending: true })
        .range(from, from + batchSize - 1);

      if (error) throw new Error(error.message);

      const rows = (data ?? []) as unknown as Array<{ slug: string; updated_at: string }>;
      for (const row of rows) entries.push({ slug: row.slug, updatedAt: row.updated_at });

      if (rows.length < batchSize) break;
    }

    return entries;
  });
}
