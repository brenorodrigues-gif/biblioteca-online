'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils/cn';
import { useParallax } from './hero-parallax';

/** Tempo de cada imagem na tela, em milissegundos. */
const INTERVAL_MS = 7000;

/**
 * Imagens de fundo do banner, com zoom lento e efeito de profundidade.
 * Com mais de uma imagem, elas se alternam sozinhas e aparecem as bolinhas
 * para escolher qual mostrar.
 *
 * A troca automática para enquanto o mouse ou o teclado está nas bolinhas,
 * e não acontece para quem pediu menos movimento no aparelho.
 */
export function HeroSlides({ images }: { images: string[] }) {
  const layerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = images.length;

  useParallax(layerRef);

  useEffect(() => {
    if (count < 2 || paused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % count);
    }, INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [count, paused]);

  return (
    <>
      <div ref={layerRef} aria-hidden="true" className="absolute inset-0 -z-20 will-change-transform">
        {images.map((src, index) => (
          <Image
            key={src}
            src={src}
            alt=""
            fill
            priority={index === 0}
            sizes="100vw"
            className={cn(
              'banner-zoom object-cover transition-opacity duration-[1400ms] ease-out',
              index === active ? 'opacity-100' : 'opacity-0',
            )}
          />
        ))}
      </div>

      {count > 1 ? (
        <div
          role="group"
          aria-label="Imagens do banner"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
          className="absolute inset-x-0 bottom-[clamp(1.75rem,2.9vw,3rem)] z-10 flex justify-center gap-3.5"
        >
          {images.map((src, index) => (
            <button
              key={src}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`Mostrar a imagem ${index + 1} de ${count}`}
              aria-pressed={index === active}
              className={cn(
                // A área de toque é maior que a bolinha visível.
                "relative size-3 rounded-full transition-[background-color,transform] duration-300 after:absolute after:-inset-2 after:content-['']",
                index === active ? 'scale-110 bg-brand' : 'bg-ink/30 hover:bg-ink/60',
              )}
            />
          ))}
        </div>
      ) : null}
    </>
  );
}
