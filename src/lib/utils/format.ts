/**
 * Formatação de datas, números e textos em português do Brasil.
 */

const TIME_ZONE = 'America/Sao_Paulo';

const DATE_FORMAT = new Intl.DateTimeFormat('pt-BR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: TIME_ZONE,
});

const DATE_TIME_FORMAT = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: TIME_ZONE,
});

const NUMBER_FORMAT = new Intl.NumberFormat('pt-BR');

function toDate(value: string | Date | null | undefined): Date | null {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Exemplo: 7 de dezembro de 2026 */
export function formatDate(value: string | Date | null | undefined): string {
  const date = toDate(value);
  return date ? DATE_FORMAT.format(date) : '';
}

/** Exemplo: 07/12/2026, 14:30 */
export function formatDateTime(value: string | Date | null | undefined): string {
  const date = toDate(value);
  return date ? DATE_TIME_FORMAT.format(date) : '';
}

/** Exemplo: 1.250 */
export function formatNumber(value: number): string {
  return NUMBER_FORMAT.format(value);
}

/** Exemplo: pluralize(1, 'livro', 'livros') resulta em "1 livro". */
export function pluralize(count: number, singular: string, plural: string): string {
  return `${formatNumber(count)} ${count === 1 ? singular : plural}`;
}

/** Corta um texto longo sem partir palavras e acrescenta reticências. */
export function truncate(text: string, maxLength: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLength) return clean;

  const cut = clean.slice(0, Math.max(1, maxLength - 1));
  const lastSpace = cut.lastIndexOf(' ');
  const base = lastSpace > maxLength * 0.6 ? cut.slice(0, lastSpace) : cut;

  return base.replace(/[\s.,;:!?-]+$/, '') + '…';
}

/** Exemplo: ['Ana', 'Bia', 'Caio'] resulta em "Ana, Bia e Caio". */
export function joinNames(names: string[]): string {
  const list = names.map((name) => name.trim()).filter((name) => name.length > 0);
  if (list.length <= 1) return list[0] ?? '';
  return `${list.slice(0, -1).join(', ')} e ${list[list.length - 1]}`;
}
