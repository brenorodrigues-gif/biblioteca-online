import Image from 'next/image';
import { cn } from '@/lib/utils/cn';
import { imageAltText, type BookSummary } from '@/modules/books/types';

type CoverImageProps = {
  book: Pick<BookSummary, 'title' | 'cover'>;
  /** Largura que a capa ocupa na tela, para o navegador baixar o tamanho certo. */
  sizes?: string;
  /** Carrega antes das outras imagens. Use nas primeiras capas da página. */
  priority?: boolean;
  className?: string;
};

/**
 * Capa de um livro nas vitrines e no catálogo.
 *
 * A moldura é quase quadrada. Uma capa mais alta que isso aparece
 * cortada no topo e na base; a imagem inteira fica na página do livro.
 *
 * Se o livro ainda não tem capa, mostra uma capa provisória: fundo em
 * degradê com o título em maiúsculas na parte de baixo.
 */
export function CoverImage({
  book,
  sizes = '(min-width: 1280px) 13vw, (min-width: 768px) 22vw, (min-width: 640px) 28vw, 42vw',
  priority = false,
  className,
}: CoverImageProps) {
  if (book.cover) {
    return (
      <span className={cn('capa', className)}>
        <Image
          src={book.cover.url}
          alt={imageAltText(book.cover, book.title)}
          fill
          sizes={sizes}
          priority={priority}
        />
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        'capa flex flex-col items-center justify-end bg-linear-to-b from-accent/45 via-surface to-paper px-3 pb-[12%] text-center',
        className,
      )}
    >
      <span className="line-clamp-3 text-[clamp(0.8125rem,1.2vw,1.25rem)] leading-[1.15] font-medium tracking-[0.08em] text-ink/90 uppercase">
        {book.title}
      </span>
      <span className="fio mt-2.5 w-7" />
    </span>
  );
}
