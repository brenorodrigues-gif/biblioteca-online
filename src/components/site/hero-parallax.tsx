'use client';

import { useEffect, useRef, type ReactNode, type RefObject } from 'react';

/**
 * Efeito de profundidade: ao rolar a página, o fundo do banner se move
 * mais devagar que o resto. Não roda para quem pediu menos movimento.
 */
export function useParallax(ref: RefObject<HTMLElement | null>, factor = 0.26): void {
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let frame = 0;

    const update = () => {
      frame = 0;
      const offset = Math.min(window.scrollY, 1000) * factor;
      element.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
    };

    const onScroll = () => {
      if (frame === 0) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame !== 0) window.cancelAnimationFrame(frame);
    };
  }, [ref, factor]);
}

/** Camada de fundo do banner com o efeito de profundidade. */
export function HeroParallax({ children }: { children: ReactNode }) {
  const layerRef = useRef<HTMLDivElement>(null);
  useParallax(layerRef);

  return (
    <div ref={layerRef} aria-hidden="true" className="absolute inset-0 -z-20 will-change-transform">
      {children}
    </div>
  );
}
