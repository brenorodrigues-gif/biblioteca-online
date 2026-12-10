import { createPublicClient } from '@/lib/supabase/public';
import { createServerSupabase } from '@/lib/supabase/server';
import { createSupabaseServiceClient } from '@/lib/supabase/service';
import { BUCKETS } from '@/lib/constants';
import { requireAdmin } from '@/modules/auth/session';
import { TABLES, type BookDocumentRow } from '@/types/database';
import { isBookPdfStoragePath } from '@/modules/media/pdf-validation';

/** Metadados do PDF; o caminho fica apenas no servidor e no painel administrativo. */
export type BookPdfInfo = {
  storagePath: string;
  fileName: string;
  fileSize: number;
  uploadedAt: string;
};

type BookPdfRow = Pick<BookDocumentRow, 'book_id' | 'storage_path' | 'original_file_name' | 'file_size' | 'uploaded_at'>;

function isMissingDocumentsTable(error: { code?: string; message?: string }): boolean {
  return error.code === '42P01' || error.code === 'PGRST205' || /book_documents.*(not found|does not exist)/i.test(error.message ?? '');
}

function mapPdf(row: BookPdfRow, bookId: string): BookPdfInfo | null {
  if (!isBookPdfStoragePath(row.storage_path, bookId)) return null;
  return {
    storagePath: row.storage_path,
    fileName: row.original_file_name,
    fileSize: Number(row.file_size) || 0,
    uploadedAt: row.uploaded_at,
  };
}

/** PDF de um livro no painel. Uma falha na tabela opcional de PDFs nunca
 * deve impedir a abertura do formulario principal de edicao do livro.
 */
export async function getBookPdfForAdmin(bookId: string): Promise<BookPdfInfo | null> {
  await requireAdmin();

  try {
    const supabase = await createServerSupabase();
    const { data, error } = await supabase
      .from(TABLES.bookDocuments)
      .select('book_id, storage_path, original_file_name, file_size, uploaded_at')
      .eq('book_id', bookId)
      .maybeSingle();

    if (error && !isMissingDocumentsTable(error)) {
      throw new Error(`${error.code ?? 'SUPABASE'}: ${error.message}`);
    }

    return data ? mapPdf(data as unknown as BookPdfRow, bookId) : null;
  } catch (error) {
    console.error('[livros] Nao foi possivel carregar os metadados do PDF. A edicao do livro sera mantida:', error);
    return null;
  }
}

/** Metadados de um PDF vinculado a livro publicado, usados apenas no servidor. */
export async function getPublicBookPdf(bookId: string): Promise<BookPdfInfo | null> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from(TABLES.bookDocuments)
    .select('book_id, storage_path, original_file_name, file_size, uploaded_at')
    .eq('book_id', bookId)
    .maybeSingle();

  if (error && !isMissingDocumentsTable(error)) throw new Error(error.message);
  return data ? mapPdf(data as unknown as BookPdfRow, bookId) : null;
}

/** Gera uma URL assinada de curta duracao, sem expor a chave secreta ao visitante. */
export async function createBookPdfSignedUrl(bookId: string, storagePath: string): Promise<string | null> {
  if (!isBookPdfStoragePath(storagePath, bookId)) return null;

  const supabase = createSupabaseServiceClient();
  const { data, error } = await supabase.storage.from(BUCKETS.pdfs).createSignedUrl(storagePath, 60 * 60);
  if (error) throw new Error(error.message);
  return data?.signedUrl ?? null;
}
