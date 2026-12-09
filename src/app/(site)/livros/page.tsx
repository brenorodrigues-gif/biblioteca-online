import type { Metadata } from 'next';
import Link from 'next/link';
import { BookGrid } from '@/components/site/book-grid';
import { CatalogSort } from '@/components/site/catalog-sort';
import { PageHero } from '@/components/site/page-hero';
import { SearchForm } from '@/components/site/search-form';
import { ButtonLink } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Pagination } from '@/components/ui/pagination';
import { cn } from '@/lib/utils/cn';
import { pluralize } from '@/lib/utils/format';
import { getAuthorsWithBooks } from '@/modules/authors/queries';
import { searchCatalog } from '@/modules/books/queries';
import { catalogHref, parseCatalogFilters } from '@/modules/books/types';
import { getCategories } from '@/modules/categories/queries';

export const metadata: Metadata = {
  title: 'Catálogo',
  description:
    'Todos os livros publicados pela biblioteca, com busca por título, autor e categoria.',
};

function chipClasses(active: boolean): string {
  return cn(
    'inline-flex items-center rounded-full border px-4 py-2 text-[0.9375rem] leading-none transition-colors',
    active
      ? 'border-brand bg-brand text-brand-fg'
      : 'border-line-strong text-muted hover:border-brand hover:text-brand',
  );
}

/**
 * Catálogo completo.
 * Busca, filtro por categoria, ordem e paginação — tudo pelo endereço da página,
 * para cada combinação poder ser guardada e compartilhada.
 */
export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const filters = parseCatalogFilters(await searchParams);

  const [result, categories, authors] = await Promise.all([
    searchCatalog(filters),
    getCategories(),
    getAuthorsWithBooks(),
  ]);

  const category = filters.category
    ? (categories.find((item) => item.slug === filters.category) ?? null)
    : null;
  const author = filters.author
    ? (authors.find((item) => item.slug === filters.author) ?? null)
    : null;

  // O seletor de ordem preserva a busca e os filtros atuais.
  const sortParams: Record<string, string> = {};
  if (filters.search) sortParams.q = filters.search;
  if (filters.category) sortParams.categoria = filters.category;
  if (filters.author) sortParams.autor = filters.author;

  const hasFilters = Boolean(filters.search || filters.category || filters.author);
  const chipFilters = {
    search: filters.search,
    author: filters.author,
    sort: filters.sort,
  };

  return (
    <>
      <PageHero
        eyebrow="O acervo"
        title="Catálogo"
        subtitle="Todos os livros publicados pela biblioteca. Busque por título ou autor, filtre por categoria e escolha a ordem da estante."
      />

      <div className="pagina pb-[clamp(3rem,5vw,5rem)]">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <SearchForm
            id="busca-catalogo"
            size="lg"
            defaultValue={filters.search}
            className="w-full md:max-w-md"
          />

          <div className="flex items-center gap-3 md:justify-end">
            <span className="hidden text-[0.75rem] tracking-[0.22em] text-muted uppercase sm:inline">
              Ordenar
            </span>
            <CatalogSort value={filters.sort} params={sortParams} />
          </div>
        </div>

        <nav aria-label="Filtrar por categoria" className="mt-6 flex flex-wrap gap-2">
          <Link
            href={catalogHref(chipFilters)}
            aria-current={!category ? 'page' : undefined}
            className={chipClasses(!category)}
          >
            Todos os livros
          </Link>

          {categories.map((item) => (
            <Link
              key={item.id}
              href={catalogHref({ ...chipFilters, category: item.slug })}
              aria-current={category?.slug === item.slug ? 'page' : undefined}
              className={chipClasses(category?.slug === item.slug)}
            >
              {item.name}
            </Link>
          ))}
        </nav>

        <div className="mt-9 flex flex-wrap items-baseline justify-between gap-3">
          <p className="text-[1.0625rem] text-muted">
            {pluralize(result.total, 'livro encontrado', 'livros encontrados')}
            {filters.search ? ` para “${filters.search}”` : ''}
            {category ? ` em ${category.name}` : ''}
            {author ? ` de ${author.name}` : ''}
          </p>

          {hasFilters ? (
            <Link
              href="/livros"
              className="text-[0.9375rem] text-brand transition-colors hover:text-brand-strong"
            >
              Limpar filtros
            </Link>
          ) : null}
        </div>

        {result.books.length > 0 ? (
          <>
            <BookGrid books={result.books} priorityCount={10} className="mt-6" />

            <div className="mt-14">
              <Pagination
                page={result.page}
                pageCount={result.pageCount}
                hrefFor={(page) => catalogHref({ ...filters, page })}
                label="Páginas do catálogo"
              />
            </div>
          </>
        ) : (
          <EmptyState
            icon="book"
            title="Nenhum livro encontrado"
            description="Tente outro termo de busca ou explore o acervo por categoria."
            className="mt-8"
          >
            <ButtonLink href="/livros" variant="secondary">
              Ver todo o catálogo
            </ButtonLink>
            <ButtonLink href="/categorias" variant="ghost">
              Explorar categorias
            </ButtonLink>
          </EmptyState>
        )}
      </div>
    </>
  );
}
