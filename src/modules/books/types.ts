import {
  BOOK_IMAGE_KIND_LABELS,
  BOOK_IMAGE_KINDS,
  CATALOG_SORT_OPTIONS,
  DEFAULT_CATALOG_SORT,
  type BookImageKind,
  type BookStatus,
  type CatalogSort,
} from '@/lib/constants';
import { sanitizeRichText, type RichTextDoc } from '@/lib/rich-text';
import { bookImageUrl } from '@/lib/storage-url';
import type { AuthorRow, BookImageRow, BookRow, CategoryRow } from '@/types/database';

/**
 * Livros: formato dos dados e conversão das linhas do banco para esse formato.
 */

// ---------------------------------------------------------------------------
// Formato dos dados
// ---------------------------------------------------------------------------

/** Informação editorial livre. Exemplo: { label: 'Tradução', value: 'Fulano' } */
export type ExtraInfoItem = {
  label: string;
  value: string;
};

export type BookImage = {
  id: string;
  kind: BookImageKind;
  storagePath: string;
  url: string;
  altText: string;
  width: number | null;
  height: number | null;
  sortOrder: number;
};

export type BookAuthorRef = {
  id: string;
  slug: string;
  name: string;
};

export type BookCategoryRef = {
  id: string;
  slug: string;
  name: string;
};

/** Resumo de um livro: o que as listas e vitrines precisam. */
export type BookSummary = {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  authors: BookAuthorRef[];
  category: BookCategoryRef | null;
  cover: BookImage | null;
  publicationYear: number | null;
  status: BookStatus;
  isFeatured: boolean;
  isNewRelease: boolean;
  displayOrder: number;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
};

/** Livro completo: o que a página do livro e o formulário precisam. */
export type Book = BookSummary & {
  synopsis: string;
  description: RichTextDoc;
  genre: string;
  publisher: string;
  pageCount: number | null;
  language: string;
  format: string;
  isbn: string;
  edition: string;
  dimensions: string;
  extraInfo: ExtraInfoItem[];
  /** Todas as imagens: capa, contracapa, lombada, orelhas e galeria, nesta ordem. */
  images: BookImage[];
  seoTitle: string;
  seoDescription: string;
};

/** Resposta de salvar ou duplicar um livro. */
export type SavedBook = {
  id: string;
  slug: string;
};

/** Filtros do catálogo. Cada um corresponde a um trecho do endereço da página. */
export type CatalogFilters = {
  search: string;
  category: string;
  author: string;
  sort: CatalogSort;
  page: number;
};

/** Uma página de resultados. */
export type CatalogResult = {
  books: BookSummary[];
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
};

// ---------------------------------------------------------------------------
// Campos pedidos ao banco
// ---------------------------------------------------------------------------

const BOOK_RELATIONS_SELECT =
  'category:categories ( id, slug, name ), ' +
  'book_authors ( sort_order, author:authors ( id, slug, name ) ), ' +
  'book_images ( id, kind, storage_path, alt_text, width, height, sort_order )';

export const BOOK_SUMMARY_SELECT: string =
  'id, slug, title, subtitle, publication_year, status, is_featured, is_new_release, ' +
  'display_order, view_count, created_at, updated_at, published_at, ' +
  BOOK_RELATIONS_SELECT;

export const BOOK_FULL_SELECT: string = '*, ' + BOOK_RELATIONS_SELECT;

// ---------------------------------------------------------------------------
// Linhas como chegam do banco
// ---------------------------------------------------------------------------

type Related<T> = T | T[] | null | undefined;

type RawAuthor = Pick<AuthorRow, 'id' | 'slug' | 'name'>;
type RawCategory = Pick<CategoryRow, 'id' | 'slug' | 'name'>;
type RawImage = Pick<
  BookImageRow,
  'id' | 'kind' | 'storage_path' | 'alt_text' | 'width' | 'height' | 'sort_order'
>;

export type RawBookRelations = {
  category?: Related<RawCategory>;
  book_authors?: Array<{ sort_order: number | null; author?: Related<RawAuthor> }> | null;
  book_images?: RawImage[] | null;
};

export type RawBookSummary = Pick<
  BookRow,
  | 'id'
  | 'slug'
  | 'title'
  | 'subtitle'
  | 'publication_year'
  | 'status'
  | 'is_featured'
  | 'is_new_release'
  | 'display_order'
  | 'view_count'
  | 'created_at'
  | 'updated_at'
  | 'published_at'
> &
  RawBookRelations;

export type RawBook = BookRow & RawBookRelations;

// ---------------------------------------------------------------------------
// Conversão
// ---------------------------------------------------------------------------

const KIND_ORDER: Record<BookImageKind, number> = {
  front_cover: 0,
  back_cover: 1,
  spine: 2,
  front_flap: 3,
  back_flap: 4,
  gallery: 5,
};

function clean(value: string | null | undefined): string {
  return (value ?? '').trim();
}

/** O banco pode devolver um item ligado como objeto ou como lista de um item. */
function firstOf<T>(value: Related<T>): T | null {
  if (Array.isArray(value)) return (value[0] as T | undefined) ?? null;
  return (value as T | null | undefined) ?? null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function mapBookImages(rows: RawImage[] | null | undefined): BookImage[] {
  const images: BookImage[] = [];

  for (const row of rows ?? []) {
    if (!BOOK_IMAGE_KINDS.includes(row.kind)) continue;

    const url = bookImageUrl(row.storage_path);
    if (!url) continue;

    images.push({
      id: row.id,
      kind: row.kind,
      storagePath: row.storage_path,
      url,
      altText: clean(row.alt_text),
      width: row.width ?? null,
      height: row.height ?? null,
      sortOrder: row.sort_order ?? 0,
    });
  }

  return images.sort(
    (a, b) => KIND_ORDER[a.kind] - KIND_ORDER[b.kind] || a.sortOrder - b.sortOrder,
  );
}

function mapAuthors(rows: RawBookRelations['book_authors']): BookAuthorRef[] {
  const authors: BookAuthorRef[] = [];
  const sorted = [...(rows ?? [])].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));

  for (const row of sorted) {
    const author = firstOf(row.author);
    if (author) authors.push({ id: author.id, slug: author.slug, name: author.name });
  }

  return authors;
}

/** Lê as informações extras guardadas no banco, descartando o que estiver incompleto. */
export function parseExtraInfo(value: unknown): ExtraInfoItem[] {
  if (!Array.isArray(value)) return [];
  const items: ExtraInfoItem[] = [];

  for (const item of value) {
    if (!isRecord(item)) continue;
    const label = typeof item.label === 'string' ? item.label.trim() : '';
    const text = typeof item.value === 'string' ? item.value.trim() : '';
    if (label && text) items.push({ label, value: text });
  }

  return items;
}

export function mapBookSummary(raw: RawBookSummary): BookSummary {
  const images = mapBookImages(raw.book_images);
  const category = firstOf(raw.category);

  return {
    id: raw.id,
    slug: raw.slug,
    title: raw.title,
    subtitle: clean(raw.subtitle),
    authors: mapAuthors(raw.book_authors),
    category: category ? { id: category.id, slug: category.slug, name: category.name } : null,
    cover: images.find((image) => image.kind === 'front_cover') ?? null,
    publicationYear: raw.publication_year ?? null,
    status: raw.status === 'published' ? 'published' : 'draft',
    isFeatured: raw.is_featured === true,
    isNewRelease: raw.is_new_release === true,
    displayOrder: raw.display_order ?? 0,
    viewCount: Number(raw.view_count) || 0,
    createdAt: raw.created_at,
    updatedAt: raw.updated_at,
    publishedAt: raw.published_at ?? null,
  };
}

export function mapBook(raw: RawBook): Book {
  return {
    ...mapBookSummary(raw),
    synopsis: clean(raw.synopsis),
    description: sanitizeRichText(raw.description),
    genre: clean(raw.genre),
    publisher: clean(raw.publisher),
    pageCount: raw.page_count ?? null,
    language: clean(raw.language),
    format: clean(raw.format),
    isbn: clean(raw.isbn),
    edition: clean(raw.edition),
    dimensions: clean(raw.dimensions),
    extraInfo: parseExtraInfo(raw.extra_info),
    images: mapBookImages(raw.book_images),
    seoTitle: clean(raw.seo_title),
    seoDescription: clean(raw.seo_description),
  };
}

// ---------------------------------------------------------------------------
// Utilidades
// ---------------------------------------------------------------------------

/** Endereço da página de um livro. */
export function bookPath(slug: string): string {
  return `/livros/${slug}`;
}

/** Texto que descreve a imagem para leitores de tela e buscadores. */
export function imageAltText(image: BookImage, bookTitle: string): string {
  return image.altText || `${BOOK_IMAGE_KIND_LABELS[image.kind]} do livro ${bookTitle}`;
}

/**
 * Lê os filtros do catálogo a partir do endereço da página.
 * Exemplo: /livros?q=machado&categoria=romance&ordem=titulo&pagina=2
 */
export function parseCatalogFilters(
  params: Record<string, string | string[] | undefined>,
): CatalogFilters {
  const one = (key: string): string => {
    const value = params[key];
    return (Array.isArray(value) ? (value[0] ?? '') : (value ?? '')).trim();
  };

  const sortValue = one('ordem');
  const sort = CATALOG_SORT_OPTIONS.some((option) => option.value === sortValue)
    ? (sortValue as CatalogSort)
    : DEFAULT_CATALOG_SORT;

  const page = Number.parseInt(one('pagina'), 10);

  return {
    search: one('q').slice(0, 100),
    category: one('categoria').slice(0, 80),
    author: one('autor').slice(0, 80),
    sort,
    page: Number.isFinite(page) && page > 0 ? Math.min(page, 10000) : 1,
  };
}

/** Monta o endereço do catálogo com os filtros informados. */
export function catalogHref(filters: Partial<CatalogFilters>): string {
  const params = new URLSearchParams();

  if (filters.search) params.set('q', filters.search);
  if (filters.category) params.set('categoria', filters.category);
  if (filters.author) params.set('autor', filters.author);
  if (filters.sort && filters.sort !== DEFAULT_CATALOG_SORT) params.set('ordem', filters.sort);
  if (filters.page && filters.page > 1) params.set('pagina', String(filters.page));

  const query = params.toString();
  return query ? `/livros?${query}` : '/livros';
}
