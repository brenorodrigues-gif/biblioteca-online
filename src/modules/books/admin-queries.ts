import type { SupabaseClient } from '@supabase/supabase-js';
import { ADMIN_PAGE_SIZE, SECTION_LIMITS, type BookStatus } from '@/lib/constants';
import { createServerSupabase } from '@/lib/supabase/server';
import { requireAdmin } from '@/modules/auth/session';
import { isUuid } from '@/modules/media/validation';
import { TABLES } from '@/types/database';
import { runBookSearch } from './queries';
import {
  BOOK_FULL_SELECT,
  BOOK_SUMMARY_SELECT,
  mapBook,
  mapBookSummary,
  type Book,
  type BookSummary,
  type CatalogResult,
  type RawBook,
  type RawBookSummary,
} from './types';

/**
 * Consultas do painel. Todas conferem antes se quem pede é administrador
 * e enxergam também os rascunhos.
 */

export type AdminBookFilters = {
  search: string;
  status: BookStatus | 'all';
  page: number;
};

/** Lê os filtros da lista do painel a partir do endereço da página. */
export function parseAdminBookFilters(
  params: Record<string, string | string[] | undefined>,
): AdminBookFilters {
  const one = (key: string): string => {
    const value = params[key];
    return (Array.isArray(value) ? (value[0] ?? '') : (value ?? '')).trim();
  };

  const statusValue = one('situacao');
  const status: AdminBookFilters['status'] =
    statusValue === 'published' || statusValue === 'draft' ? statusValue : 'all';

  const page = Number.parseInt(one('pagina'), 10);

  return {
    search: one('q').slice(0, 100),
    status,
    page: Number.isFinite(page) && page > 0 ? Math.min(page, 10000) : 1,
  };
}

/** Lista de livros do painel, na ordem de exibição do catálogo. */
export async function listBooksForAdmin(filters: AdminBookFilters): Promise<CatalogResult> {
  await requireAdmin();
  const supabase = await createServerSupabase();

  return runBookSearch(supabase, {
    search: filters.search,
    category: '',
    author: '',
    status: filters.status,
    sort: 'ordem',
    page: filters.page,
    pageSize: ADMIN_PAGE_SIZE,
  });
}

/** Livro completo, para o formulário e para a prévia. Inclui rascunhos. */
export async function getBookForAdmin(id: string): Promise<Book | null> {
  await requireAdmin();
  if (!isUuid(id)) return null;

  const supabase = await createServerSupabase();

  const { data, error } = await supabase
    .from(TABLES.books)
    .select(BOOK_FULL_SELECT)
    .eq('id', id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? mapBook(data as unknown as RawBook) : null;
}

export type DashboardStats = {
  totalBooks: number;
  publishedBooks: number;
  draftBooks: number;
  totalCategories: number;
  totalAuthors: number;
  latestBooks: BookSummary[];
};

async function countRows(
  supabase: SupabaseClient,
  table: string,
  status?: BookStatus,
): Promise<number> {
  let query = supabase.from(table).select('id', { count: 'exact', head: true });
  if (status) query = query.eq('status', status);

  const { count, error } = await query;
  if (error) throw new Error(error.message);
  return count ?? 0;
}

/** Números e últimos livros mostrados na tela inicial do painel. */
export async function getDashboardStats(): Promise<DashboardStats> {
  await requireAdmin();
  const supabase = await createServerSupabase();

  const [totalBooks, publishedBooks, draftBooks, totalCategories, totalAuthors, latest] =
    await Promise.all([
      countRows(supabase, TABLES.books),
      countRows(supabase, TABLES.books, 'published'),
      countRows(supabase, TABLES.books, 'draft'),
      countRows(supabase, TABLES.categories),
      countRows(supabase, TABLES.authors),
      supabase
        .from(TABLES.books)
        .select(BOOK_SUMMARY_SELECT)
        .eq('book_images.kind', 'front_cover')
        .order('created_at', { ascending: false })
        .limit(SECTION_LIMITS.latestInDashboard),
    ]);

  if (latest.error) throw new Error(latest.error.message);

  return {
    totalBooks,
    publishedBooks,
    draftBooks,
    totalCategories,
    totalAuthors,
    latestBooks: ((latest.data ?? []) as unknown as RawBookSummary[]).map(mapBookSummary),
  };
}
