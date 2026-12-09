import { IMAGE_RULES } from '@/lib/constants';

/**
 * Redução de imagens no navegador, antes do envio.
 *
 * Uma foto de celular pode ter 10 MB. Aqui ela é reduzida para no máximo
 * 2000 pixels no lado maior e convertida para WebP, um formato leve.
 * O resultado costuma ficar abaixo de 500 KB, sem perda visível.
 *
 * Este arquivo só funciona no navegador.
 */

export type ImageExtension = 'webp' | 'png' | 'jpg';

export type PreparedImage = {
  blob: Blob;
  width: number;
  height: number;
  contentType: string;
  extension: ImageExtension;
};

export type PrepareOptions = {
  /** Lado maior, em pixels. Padrão: 2000. */
  maxDimension?: number;
  /** Mantém PNG como PNG. Usado no favicon. */
  keepPng?: boolean;
};

function extensionFor(contentType: string): ImageExtension {
  if (contentType === 'image/png') return 'png';
  if (contentType === 'image/webp') return 'webp';
  return 'jpg';
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };

    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Não foi possível ler a imagem.'));
    };

    image.src = url;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  contentType: string,
  quality: number,
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob(resolve, contentType, quality);
  });
}

export async function prepareImageForUpload(
  file: File,
  options: PrepareOptions = {},
): Promise<PreparedImage> {
  const maxDimension = options.maxDimension ?? IMAGE_RULES.maxDimension;

  const image = await loadImage(file);
  const originalWidth = image.naturalWidth;
  const originalHeight = image.naturalHeight;

  if (!originalWidth || !originalHeight) {
    throw new Error('Não foi possível ler a imagem.');
  }

  const scale = Math.min(1, maxDimension / Math.max(originalWidth, originalHeight));
  const width = Math.max(1, Math.round(originalWidth * scale));
  const height = Math.max(1, Math.round(originalHeight * scale));

  const targetType =
    options.keepPng && file.type === 'image/png' ? 'image/png' : IMAGE_RULES.outputType;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext('2d');

  if (context) {
    context.imageSmoothingQuality = 'high';
    context.drawImage(image, 0, 0, width, height);

    const blob = await canvasToBlob(canvas, targetType, IMAGE_RULES.outputQuality);

    // Usa a versão reduzida quando o navegador gerou o formato pedido
    // e o resultado realmente ficou menor (ou a imagem foi redimensionada).
    if (blob && blob.type === targetType && (scale < 1 || blob.size < file.size)) {
      return {
        blob,
        width,
        height,
        contentType: targetType,
        extension: extensionFor(targetType),
      };
    }
  }

  // Sem ganho na conversão: envia o arquivo original.
  return {
    blob: file,
    width: originalWidth,
    height: originalHeight,
    contentType: file.type,
    extension: extensionFor(file.type),
  };
}
