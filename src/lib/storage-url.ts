import { BUCKETS, type BucketName } from '@/lib/constants';
import { getSupabaseUrl } from '@/lib/env';

/**
 * Monta o endereço público de um arquivo guardado no Supabase.
 * O banco guarda só o caminho (por exemplo "books/123/capa.webp");
 * o endereço completo é montado aqui, na hora de exibir.
 */
export function publicFileUrl(bucket: BucketName, path: string | null | undefined): string | null {
  const baseUrl = getSupabaseUrl();
  if (!path || !baseUrl) return null;

  const encodedPath = path
    .split('/')
    .filter((part) => part.length > 0)
    .map((part) => encodeURIComponent(part))
    .join('/');

  return `${baseUrl}/storage/v1/object/public/${bucket}/${encodedPath}`;
}

/** Endereço de uma imagem de livro (capa, contracapa, lombada, orelhas, galeria). */
export function bookImageUrl(path: string | null | undefined): string | null {
  return publicFileUrl(BUCKETS.books, path);
}

/** Endereço de uma imagem do site (logotipo, favicon, banner, categoria, autor). */
export function siteAssetUrl(path: string | null | undefined): string | null {
  return publicFileUrl(BUCKETS.site, path);
}
