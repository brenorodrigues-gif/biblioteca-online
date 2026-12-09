import type { SupabaseClient } from '@supabase/supabase-js';
import type { BucketName } from '@/lib/constants';
import { isSafeStoragePath } from './validation';

/**
 * Apaga arquivos do armazenamento, a partir do servidor.
 * Usado quando um livro é excluído ou quando uma imagem é substituída.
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
    new Set(paths.filter((path): path is string => isSafeStoragePath(path))),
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
