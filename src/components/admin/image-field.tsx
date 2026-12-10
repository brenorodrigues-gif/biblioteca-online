'use client';

import Image from 'next/image';
import { useEffect, useId, useRef, useState, type ChangeEvent } from 'react';
import { FieldError } from '@/components/ui/field';
import { Icon } from '@/components/ui/icons';
import { Spinner } from '@/components/ui/spinner';
import { BUCKETS, IMAGE_RULES } from '@/lib/constants';
import { siteAssetUrl } from '@/lib/storage-url';
import { cn } from '@/lib/utils/cn';
import type { PrepareOptions } from '@/modules/media/resize';
import { removeUploadedImages, uploadImage } from '@/modules/media/upload';
import { siteAssetPath, type SiteAssetKind } from '@/modules/media/validation';

/**
 * Como cada tipo de imagem é preparada no navegador antes do envio:
 * tamanho máximo do lado maior e, no favicon, manter o formato PNG.
 */
const PREPARE_OPTIONS: Record<SiteAssetKind, PrepareOptions> = {
  logo: { maxDimension: 800 },
  favicon: { maxDimension: 256, keepPng: true },
  banner: { maxDimension: 2400 },
  category: { maxDimension: 1600 },
  author: { maxDimension: 900 },
};

type ImageFieldProps = {
  /** Nome do campo enviado com o formulário. Exemplo: logoPath */
  name: string;
  label: string;
  hint?: string;
  /** Tipo da imagem: define a pasta onde ela fica guardada. */
  kind: SiteAssetKind;
  /** Caminho da imagem já salva, se houver. */
  initialPath: string | null;
  /**
   * Passe aqui o resultado do salvamento quando ele der certo (e null antes).
   * Ao mudar, as imagens enviadas nesta sessão passam a pertencer ao registro
   * salvo e deixam de ser apagadas ao sair da tela.
   */
  savedToken: unknown;
  error?: string;
  /** wide: moldura larga. square: moldura quadrada. */
  shape?: 'wide' | 'square';
  /** cover: preenche a moldura (fotos). contain: mostra inteira (logotipos). */
  fit?: 'cover' | 'contain';
};

/**
 * Campo de imagem única: logotipo, favicon, imagem de categoria e foto de autor.
 *
 * A imagem é reduzida no navegador e enviada direto ao armazenamento.
 * Uma imagem enviada e depois trocada ou abandonada sem salvar é apagada
 * do armazenamento, para não deixar arquivos sem uso.
 */
export function ImageField({
  name,
  label,
  hint,
  kind,
  initialPath,
  savedToken,
  error,
  shape = 'wide',
  fit = 'cover',
}: ImageFieldProps) {
  const inputId = useId();
  const [path, setPath] = useState(initialPath ?? '');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const pathRef = useRef(path);
  const pendingRef = useRef<string[]>([]);

  const url = siteAssetUrl(path);

  function update(next: string) {
    pathRef.current = next;
    setPath(next);
  }

  /** Se a imagem foi enviada nesta sessão e ainda não foi salva, apaga o arquivo. */
  function discardIfPending(target: string) {
    if (!target || !pendingRef.current.includes(target)) return;
    pendingRef.current = pendingRef.current.filter((item) => item !== target);
    void removeUploadedImages(BUCKETS.site, [target]);
  }

  useEffect(() => {
    if (savedToken) pendingRef.current = [];
  }, [savedToken]);

  useEffect(() => {
    return () => {
      if (pendingRef.current.length > 0) {
        void removeUploadedImages(BUCKETS.site, pendingRef.current);
      }
    };
  }, []);

  async function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file) return;

    setMessage('');
    setBusy(true);

    const result = await uploadImage({
      bucket: BUCKETS.site,
      file,
      buildPath: (extension) => siteAssetPath(kind, extension),
      options: PREPARE_OPTIONS[kind],
    });

    setBusy(false);

    if (!result.ok) {
      setMessage(result.message);
      return;
    }

    discardIfPending(pathRef.current);
    pendingRef.current.push(result.path);
    update(result.path);
  }

  function handleRemove() {
    discardIfPending(pathRef.current);
    update('');
    setMessage('');
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-medium text-ink">{label}</span>
      <input type="hidden" name={name} value={path} />

      <div className="flex flex-wrap items-start gap-4">
        <div
          className={cn(
            'relative shrink-0 overflow-hidden rounded-md border border-line bg-paper',
            shape === 'wide' ? 'h-28 w-44' : 'size-28',
          )}
        >
          {url ? (
            <Image
              src={url}
              alt=""
              fill
              sizes="176px"
              className={fit === 'contain' ? 'object-contain p-3' : 'object-cover'}
            />
          ) : (
            <div className="grid h-full w-full place-items-center text-muted">
              <Icon name="image" size={28} />
            </div>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
          <label
            htmlFor={inputId}
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-line-strong px-5 text-sm text-ink transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand hover:border-brand hover:text-brand"
          >
            {busy ? <Spinner size={16} /> : <Icon name="upload" size={16} />}
            {busy ? 'Enviando...' : url ? 'Trocar imagem' : 'Enviar imagem'}
            <input
              id={inputId}
              type="file"
              accept={IMAGE_RULES.acceptAttribute}
              className="sr-only"
              disabled={busy}
              onChange={handleChange}
            />
          </label>

          {url ? (
            <button
              type="button"
              onClick={handleRemove}
              disabled={busy}
              className="inline-flex items-center gap-1.5 text-sm text-danger hover:underline disabled:opacity-60"
            >
              <Icon name="trash" size={15} /> Remover imagem
            </button>
          ) : null}

          {hint ? <p className="max-w-md text-[0.8125rem] leading-snug text-muted">{hint}</p> : null}
        </div>
      </div>

      {message ? <FieldError message={message} /> : null}
      {error ? <FieldError message={error} /> : null}
    </div>
  );
}
