import type { Book } from '@/modules/books/types';

type Detail = {
  label: string;
  value: string;
};

/**
 * Dados editoriais do livro, em colunas.
 * Só aparece o que estiver cadastrado. As informações extras (nome e valor
 * livres, como "Tradução") entram no fim da lista.
 */
export function BookDetails({ book }: { book: Book }) {
  const details: Detail[] = [];

  const add = (label: string, value: string | number | null) => {
    if (value === null || value === '') return;
    details.push({ label, value: String(value) });
  };

  add('Gênero', book.genre);
  add('Editora', book.publisher);
  add('Ano', book.publicationYear);
  add('Páginas', book.pageCount);
  add('Idioma', book.language);
  add('Formato', book.format);
  add('Dimensões', book.dimensions);
  add('Edição', book.edition);
  add('ISBN', book.isbn);
  for (const item of book.extraInfo) add(item.label, item.value);

  if (details.length === 0) return null;

  return (
    <dl className="mt-9 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-line pt-7 sm:grid-cols-3">
      {details.map((detail) => (
        <div key={`${detail.label}|${detail.value}`}>
          <dt className="text-[0.9375rem] tracking-[0.12em] text-muted uppercase">{detail.label}</dt>
          <dd className="mt-1 text-[1.1875rem] text-ink">{detail.value}</dd>
        </div>
      ))}
    </dl>
  );
}
