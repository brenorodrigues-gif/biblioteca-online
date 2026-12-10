import type { Book } from '@/modules/books/types';

/**
 * Dados estruturados para o Google (formato schema.org).
 * Ajudam o buscador a entender que a página é um livro e a mostrar
 * título, autor e capa nos resultados.
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  // O "<" é trocado para que nenhum texto cadastrado consiga fechar a tag do script.
  const json = JSON.stringify(data).replace(/</g, '\\u003c');

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

/** Monta os dados estruturados de um livro. Só entra o que estiver cadastrado. */
export function buildBookJsonLd(book: Book, siteUrl: string): Record<string, unknown> {
  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Book',
    name: book.title,
    url: `${siteUrl}/livros/${book.slug}`,
  };

  if (book.synopsis) data.description = book.synopsis;
  if (book.cover) data.image = book.cover.url;
  if (book.authors.length > 0) {
    data.author = book.authors.map((author) => ({ '@type': 'Person', name: author.name }));
  }
  if (book.publisher) data.publisher = { '@type': 'Organization', name: book.publisher };
  if (book.publicationYear) data.datePublished = String(book.publicationYear);
  if (book.pageCount) data.numberOfPages = book.pageCount;
  if (book.isbn) data.isbn = book.isbn;

  return data;
}
