import { cn } from '@/lib/utils/cn';
import type { BookSummary } from '@/modules/books/types';
import { BookCard } from './book-card';

type BookGridProps = {
  books: BookSummary[];
  /** Quantas capas do início carregam com prioridade. */
  priorityCount?: number;
  className?: string;
};

/** Grade de livros: 2 colunas no celular, até 5 em telas grandes. */
export function BookGrid({ books, priorityCount = 0, className }: BookGridProps) {
  return (
    <ul
      className={cn(
        'grid grid-cols-2 gap-x-6 gap-y-12 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 xl:gap-x-16 2xl:gap-x-20',
        className,
      )}
    >
      {books.map((book, index) => (
        <li key={book.id}>
          <BookCard book={book} priority={index < priorityCount} />
        </li>
      ))}
    </ul>
  );
}
