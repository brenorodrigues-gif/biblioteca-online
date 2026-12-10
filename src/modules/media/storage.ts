import type { SupabaseClient } from '@supabase/supabase-js';
import { BUCKETS, type BucketName } from '@/lib/constants';
import { isBookPdfStoragePath } from './pdf-validation';
import { isSafeStoragePath } from './validation';

/**
 * Confere se um caminho pode ser apagado do armazenamento.
 * Imagens seguem o formato de imagem; o bucket de PDFs segue o formato de PDF.
 */
function isRemovablePath(bucket: BucketName, path: unknown): path is string {
  return bucket === BUCKETS.pdfs ? isBookPdfStoragePath(path) : isSafeStoragePath(path);
}

/**
 * Apaga arquivos do armazenamento, a partir do servidor.
 * Usado quando um livro é excluído ou quando uma imagem ou PDF é substituído.
 *
 * Uma falha aqui nunca interrompe a operação principal: no pior caso,
 * um arquivo sem uso continua guardado.
 */
export async function removeStoredFiles(
  supabase: SupabaseClient,
  bucket: BucketName,
  paths: Array<string | null | undefined>,
): Promise<void> {
  const valid = Array.from(
    new Set(paths.filter((path): path is string => isRemovablePath(bucket, path))),
  );

  if (valid.length === 0) return;

  try {
    const { error } = await supabase.storage.from(bucket).remove(valid);
    if (error) {
      console.error('[armazenamento] Não foi possível apagar arquivos:', error.message);
    }
  } catch (error) {
    console.error('[armazenamento] Não foi possível apagar arquivos:', error);
  }
}
