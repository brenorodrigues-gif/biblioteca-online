import { IMAGE_RULES, type BookImageKind } from '@/lib/constants';

/**
 * Regras das imagens: formatos aceitos, tamanhos e nomes de arquivo.
 * Este arquivo roda tanto no navegador quanto no servidor.
 */

/** Tamanho máximo do arquivo original, antes da redução feita no navegador. */
export const MAX_ORIGINAL_BYTES = 25 * 1024 * 1024;

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** Só letras minúsculas, números, hífen, sublinhado e barra. Nada de "..". */
const STORAGE_PATH_PATTERN = /^[a-z0-9]+(?:[/_-][a-z0-9]+)*\.(?:webp|png|jpg)$/;

export function isUuid(value: unknown): value is string {
  return typeof value === 'string' && UUID_PATTERN.test(value);
}

/** Confere se o caminho de um arquivo tem o formato que o sistema gera. */
export function isSafeStoragePath(value: unknown): value is string {
  return typeof value === 'string' && value.length <= 200 && STORAGE_PATH_PATTERN.test(value);
}

/** Confere o arquivo escolhido. Devolve a mensagem de erro, ou null se estiver tudo certo. */
export function validateOriginalFile(file: File): string | null {
  if (!IMAGE_RULES.acceptedTypes.includes(file.type)) {
    return 'Formato não aceito. Envie uma imagem JPG, PNG ou WebP.';
  }
  if (file.size === 0) {
    return 'O arquivo está vazio. Escolha outra imagem.';
  }
  if (file.size > MAX_ORIGINAL_BYTES) {
    return 'A imagem é grande demais. Escolha um arquivo de até 25 MB.';
  }
  return null;
}

/** Confere o tamanho depois da redução. */
export function validatePreparedSize(bytes: number): string | null {
  if (bytes > IMAGE_RULES.maxBytes) {
    return `Mesmo depois da redução, a imagem passou de ${IMAGE_RULES.maxMegabytes} MB. Escolha uma imagem menor.`;
  }
  return null;
}

/** Trecho aleatório que torna único o nome de cada arquivo. */
export function randomSuffix(): string {
  return crypto.randomUUID().replace(/-/g, '').slice(0, 12);
}

/** Pasta onde ficam as imagens de um livro. */
export function bookFolder(bookId: string): string {
  return `books/${bookId}/`;
}

/** Caminho de uma nova imagem de livro. Exemplo: books/<id>/front-cover-a1b2c3d4e5f6.webp */
export function bookImagePath(bookId: string, kind: BookImageKind, extension: string): string {
  return `${bookFolder(bookId)}${kind.replace(/_/g, '-')}-${randomSuffix()}.${extension}`;
}

/** Confere se uma imagem está mesmo na pasta do livro informado. */
export function belongsToBook(path: unknown, bookId: string): path is string {
  return isSafeStoragePath(path) && path.startsWith(bookFolder(bookId));
}

/** Tipos de imagem do site, fora as dos livros. */
export type SiteAssetKind = 'logo' | 'favicon' | 'banner' | 'category' | 'author';

/** Caminho de uma nova imagem do site. Exemplo: logo/logo-a1b2c3d4e5f6.webp */
export function siteAssetPath(kind: SiteAssetKind, extension: string): string {
  return `${kind}/${kind}-${randomSuffix()}.${extension}`;
}
