import Image from 'next/image';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { ButtonLink } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Icon } from '@/components/ui/icons';
import { Pagination } from '@/components/ui/pagination';
import { formatNumber } from '@/lib/utils/format';
import { listBooksForAdmin, parseAdminBookFilters } from '@/modules/books/admin-queries';
import { BookRowActions } from '@/components/admin/book-row-actions';

export const metadata = {
  title: 'Livros | Administração',
  robots: { index: false, follow: false },
};

type BooksPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function pageHref(
  page: number,
  filters: ReturnType<typeof parseAdminBookFilters>,
): string {
  const params = new URLSearchParams();
  if (filters.search) params.set('q', filters.search);
  if (filters.status !== 'all') params.set('situacao', filters.status);
  if (page > 1) params.set('pagina', String(page));
  const query = params.toString();
  return query ? `/admin/livros?${query}` : '/admin/livros';
}

/** Lista de todos os livros, incluindo rascunhos, com busca e ações rápidas. */
export default async function AdminBooksPage({ searchParams }: BooksPageProps) {
  const filters = parseAdminBookFilters(await searchParams);
  const result = await listBooksForAdmin(filters);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-7">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-brand uppercase">Conteúdo</p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-ink sm:text-4xl">Livros</h1>
          <p className="mt-2 text-sm text-muted">
            Gerencie o acervo, revise rascunhos e controle o que aparece no catálogo.
          </p>
        </div>
        <ButtonLink href="/admin/livros/novo">
          <Icon name="plus" size={17} /> Cadastrar livro
        </ButtonLink>
      </header>

      <section className="rounded-lg border border-line bg-surface p-4 sm:p-5">
        <form method="get" action="/admin/livros" className="grid gap-3 md:grid-cols-[minmax(0,1fr)_13rem_auto_auto]">
          <label className="relative block">
            <span className="sr-only">Buscar por título</span>
            <Icon name="search" size={17} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
            <input
              type="search"
              name="q"
              defaultValue={filters.search}
              placeholder="Buscar por título ou autor..."
              className="h-11 w-full rounded-md border border-line-strong bg-paper pr-3 pl-10 text-sm text-ink placeholder:text-muted/70 focus:border-brand focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-muted">Situação</span>
            <select
              name="situacao"
              defaultValue={filters.status}
              className="h-11 rounded-md border border-line-strong bg-paper px-3 text-sm text-ink focus:border-brand focus:outline-none"
            >
              <option value="all">Todas</option>
              <option value="published">Publicados</option>
              <option value="draft">Rascunhos</option>
            </select>
          </label>
          <button
            type="submit"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-brand px-5 text-sm font-medium text-brand-fg transition-colors hover:bg-brand-strong"
          >
            <Icon name="search" size={16} /> Filtrar
          </button>
          <Link
            href="/admin/livros"
            className="inline-flex h-11 items-center justify-center rounded-full border border-line-strong px-5 text-sm text-muted transition-colors hover:border-brand hover:text-brand"
          >
            Limpar
          </Link>
        </form>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
        <p>
          {formatNumber(result.total)} {result.total === 1 ? 'livro encontrado' : 'livros encontrados'}
        </p>
        {filters.status !== 'all' ? (
          <Badge tone={filters.status === 'published' ? 'success' : 'warning'}>
            {filters.status === 'published' ? 'Publicados' : 'Rascunhos'}
          </Badge>
        ) : null}
      </div>

      {result.books.length === 0 ? (
        <EmptyState
          icon="book"
          title={filters.search || filters.status !== 'all' ? 'Nenhum livro encontrado' : 'Seu acervo começa aqui'}
          description={
            filters.search || filters.status !== 'all'
              ? 'Tente mudar a busca ou remover o filtro de situação.'
              : 'Cadastre o primeiro livro para começar a organizar sua biblioteca.'
          }
        >
          {filters.search || filters.status !== 'all' ? (
            <ButtonLink href="/admin/livros" variant="secondary">Limpar filtros</ButtonLink>
          ) : (
            <ButtonLink href="/admin/livros/novo"><Icon name="plus" size={16} /> Cadastrar primeiro livro</ButtonLink>
          )}
        </EmptyState>
      ) : (
        <section className="overflow-hidden rounded-lg border border-line bg-surface" aria-label="Lista de livros">
          <div className="hidden grid-cols-[minmax(0,1fr)_9rem_14rem] gap-4 border-b border-line bg-paper/60 px-5 py-3 text-xs font-semibold tracking-wide text-muted uppercase md:grid">
            <span>Livro</span>
            <span>Situação</span>
            <span className="text-right">Ações</span>
          </div>
          <ul className="divide-y divide-line">
            {result.books.map((book) => (
              <li key={book.id} className="grid gap-4 px-4 py-4 sm:px-5 md:grid-cols-[minmax(0,1fr)_9rem_14rem] md:items-center">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="relative grid h-[4.5rem] w-14 shrink-0 place-items-center overflow-hidden rounded border border-line bg-paper text-brand">
                    {book.cover?.url ? (
                      <Image
                        src={book.cover.url}
                        alt={`Capa de ${book.title}`}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    ) : (
                      <Icon name="book" size={23} />
                    )}
                  </div>
                  <div className="min-w-0">
                    <Link href={`/admin/livros/${book.id}`} className="block truncate font-medium text-ink transition-colors hover:text-brand">
                      {book.title}
                    </Link>
                    <p className="mt-1 truncate text-xs text-muted">
                      {book.authors.map((author) => author.name).join(', ') || 'Autor não informado'}
                    </p>
                    <p className="mt-1 truncate text-xs text-muted">
                      {book.category?.name ?? 'Sem categoria'}
                      {book.publicationYear ? ` · ${book.publicationYear}` : ''}
                      {book.isFeatured ? ' · Destaque' : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 md:block">
                  <Badge tone={book.status === 'published' ? 'success' : 'warning'}>
                    {book.status === 'published' ? 'Publicado' : 'Rascunho'}
                  </Badge>
                  {book.isNewRelease ? <Badge tone="accent">Lançamento</Badge> : null}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 md:justify-end">
                  <Link href={`/admin/livros/${book.id}`} className="inline-flex h-9 items-center gap-2 rounded-full border border-line-strong px-3 text-sm text-ink transition-colors hover:border-brand hover:text-brand">
                    <Icon name="edit" size={15} /> Editar
                  </Link>
                  <BookRowActions
                    bookId={book.id}
                    title={book.title}
                    status={book.status}
                    isFeatured={book.isFeatured}
                  />
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Pagination
        page={result.page}
        pageCount={result.pageCount}
        hrefFor={(page) => pageHref(page, filters)}
        label="Páginas dos livros"
      />
    </div>
  );
}
