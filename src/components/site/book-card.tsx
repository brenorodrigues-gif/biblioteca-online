import Link from 'next/link';
import { joinNames } from '@/lib/utils/format';
import { bookPath, type BookSummary } from '@/modules/books/types';
import { CoverImage } from './cover-image';

type BookCardProps = {
  book: BookSummary;
  priority?: boolean;
};

/**
 * Um livro na vitrine: capa, título e autor, centralizados.
 * A área toda é clicável. Ao passar o mouse, a capa sobe, ganha brilho
 * dourado e o título fica dourado (classe "cartao-livro" em globals.css).
 */
export function BookCard({ book, priority = false }: BookCardProps) {
  const authors = joinNames(book.authors.map((author) => author.name));

  return (
    <article className="cartao-livro group relative text-center">
      <CoverImage book={book} priority={priority} className="mx-auto w-full" />

      <h3 className="mt-3 text-[1.0625rem] leading-snug font-medium">
        <Link
          href={bookPath(book.slug)}
          className="transition-colors duration-300 group-hover:text-brand after:absolute after:inset-0 after:content-['']"
        >
          {book.title}
        </Link>
      </h3>

      {authors ? <p className="mt-0.5 text-[0.875rem] text-muted">{authors}</p> : null}
    </article>
  );
}
