import type { BucketName } from '@/lib/constants';
import { createBrowserSupabase } from '@/lib/supabase/client';
import { prepareImageForUpload, type PreparedImage, type PrepareOptions } from './resize';
import { isSafeStoragePath, validateOriginalFile, validatePreparedSize } from './validation';

/**
 * Envio de imagens direto do navegador para o armazenamento do Supabase.
 * O arquivo não passa pelo servidor do site. As regras do banco só aceitam
 * envios de quem está logado como administrador.
 *
 * Este arquivo só funciona no navegador.
 */

export type UploadResult =
  | { ok: true; path: string; width: number; height: number }
  | { ok: false; message: string };

export type UploadParams = {
  bucket: BucketName;
  file: File;
  /** Recebe a extensão final (webp, png ou jpg) e devolve o caminho do arquivo. */
  buildPath: (extension: string) => string;
  options?: PrepareOptions;
};

function translateStorageError(message: string): string {
  const text = message.toLowerCase();

  if (text.includes('row-level security') || text.includes('unauthorized') || text.includes('jwt')) {
    return 'Sua sessão terminou ou esta conta não pode enviar imagens. Entre de novo no painel.';
  }
  if (text.includes('maximum allowed size') || text.includes('too large')) {
    return 'A imagem passou do tamanho permitido. Escolha uma imagem menor.';
  }
  if (text.includes('mime type')) {
    return 'Formato não aceito. Envie uma imagem JPG, PNG ou WebP.';
  }
  if (text.includes('bucket not found')) {
    return 'O armazenamento de imagens ainda não foi criado. Rode o script 03-armazenamento.sql no Supabase.';
  }
  return 'Não foi possível enviar a imagem. Tente de novo em instantes.';
}

/** Reduz a imagem e envia. Devolve o caminho gravado ou a mensagem de erro. */
export async function uploadImage(params: UploadParams): Promise<UploadResult> {
  const fileProblem = validateOriginalFile(params.file);
  if (fileProblem) return { ok: false, message: fileProblem };

  let prepared: PreparedImage;
  try {
    prepared = await prepareImageForUpload(params.file, params.options);
  } catch {
    return { ok: false, message: 'Não foi possível ler esta imagem. Tente outro arquivo.' };
  }

  const sizeProblem = validatePreparedSize(prepared.blob.size);
  if (sizeProblem) return { ok: false, message: sizeProblem };

  const path = params.buildPath(prepared.extension);
  if (!isSafeStoragePath(path)) {
    return { ok: false, message: 'Não foi possível preparar o envio. Tente de novo.' };
  }

  try {
    const supabase = createBrowserSupabase();

    const { error } = await supabase.storage.from(params.bucket).upload(path, prepared.blob, {
      contentType: prepared.contentType,
      cacheControl: '31536000',
      upsert: false,
    });

    if (error) return { ok: false, message: translateStorageError(error.message) };
  } catch {
    return {
      ok: false,
      message: 'Falha de conexão durante o envio. Confira a internet e tente de novo.',
    };
  }

  return { ok: true, path, width: prepared.width, height: prepared.height };
}

/**
 * Apaga imagens que foram enviadas mas não chegaram a ser salvas
 * (por exemplo, quando a pessoa troca a capa duas vezes antes de salvar).
 * Se falhar, nada quebra: o arquivo apenas continua guardado.
 */
export async function removeUploadedImages(bucket: BucketName, paths: string[]): Promise<void> {
  const valid = paths.filter((path) => isSafeStoragePath(path));
  if (valid.length === 0) return;

  try {
    const supabase = createBrowserSupabase();
    await supabase.storage.from(bucket).remove(valid);
  } catch {
    // Sem ação: a limpeza é opcional.
  }
}
