'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Icon } from '@/components/ui/icons';
import { cn } from '@/lib/utils/cn';

type ShelfScrollerProps = {
  /** Nome da vitrine, para leitores de tela. Exemplo: "Destaques". */
  label: string;
  /** Os itens da vitrine, cada um em um <li>. */
  children: ReactNode;
};

const ARROW_CLASSES =
  'absolute top-[42%] z-10 grid size-11 -translate-y-1/2 place-items-center rounded-full border ' +
  'border-hairline bg-paper/85 text-ink transition-[opacity,color,border-color] duration-300 ' +
  'hover:border-brand hover:text-brand';

/**
 * Vitrine em carrossel.
 *
 * Com até 5 livros (em telas grandes), é uma fileira comum.
 * Com mais livros, a fileira desliza: pelas setas, pelo arrasto do dedo
 * no celular ou pela barra de rolagem do mouse. As setas só aparecem
 * quando existe algo para mostrar naquele lado.
 */
export function ShelfScroller({ label, children }: ShelfScrollerProps) {
  const trackRef = useRef<HTMLUListElement>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(false);

  const update = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    const maxScroll = track.scrollWidth - track.clientWidth;
    setCanGoBack(track.scrollLeft > 4);
    setCanGoForward(track.scrollLeft < maxScroll - 4);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    update();
    track.addEventListener('scroll', update, { passive: true });

    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
    observer?.observe(track);

    return () => {
      track.removeEventListener('scroll', update);
      observer?.disconnect();
    };
  }, [update]);

  function move(direction: 1 | -1) {
    const track = trackRef.current;
    if (!track) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    track.scrollBy({
      left: direction * track.clientWidth,
      behavior: reduceMotion ? 'auto' : 'smooth',
    });
  }

  return (
    <div className="relative">
      <ul ref={trackRef} aria-label={label} className="estante-trilho">
        {children}
      </ul>

      <button
        type="button"
        onClick={() => move(-1)}
        aria-label={`${label}: ver livros anteriores`}
        disabled={!canGoBack}
        className={cn(
          ARROW_CLASSES,
          'left-1 lg:-left-[3.45vw]',
          canGoBack ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
      >
        <Icon name="chevron-left" size={20} />
      </button>

      <button
        type="button"
        onClick={() => move(1)}
        aria-label={`${label}: ver mais livros`}
        disabled={!canGoForward}
        className={cn(
          ARROW_CLASSES,
          'right-1 lg:-right-[3.45vw]',
          canGoForward ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
      >
        <Icon name="chevron-right" size={20} />
      </button>
    </div>
  );
}
