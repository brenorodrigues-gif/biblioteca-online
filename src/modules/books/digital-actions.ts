'use server';

import { BUCKETS, BOOK_PDF_MAX_BYTES } from '@/lib/constants';
import {
  failure,
  GENERIC_ERROR_MESSAGE,
  SESSION_EXPIRED_MESSAGE,
  success,
  type ActionResult,
} from '@/lib/action-result';
import { revalidatePublicSite } from '@/lib/cache/revalidate';
import { createServerSupabase } from '@/lib/supabase/server';
import { getAdminForAction } from '@/modules/auth/session';
import { removeStoredFiles } from '@/modules/media/storage';
import { isBookPdfStoragePath } from '@/modules/media/pdf-validation';
import { TABLES } from '@/types/database';
import type { BookPdfInfo } from './digital-queries';

const MISSING_STRUCTURE_MESSAGE =
  'A estrutura de PDFs ainda não foi criada. Execute supabase/sql/07-arquivos-digitais.sql no SQL Editor do Supabase.';

function isMissingDocumentsTable(error: { code?: string; message?: string }): boolean {
  return (
    error.code === '42P01' ||
    error.code === 'PGRST205' ||
    /book_documents.*(not found|does not exist)/i.test(error.message ?? '')
  );
}

/** Salva o vínculo entre um livro existente e o PDF que acabou de ser enviado. */
export async function saveBookPdfAction(
  bookId: string,
  storagePath: string,
  originalFileName: string,
  fileSize: number,
): Promise<ActionResult<BookPdfInfo>> {
  const admin = await getAdminForAction();
  if (!admin) return failure(SESSION_EXPIRED_MESSAGE);

  if (!/^[0-9a-f-]{36}$/i.test(bookId) || !isBookPdfStoragePath(storagePath, bookId)) {
    return failure('Livro ou caminho do PDF inválido. Atualize a página e tente novamente.');
  }

  const fileName = originalFileName
    .replace(/[\\/\u0000-\u001f\u007f]/g, '_')
    .trim()
    .slice(0, 255);

  if (
    !fileName.toLowerCase().endsWith('.pdf') ||
    !Number.isSafeInteger(fileSize) ||
    fileSize <= 0 ||
    fileSize > BOOK_PDF_MAX_BYTES
  ) {
    return failure('Os dados do PDF são inválidos. Envie novamente um arquivo de até 50 MB.');
  }

  const supabase = await createServerSupabase();

  try {
    const { data: book, error: bookError } = await supabase
      .from(TABLES.books)
      .select('id')
      .eq('id', bookId)
      .maybeSingle();
    if (bookError) throw new Error(bookError.message);
    if (!book) return failure('Salve o livro antes de adicionar o arquivo PDF.');

    const { data: previous, error: previousError } = await supabase
      .from(TABLES.bookDocuments)
      .select('storage_path')
      .eq('book_id', bookId)
      .maybeSingle();
    if (previousError && isMissingDocumentsTable(previousError)) {
      return failure(MISSING_STRUCTURE_MESSAGE);
    }
    if (previousError) throw new Error(previousError.message);

    const { error: saveError } = await supabase.from(TABLES.bookDocuments).upsert(
      {
        book_id: bookId,
        storage_path: storagePath,
        original_file_name: fileName,
        file_size: fileSize,
        mime_type: 'application/pdf',
        uploaded_at: new Date().toISOString(),
      },
      { onConflict: 'book_id' },
    );
    if (saveError) throw new Error(saveError.message);

    // O PDF antigo, se houver, sai do armazenamento.
    const oldPath = (previous as { storage_path?: string } | null)?.storage_path;
    if (oldPath && oldPath !== storagePath) {
      await removeStoredFiles(supabase, BUCKETS.pdfs, [oldPath]);
    }

    revalidatePublicSite();
    return success('PDF enviado e vinculado ao livro.', {
      storagePath,
      fileName,
      fileSize,
      uploadedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error('[livros] Não foi possível salvar o PDF:', error);
    return failure(GENERIC_ERROR_MESSAGE);
  }
}

/** Desvincula e apaga o PDF armazenado para o livro. */
export async function deleteBookPdfAction(bookId: string): Promise<ActionResult> {
  const admin = await getAdminForAction();
  if (!admin) return failure(SESSION_EXPIRED_MESSAGE);
  if (!/^[0-9a-f-]{36}$/i.test(bookId)) return failure('Livro inválido.');

  const supabase = await createServerSupabase();

  try {
    const { data: existing, error: readError } = await supabase
      .from(TABLES.bookDocuments)
      .select('storage_path')
      .eq('book_id', bookId)
      .maybeSingle();
    if (readError && isMissingDocumentsTable(readError)) {
      return failure(MISSING_STRUCTURE_MESSAGE);
    }
    if (readError) throw new Error(readError.message);

    const { error: deleteError } = await supabase
      .from(TABLES.bookDocuments)
      .delete()
      .eq('book_id', bookId);
    if (deleteError) throw new Error(deleteError.message);

    const path = (existing as { storage_path?: string } | null)?.storage_path;
    if (path && isBookPdfStoragePath(path, bookId)) {
      await removeStoredFiles(supabase, BUCKETS.pdfs, [path]);
    }

    revalidatePublicSite();
    return success('PDF removido do livro.');
  } catch (error) {
    console.error('[livros] Não foi possível remover o PDF:', error);
    return failure(GENERIC_ERROR_MESSAGE);
  }
}
