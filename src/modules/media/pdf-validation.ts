import { BOOK_PDF_MAX_BYTES, BOOK_PDF_MAX_MEGABYTES } from '@/lib/constants';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Caminho interno e previsivel apenas quanto a estrutura, nunca ao nome final. */
export function isBookPdfStoragePath(value: unknown, bookId?: string): value is string {
  if (typeof value !== 'string' || value.length > 160) return false;
  const match = value.match(/^books\/([0-9a-f-]{36})\/document-([0-9a-f]{12})\.pdf$/i);
  if (!match || !UUID_PATTERN.test(match[1])) return false;
  return !bookId || match[1].toLowerCase() === bookId.toLowerCase();
}

/** Gera um caminho novo para o PDF de um livro. */
export function newBookPdfStoragePath(bookId: string): string {
  const suffix = crypto.randomUUID().replace(/-/g, '').slice(0, 12);
  return `books/${bookId}/document-${suffix}.pdf`;
}

/** Confere extensao, tipo informado e tamanho antes de iniciar o envio. */
export function validateBookPdfFile(file: File): string | null {
  if (!file.name.toLowerCase().endsWith('.pdf')) {
    return 'Selecione um arquivo com extensao .pdf.';
  }
  if (file.type && file.type !== 'application/pdf') {
    return 'O arquivo selecionado nao parece ser um PDF valido.';
  }
  if (file.size <= 0) return 'O arquivo esta vazio. Escolha outro PDF.';
  if (file.size > BOOK_PDF_MAX_BYTES) {
    return `O PDF ultrapassa o limite de ${BOOK_PDF_MAX_MEGABYTES} MB.`;
  }
  return null;
}
