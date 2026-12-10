import type { MetadataRoute } from 'next';
import { getSiteUrl } from '@/lib/env';
import { getPublishedBookEntries } from '@/modules/books/queries';
import { getCategories } from '@/modules/categories/queries';

// O mapa do site é refeito no máximo a cada hora.
export const revalidate = 3600;

/**
 * Mapa do site para o Google: páginas fixas, categorias e um endereço
 * para cada livro publicado. Livros em rascunho nunca entram.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl();
  const [books, categories] = await Promise.all([getPublishedBookEntries(), getCategories()]);

  const staticPaths = ['/', '/livros', '/categorias', '/sobre', '/contato', '/privacidade', '/termos'];

  return [
    ...staticPaths.map((path) => ({
      url: `${base}${path === '/' ? '' : path}`,
      priority: path === '/' ? 1 : 0.7,
    })),
    ...categories.map((category) => ({
      url: `${base}/categorias/${category.slug}`,
      priority: 0.6,
    })),
    ...books.map((book) => ({
      url: `${base}/livros/${book.slug}`,
      lastModified: new Date(book.updatedAt),
      priority: 0.8,
    })),
  ];
}
