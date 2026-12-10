import { getRelatedBooks } from '@/modules/books/queries';
import type { Book } from '@/modules/books/types';
import { BookShelf } from './book-shelf';

/**
 * Outros livros para quem terminou de ler esta página: os da mesma categoria
 * e, sem categoria ou sem outros livros nela, os do catálogo.
 * Sem nenhum outro livro publicado, a seção não aparece.
 */
export async function RelatedBooks({ book }: { book: Pick<Book, 'id' | 'category'> }) {
  const books = await getRelatedBooks(book);
  if (books.length === 0) return null;

  return (
    <div className="mt-20">
      <BookShelf
        id="outros-livros"
        title="Outros livros"
        books={books}
        href={book.category ? `/categorias/${book.category.slug}` : '/livros'}
      />
    </div>
  );
}
