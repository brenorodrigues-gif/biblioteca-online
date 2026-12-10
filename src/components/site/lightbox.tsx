'use client';

import Image from 'next/image';
import { useEffect, useRef, type MouseEvent } from 'react';
import { Icon } from '@/components/ui/icons';

export type LightboxImage = {
  url: string;
  alt: string;
  caption?: string;
};

type LightboxProps = {
  images: LightboxImage[];
  /** Posição da imagem aberta. Com null, a janela fica fechada. */
  index: number | null;
  onClose: () => void;
  onNavigate: (index: number) => void;
};

const ARROW =
  'absolute top-1/2 z-10 grid size-12 -translate-y-1/2 place-items-center rounded-full border ' +
  'border-ink/30 bg-paper/70 text-ink backdrop-blur-sm transition-colors hover:border-brand hover:text-brand';

/**
 * Imagem em tela cheia. Fecha com Esc, com o botão de fechar ou com um clique
 * no fundo. Com mais de uma imagem, as setas do teclado (← →) e os botões
 * passam de uma para outra. Enquanto está aberta, o foco do teclado fica
 * preso dentro dela.
 */
export function Lightbox({ images, index, onClose, onNavigate }: LightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const open = index !== null;
  const count = images.length;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (index === null || count < 2) return;
    const position: number = index;

    function handleKey(event: KeyboardEvent) {
      if (event.key === 'ArrowRight') onNavigate((position + 1) % count);
      if (event.key === 'ArrowLeft') onNavigate((position - 1 + count) % count);
    }

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [index, count, onNavigate]);

  const current = index !== null ? images[index] : null;

  // Um clique no fundo escuro (e não na imagem ou nos botões) fecha a janela.
  function closeOnBackground(event: MouseEvent<HTMLElement>) {
    if (event.target === event.currentTarget) onClose();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label="Galeria de imagens"
      onClose={onClose}
      className="m-0 h-dvh max-h-none w-dvw max-w-none border-0 bg-transparent p-0 text-ink backdrop:bg-black/90"
    >
      {current && index !== null ? (
        <div onClick={closeOnBackground} className="flex h-full flex-col">
          <div className="flex items-center justify-between px-4 py-3 sm:px-6">
            <p aria-live="polite" className="text-[1rem] text-ink/80">
              {index + 1} de {count}
            </p>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar"
              className="grid size-11 place-items-center rounded-full border border-ink/30 transition-colors hover:border-brand hover:text-brand"
            >
              <Icon name="close" size={20} />
            </button>
          </div>

          <div onClick={closeOnBackground} className="relative min-h-0 flex-1 px-4 sm:px-20">
            <div className="relative h-full w-full">
              <Image
                key={current.url}
                src={current.url}
                alt={current.alt}
                fill
                sizes="100vw"
                className="object-contain"
              />
            </div>

            {count > 1 ? (
              <>
                <button
                  type="button"
                  onClick={() => onNavigate((index - 1 + count) % count)}
                  aria-label="Imagem anterior"
                  className={`${ARROW} left-2 sm:left-5`}
                >
                  <Icon name="chevron-left" size={22} />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate((index + 1) % count)}
                  aria-label="Próxima imagem"
                  className={`${ARROW} right-2 sm:right-5`}
                >
                  <Icon name="chevron-right" size={22} />
                </button>
              </>
            ) : null}
          </div>

          <p className="px-4 py-4 text-center text-[1.0625rem] text-ink/80">{current.caption}</p>
        </div>
      ) : null}
    </dialog>
  );
}
