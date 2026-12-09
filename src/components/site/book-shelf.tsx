import type { CSSProperties } from 'react';
import type { BookSummary } from '@/modules/books/types';
import { BookCard } from './book-card';
import { Reveal } from './reveal';
import { SectionHeading } from './section-heading';
import { ShelfScroller } from './shelf-scroller';

type BookShelfProps = {
  id: string;
  title: string;
  books: BookSummary[];
  /** Endereço do link "Ver todos". */
  href?: string;
  /** Carrega as capas desta vitrine com prioridade. Use só na primeira da página. */
  priority?: boolean;
};

/**
 * Vitrine da página inicial: título com fio dourado e uma fileira de livros.
 * Ao entrar na tela, o fio se desenha e as capas surgem em sequência.
 * Com mais livros do que cabem na tela, a fileira vira carrossel.
 */
export function BookShelf({ id, title, books, href, priority = false }: BookShelfProps) {
  if (books.length === 0) return null;

  return (
    <Reveal mode="children">
      <section aria-labelledby={id}>
        <SectionHeading
          id={id}
          title={title}
          href={href}
          className="revelar-item lg:pr-[0.9vw] lg:pl-[1.8vw]"
        />

        <div className="mt-6 lg:px-[4.1vw]">
          <ShelfScroller label={title}>
            {books.map((book, index) => (
              <li
                key={book.id}
                className="revelar-item"
                style={{ '--i': Math.min(index, 6) + 1 } as CSSProperties}
              >
                <BookCard book={book} priority={priority && index < 5} />
              </li>
            ))}
          </ShelfScroller>
        </div>
      </section>
    </Reveal>
  );
}
