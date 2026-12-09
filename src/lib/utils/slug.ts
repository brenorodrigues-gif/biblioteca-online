/**
 * "Slug" é a parte do endereço que identifica um livro, categoria ou autor.
 * Exemplo: o título "Memórias Póstumas de Brás Cubas" vira
 * "memorias-postumas-de-bras-cubas", usado em /livros/memorias-postumas-de-bras-cubas
 */

const MAX_SLUG_LENGTH = 80;

/** Gera o endereço amigável a partir de um texto. */
export function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, MAX_SLUG_LENGTH)
    .replace(/-+$/g, '');
}

/** Confere se um texto já está no formato de endereço amigável. */
export function isValidSlug(value: string): boolean {
  return value.length <= MAX_SLUG_LENGTH && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}

/**
 * Quando o endereço já existe, tenta "titulo-2", "titulo-3" e assim por diante.
 * attempt = 0 devolve o próprio endereço.
 */
export function slugCandidate(base: string, attempt: number): string {
  if (attempt <= 0) return base;
  const suffix = `-${attempt + 1}`;
  return base.slice(0, MAX_SLUG_LENGTH - suffix.length).replace(/-+$/g, '') + suffix;
}
