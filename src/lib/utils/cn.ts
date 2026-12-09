/**
 * Junta nomes de classes CSS, ignorando valores vazios.
 * Exemplo: cn('botao', ativo && 'botao-ativo') resulta em "botao botao-ativo" ou "botao".
 */
export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}
