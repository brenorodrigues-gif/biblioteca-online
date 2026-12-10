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

type BookPdfRow = Pick<
  BookDocumentRow,
  'book_id' | 'storage_path' | 'original_file_name' | 'file_size' | 'uploaded_at'
>;

function isMissingDocumentsTable(error: { code?: string; message?: string }): boolean {
  return (
    error.code === '42P01' ||
    error.code === 'PGRST205' ||
    /book_documents.*(not found|does not exist)/i.test(error.message ?? '')
  );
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

/**
 * PDF de um livro no painel. Uma falha na tabela opcional de PDFs nunca
 * deve impedir a abertura do formulário principal de edição do livro.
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
    console.error(
      '[livros] Não foi possível carregar os metadados do PDF. A edição do livro será mantida:',
      error,
    );
    return null;
  }
}

/**
 * Metadados de um PDF vinculado a livro publicado, usados apenas no servidor.
 * O PDF é um recurso opcional: se a consulta falhar (por exemplo, o script
 * 07-arquivos-digitais.sql ainda não foi executado), a página do livro
 * continua abrindo, só sem o botão de leitura.
 */
export async function getPublicBookPdf(bookId: string): Promise<BookPdfInfo | null> {
  try {
    const supabase = createPublicClient();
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
    console.error(
      '[livros] Não foi possível consultar o PDF público. A página do livro continua disponível:',
      error,
    );
    return null;
  }
}

/** Gera uma URL assinada de curta duração, sem expor a chave secreta ao visitante. */
export async function createBookPdfSignedUrl(
  bookId: string,
  storagePath: string,
): Promise<string | null> {
  if (!isBookPdfStoragePath(storagePath, bookId)) return null;

  const supabase = createSupabaseServiceClient();
  const { data, error } = await supabase.storage
    .from(BUCKETS.pdfs)
    .createSignedUrl(storagePath, 60 * 60);
  if (error) throw new Error(error.message);
  return data?.signedUrl ?? null;
}
