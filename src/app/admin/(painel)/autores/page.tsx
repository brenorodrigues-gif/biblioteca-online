import Image from 'next/image';
import Link from 'next/link';
import { DeleteEntityButton } from '@/components/admin/delete-button';
import { Badge } from '@/components/ui/badge';
import { ButtonLink } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Icon } from '@/components/ui/icons';
import { formatNumber, pluralize } from '@/lib/utils/format';
import { listAuthorsForAdmin } from '@/modules/authors/queries';

export const metadata = {
  title: 'Autores | Administração',
  robots: { index: false, follow: false },
};

type AuthorsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/** Tira acentos e maiúsculas, para a busca achar "jose" em "José". */
function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

/** Lista de autores, com busca pelo nome. */
export default async function AdminAuthorsPage({ searchParams }: AuthorsPageProps) {
  const params = await searchParams;
  const rawSearch = params.q;
  const search = (Array.isArray(rawSearch) ? (rawSearch[0] ?? '') : (rawSearch ?? ''))
    .trim()
    .slice(0, 100);

  const all = await listAuthorsForAdmin();
  const authors = search
    ? all.filter((author) => normalize(author.name).includes(normalize(search)))
    : all;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-7">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-brand uppercase">Conteúdo</p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-ink sm:text-4xl">Autores</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            Cadastre e mantenha as pessoas que assinam os livros do acervo.
          </p>
        </div>
        <ButtonLink href="/admin/autores/novo">
          <Icon name="plus" size={17} /> Cadastrar autor
        </ButtonLink>
      </header>

      <section className="rounded-lg border border-line bg-surface p-4 sm:p-5">
        <form method="get" action="/admin/autores" className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
          <label className="relative block">
            <span className="sr-only">Buscar autor pelo nome</span>
            <Icon
              name="search"
              size={17}
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted"
            />
            <input
              type="search"
              name="q"
              defaultValue={search}
              placeholder="Buscar autor pelo nome..."
              className="h-11 w-full rounded-md border border-line-strong bg-paper pr-3 pl-10 text-sm text-ink placeholder:text-muted/70 focus:border-brand focus:outline-none"
            />
          </label>
          <button
            type="submit"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-brand px-5 text-sm font-medium text-brand-fg transition-colors hover:bg-brand-strong"
          >
            <Icon name="search" size={16} /> Buscar
          </button>
          <Link
            href="/admin/autores"
            className="inline-flex h-11 items-center justify-center rounded-full border border-line-strong px-5 text-sm text-muted transition-colors hover:border-brand hover:text-brand"
          >
            Limpar
          </Link>
        </form>
      </section>

      {authors.length === 0 ? (
        <EmptyState
          icon="users"
          title={search ? 'Nenhum autor encontrado' : 'Nenhum autor ainda'}
          description={
            search
              ? 'Tente outro trecho do nome ou limpe a busca.'
              : 'Cadastre o primeiro autor. Você também pode criar autores direto no formulário de um livro.'
          }
        >
          {search ? (
            <ButtonLink href="/admin/autores" variant="secondary">
              Limpar busca
            </ButtonLink>
          ) : (
            <ButtonLink href="/admin/autores/novo">
              <Icon name="plus" size={16} /> Cadastrar primeiro autor
            </ButtonLink>
          )}
        </EmptyState>
      ) : (
        <>
          <p className="text-sm text-muted">
            {formatNumber(authors.length)}{' '}
            {authors.length === 1 ? 'autor encontrado' : 'autores encontrados'}
          </p>

          <section className="overflow-hidden rounded-lg border border-line bg-surface" aria-label="Lista de autores">
            <ul className="divide-y divide-line">
              {authors.map((author) => (
                <li
                  key={author.id}
                  className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-4 sm:px-5"
                >
                  <div className="relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-full border border-line bg-paper text-muted">
                    {author.photoUrl ? (
                      <Image src={author.photoUrl} alt="" fill sizes="56px" className="object-cover" />
                    ) : (
                      <Icon name="user" size={24} />
                    )}
                  </div>

                  <div className="min-w-0 flex-1 basis-48">
                    <Link
                      href={`/admin/autores/${author.id}`}
                      className="block truncate font-medium text-ink transition-colors hover:text-brand"
                    >
                      {author.name}
                    </Link>
                    <p className="mt-0.5 truncate text-xs text-muted">{author.slug}</p>
                  </div>

                  <Badge tone="neutral">{pluralize(author.bookCount, 'livro', 'livros')}</Badge>

                  <div className="flex items-center gap-2">
                    <Link
                      href={`/admin/autores/${author.id}`}
                      className="inline-flex h-9 items-center gap-2 rounded-full border border-line-strong px-3 text-sm text-ink transition-colors hover:border-brand hover:text-brand"
                    >
                      <Icon name="edit" size={15} /> Editar
                    </Link>
                    <DeleteEntityButton
                      kind="author"
                      id={author.id}
                      name={author.name}
                      bookCount={author.bookCount}
                      compact
                    />
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </div>
  );
}
