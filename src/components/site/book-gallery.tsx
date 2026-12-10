'use client';

import Image from 'next/image';
import { useState } from 'react';
import { Icon } from '@/components/ui/icons';
import { cn } from '@/lib/utils/cn';
import { Lightbox } from './lightbox';

export type GalleryImage = {
  id: string;
  url: string;
  /** Descrição da imagem para leitores de tela. */
  alt: string;
  /** Nome curto. Exemplo: "Contracapa". */
  label: string;
  width: number | null;
  height: number | null;
};

/**
 * Imagens de um livro na página pública.
 *
 * A imagem grande aparece inteira (sem cortar). As miniaturas abaixo trocam
 * a imagem grande. Clicar na imagem grande abre a ampliação em tela cheia.
 * A capa frontal é sempre a primeira.
 */
export function BookGallery({ images }: { images: GalleryImage[] }) {
  const [active, setActive] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const current = images[active] ?? images[0];
  if (!current) return null;

  return (
    <div>
      <button
        type="button"
        onClick={() => setLightboxIndex(active)}
        aria-label={`Ampliar: ${current.label}`}
        className="group relative block w-full cursor-zoom-in overflow-hidden rounded-[3px] border border-ink/15 shadow-2xl shadow-black/60"
      >
        <Image
          key={current.id}
          src={current.url}
          alt={current.alt}
          width={current.width ?? 800}
          height={current.height ?? 1200}
          sizes="(min-width: 768px) 32vw, 78vw"
          priority
          className="h-auto w-full"
        />
        <span
          aria-hidden="true"
          className="absolute right-3 bottom-3 grid size-9 place-items-center rounded-full bg-paper/80 text-ink opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
        >
          <Icon name="expand" size={16} />
        </span>
      </button>

      {images.length > 1 ? (
        <ul aria-label="Imagens do livro" className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-5 md:grid-cols-4 lg:grid-cols-5">
          {images.map((image, index) => (
            <li key={image.id}>
              <button
                type="button"
                onClick={() => setActive(index)}
                aria-pressed={index === active}
                aria-label={`Mostrar: ${image.label}`}
                title={image.label}
                className={cn(
                  'relative block aspect-square w-full overflow-hidden rounded-[3px] border transition-colors',
                  index === active ? 'border-brand' : 'border-ink/15 hover:border-ink/45',
                )}
              >
                <Image src={image.url} alt="" fill sizes="80px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      <Lightbox
        images={images.map((image) => ({ url: image.url, alt: image.alt, caption: image.label }))}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={(index) => {
          setLightboxIndex(index);
          setActive(index);
        }}
      />
    </div>
  );
}
