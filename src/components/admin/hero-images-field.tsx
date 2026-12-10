'use client';

import Image from 'next/image';
import { useEffect, useId, useRef, useState, type ChangeEvent } from 'react';
import { FieldError } from '@/components/ui/field';
import { Icon } from '@/components/ui/icons';
import { Spinner } from '@/components/ui/spinner';
import { BUCKETS, HERO_MAX_IMAGES, IMAGE_RULES } from '@/lib/constants';
import { siteAssetUrl } from '@/lib/storage-url';
import { removeUploadedImages, uploadImage } from '@/modules/media/upload';
import { siteAssetPath } from '@/modules/media/validation';

type HeroItem = {
  path: string;
  url: string;
};

type HeroImagesFieldProps = {
  /** Imagens já salvas, na ordem em que aparecem. */
  initialImages: HeroItem[];
  /** Resultado do salvamento quando der certo (e null antes). Veja ImageField. */
  savedToken: unknown;
  error?: string;
};

const ARROW =
  'grid size-8 place-items-center rounded-full border border-line text-muted transition-colors ' +
  'hover:border-brand hover:text-brand disabled:cursor-not-allowed disabled:opacity-35 ' +
  'disabled:hover:border-line disabled:hover:text-muted';

/**
 * Imagens do banner da página inicial: até 3, que se alternam sozinhas.
 * As setas mudam a ordem. A primeira imagem é a que aparece ao abrir o site
 * e a que vai nos compartilhamentos em redes sociais.
 *
 * O campo envia a lista de caminhos no campo escondido "heroImagePaths".
 */
export function HeroImagesField({ initialImages, savedToken, error }: HeroImagesFieldProps) {
  const inputId = useId();
  const [items, setItems] = useState<HeroItem[]>(initialImages);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const itemsRef = useRef(items);
  const pendingRef = useRef<string[]>([]);

  function update(next: HeroItem[]) {
    itemsRef.current = next;
    setItems(next);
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
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = '';
    if (files.length === 0) return;

    const room = HERO_MAX_IMAGES - itemsRef.current.length;
    if (room <= 0) {
      setMessage(`O banner aceita até ${HERO_MAX_IMAGES} imagens. Remova uma para enviar outra.`);
      return;
    }

    setMessage('');
    setBusy(true);

    for (const file of files.slice(0, room)) {
      const result = await uploadImage({
        bucket: BUCKETS.site,
        file,
        buildPath: (extension) => siteAssetPath('banner', extension),
        options: { maxDimension: 2400 },
      });

      if (!result.ok) {
        setMessage(result.message);
        continue;
      }

      const url = siteAssetUrl(result.path);
      if (!url) continue;

      pendingRef.current.push(result.path);
      update([...itemsRef.current, { path: result.path, url }]);
    }

    if (files.length > room) {
      setMessage(`O banner aceita até ${HERO_MAX_IMAGES} imagens. As demais foram ignoradas.`);
    }

    setBusy(false);
  }

  function remove(path: string) {
    if (pendingRef.current.includes(path)) {
      pendingRef.current = pendingRef.current.filter((item) => item !== path);
      void removeUploadedImages(BUCKETS.site, [path]);
    }
    update(itemsRef.current.filter((item) => item.path !== path));
  }

  function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    const next = [...itemsRef.current];
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    update(next);
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-medium text-ink">Imagens do banner</span>
      <input type="hidden" name="heroImagePaths" value={JSON.stringify(items.map((item) => item.path))} />

      <ul className="grid gap-4 sm:grid-cols-3">
        {items.map((item, index) => (
          <li key={item.path} className="rounded-md border border-line p-2">
            <div className="relative aspect-[8/3] overflow-hidden rounded bg-paper">
              <Image src={item.url} alt="" fill sizes="(min-width: 640px) 28vw, 90vw" className="object-cover" />
            </div>

            <div className="mt-2 flex items-center justify-between gap-2">
              <span className="text-xs text-muted">
                Imagem {index + 1}
                {index === 0 ? ' (principal)' : ''}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => move(index, -1)}
                  disabled={busy || index === 0}
                  aria-label={`Mover a imagem ${index + 1} para antes`}
                  title="Mover para antes"
                  className={ARROW}
                >
                  <Icon name="chevron-left" size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => move(index, 1)}
                  disabled={busy || index === items.length - 1}
                  aria-label={`Mover a imagem ${index + 1} para depois`}
                  title="Mover para depois"
                  className={ARROW}
                >
                  <Icon name="chevron-right" size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => remove(item.path)}
                  disabled={busy}
                  aria-label={`Remover a imagem ${index + 1}`}
                  title="Remover"
                  className="grid size-8 place-items-center rounded-full border border-line text-danger transition-colors hover:border-danger hover:bg-danger-soft disabled:opacity-40"
                >
                  <Icon name="trash" size={15} />
                </button>
              </div>
            </div>
          </li>
        ))}

        {items.length < HERO_MAX_IMAGES ? (
          <li>
            <label
              htmlFor={inputId}
              className="grid aspect-[8/3] cursor-pointer place-items-center rounded-md border border-dashed border-line-strong text-muted transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand hover:border-brand hover:text-brand"
            >
              <span className="flex flex-col items-center gap-1 px-3 text-center text-sm">
                {busy ? <Spinner size={22} /> : <Icon name="upload" size={22} />}
                {busy ? 'Enviando...' : 'Adicionar imagem'}
              </span>
              <input
                id={inputId}
                type="file"
                multiple
                accept={IMAGE_RULES.acceptAttribute}
                className="sr-only"
                disabled={busy}
                onChange={handleChange}
              />
            </label>
          </li>
        ) : null}
      </ul>

      <p className="max-w-2xl text-[0.8125rem] leading-snug text-muted">
        Até {HERO_MAX_IMAGES} imagens, que se alternam sozinhas. Use imagens largas (cerca de
        2400 × 750 pixels), escuras e sem texto escrito, porque o título e o botão ficam por
        cima. Deixe o lado esquerdo mais vazio e coloque a figura principal à direita. Sem nenhuma
        imagem, o site mostra uma cena noturna desenhada.
      </p>

      {message ? <FieldError message={message} /> : null}
      {error ? <FieldError message={error} /> : null}
    </div>
  );
}
