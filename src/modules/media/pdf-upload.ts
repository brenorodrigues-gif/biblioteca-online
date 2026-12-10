'use client';

import { BUCKETS } from '@/lib/constants';
import { createBrowserSupabase } from '@/lib/supabase/client';
import { isBookPdfStoragePath, newBookPdfStoragePath, validateBookPdfFile } from './pdf-validation';

export type PdfUploadResult =
  | { ok: true; path: string }
  | { ok: false; message: string };

function translatePdfStorageError(message: string): string {
  const text = message.toLowerCase();
  if (text.includes('row-level security') || text.includes('unauthorized') || text.includes('jwt')) {
    return 'Sua sessão terminou ou esta conta não pode enviar PDFs. Entre novamente no painel.';
  }
  if (text.includes('maximum allowed size') || text.includes('too large')) {
    return 'O PDF ultrapassou o limite de tamanho configurado no Supabase.';
  }
  if (text.includes('mime type')) return 'O armazenamento recusou o arquivo. Envie um PDF válido.';
  if (text.includes('bucket not found')) {
    return 'O armazenamento de PDFs ainda não foi criado. Execute o script 07-arquivos-digitais.sql no Supabase.';
  }
  return 'Não foi possível enviar o PDF. Tente novamente em instantes.';
}

/** Envia o PDF diretamente do navegador para o bucket privado do Supabase. */
export async function uploadBookPdf(file: File, bookId: string): Promise<PdfUploadResult> {
  const fileProblem = validateBookPdfFile(file);
  if (fileProblem) return { ok: false, message: fileProblem };

  try {
    // Todo PDF verdadeiro começa com estes cinco caracteres.
    const signature = await file.slice(0, 5).text();
    if (signature !== '%PDF-') {
      return { ok: false, message: 'O conteúdo do arquivo não corresponde a um PDF válido.' };
    }

    const path = newBookPdfStoragePath(bookId);
    if (!isBookPdfStoragePath(path, bookId)) {
      return { ok: false, message: 'Não foi possível preparar o caminho do arquivo.' };
    }

    const supabase = createBrowserSupabase();
    const { error } = await supabase.storage.from(BUCKETS.pdfs).upload(path, file, {
      contentType: 'application/pdf',
      cacheControl: '3600',
      upsert: false,
    });

    if (error) return { ok: false, message: translatePdfStorageError(error.message) };
    return { ok: true, path };
  } catch {
    return {
      ok: false,
      message: 'Falha de conexão durante o envio. Confira a internet e tente novamente.',
    };
  }
}

/** Remove um PDF enviado nesta sessão quando a gravação dos metadados falha. */
export async function removeUploadedBookPdf(path: string, bookId: string): Promise<void> {
  if (!isBookPdfStoragePath(path, bookId)) return;
  try {
    const supabase = createBrowserSupabase();
    await supabase.storage.from(BUCKETS.pdfs).remove([path]);
  } catch {
    // A limpeza é secundária: uma falha não deve interromper a tela.
  }
}
