import { siteAssetUrl } from '@/lib/storage-url';
import type { CategoryRow } from '@/types/database';

/**
 * Categorias: formato dos dados e conversão da linha do banco para esse formato.
 */

/**
 * Ícones que uma categoria pode usar no lugar de uma imagem.
 * Os desenhos ficam em src/components/ui/icons.tsx.
 */
export const CATEGORY_ICONS = [
  { key: 'book', label: 'Livro' },
  { key: 'feather', label: 'Pena (poesia)' },
  { key: 'heart', label: 'Coração (romance)' },
  { key: 'search', label: 'Lupa (mistério)' },
  { key: 'rocket', label: 'Foguete (ficção científica)' },
  { key: 'star', label: 'Estrela (fantasia)' },
  { key: 'globe', label: 'Globo (história e viagens)' },
  { key: 'kite', label: 'Pipa (infantil)' },
  { key: 'lightbulb', label: 'Lâmpada (ideias)' },
  { key: 'graduation', label: 'Capelo (educação)' },
  { key: 'palette', label: 'Paleta (artes)' },
  { key: 'music', label: 'Nota musical (música)' },
  { key: 'leaf', label: 'Folha (natureza)' },
  { key: 'scale', label: 'Balança (direito)' },
  { key: 'user', label: 'Pessoa (biografia)' },
  { key: 'utensils', label: 'Talheres (culinária)' },
] as const;

export type CategoryIconKey = (typeof CATEGORY_ICONS)[number]['key'];

export function isCategoryIconKey(value: unknown): value is CategoryIconKey {
  return CATEGORY_ICONS.some((icon) => icon.key === value);
}

export type Category = {
  id: string;
  slug: string;
  name: string;
  description: string;
  imagePath: string | null;
  imageUrl: string | null;
  icon: CategoryIconKey | null;
  displayOrder: number;
  /** No site: livros publicados. No painel: todos os livros. */
  bookCount: number;
};

/** Opção para listas de seleção. */
export type CategoryOption = {
  id: string;
  name: string;
};

/** Linha do banco com a contagem de livros que o Supabase devolve junto. */
export type CategoryRowWithCount = CategoryRow & {
  books?: Array<{ count: number }> | null;
};

/** Campos pedidos ao banco: a categoria e a quantidade de livros dela. */
export const CATEGORY_SELECT: string = '*, books(count)';

export function mapCategoryRow(row: CategoryRowWithCount): Category {
  const imagePath = (row.image_path ?? '').trim() || null;

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: (row.description ?? '').trim(),
    imagePath,
    imageUrl: siteAssetUrl(imagePath),
    icon: isCategoryIconKey(row.icon) ? row.icon : null,
    displayOrder: row.display_order ?? 0,
    bookCount: Number(row.books?.[0]?.count ?? 0) || 0,
  };
}
