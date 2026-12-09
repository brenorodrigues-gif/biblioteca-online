import { siteAssetUrl } from '@/lib/storage-url';
import type { AuthorRow } from '@/types/database';

/**
 * Autores: formato dos dados e conversão da linha do banco para esse formato.
 */

export type Author = {
  id: string;
  slug: string;
  name: string;
  bio: string;
  photoPath: string | null;
  photoUrl: string | null;
  /** No site: livros publicados. No painel: todos os livros. */
  bookCount: number;
};

/** Opção para listas de seleção. */
export type AuthorOption = {
  id: string;
  name: string;
};

/** Linha do banco com a contagem de livros que o Supabase devolve junto. */
export type AuthorRowWithCount = AuthorRow & {
  book_authors?: Array<{ count: number }> | null;
};

/** Campos pedidos ao banco: o autor e a quantidade de livros dele. */
export const AUTHOR_SELECT: string = '*, book_authors(count)';

export function mapAuthorRow(row: AuthorRowWithCount): Author {
  const photoPath = (row.photo_path ?? '').trim() || null;

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    bio: (row.bio ?? '').trim(),
    photoPath,
    photoUrl: siteAssetUrl(photoPath),
    bookCount: Number(row.book_authors?.[0]?.count ?? 0) || 0,
  };
}
