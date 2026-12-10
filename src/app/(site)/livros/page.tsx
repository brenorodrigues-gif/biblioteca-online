import type { Metadata } from 'next';
import { BookGrid } from '@/components/site/book-grid';
import { Breadcrumbs } from '@/components/site/breadcrumbs';
import { CatalogFilters } from '@/components/site/catalog-filters';
import { ButtonLink } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Pagination } from '@/components/ui/pagination';
import { DEFAULT_CATALOG_SORT } from '@/lib/constants';
import { pluralize } from '@/lib/utils/format';
import { getAuthorsWithBooks } from '@/modules/authors/queries';
import { searchCatalog } from '@/modules/books/queries';
import { catalogHref, parseCatalogFilters, type CatalogFilters as ActiveFilters } from '@/modules/books/types';
import { getCategories } from '@/modules/categories/queries';

type CatalogPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/** Diz se há busca, filtro ou ordenação diferente da padrão. */
function hasActiveFilters(filters: ActiveFilters): boolean {
  return Boolean(
    filters.search || filters.category || filters.author || filters.sort !== DEFAULT_CATALOG_SORT,
  );
}

export async function generateMetadata({ searchParams }: CatalogPageProps): Promise<Metadata> {
  const filters = parseCatalogFilters(await searchParams);
  const filtered = hasActiveFilters(filters) || filters.page > 1;

  return {
    title: 'Catálogo',
    description: 'Todos os livros da biblioteca: capas, sinopses e informações de cada obra.',
    alternates: { canonical: '/livros' },
    // Resultados de busca e páginas seguintes não competem com a página principal no Google.
    robots: filtered ? { index: false, follow: true } : undefined,
  };
}

/** Catálogo de livros, com busca, filtros, ordenação e páginas. */
export default async function CatalogPage({ searchParams }: CatalogPageProps) {
  const filters = parseCatalogFilters(await searchParams);
  const hasFilters = hasActiveFilters(filters);

  const [result, categories, authors] = await Promise.all([
    searchCatalog(filters),
    getCategories(),
    getAuthorsWithBooks(),
  ]);

  const total = result.total;
  const emptyPage = result.books.length === 0;

  return (
    <div className="pagina pt-8 pb-4 sm:pt-12">
      <Breadcrumbs items={[{ label: 'Início', href: '/' }, { label: 'Catálogo' }]} />

      <div className="mt-8 flex items-end gap-[clamp(1rem,1.5vw,1.75rem)]">
        <h1 className="text-[clamp(2.5rem,5vw,4.25rem)] leading-none font-medium">Catálogo</h1>
        <span aria-hidden="true" className="fio mb-2 flex-1 sm:mb-3" />
      </div>

      <div className="mt-9">
        <CatalogFilters
          key={catalogHref(filters)}
          filters={filters}
          categories={categories}
          authors={authors}
          hasFilters={hasFilters}
        />
      </div>

      {!emptyPage ? (
        <p aria-live="polite" className="mt-8 text-muted">
          {hasFilters
            ? `${pluralize(total, 'livro', 'livros')} ${total === 1 ? 'encontrado' : 'encontrados'}`
            : pluralize(total, 'livro', 'livros')}
          {filters.page > 1 ? ` · página ${filters.page} de ${result.pageCount}` : ''}
        </p>
      ) : null}

      <div className="mt-8">
        {emptyPage ? (
          <EmptyState
            icon="book"
            title={
              total > 0
                ? 'Não há livros nesta página'
                : hasFilters
                  ? 'Nenhum livro encontrado'
                  : 'O catálogo está sendo preparado'
            }
            description={
              total > 0
                ? 'Esta página de resultados não existe. Volte para o começo da lista.'
                : hasFilters
                  ? 'Tente outro trecho do título, outra categoria ou limpe os filtros.'
                  : 'Os primeiros livros estão a caminho. Volte em breve.'
            }
          >
            {total > 0 ? (
              <ButtonLink href={catalogHref({ ...filters, page: 1 })} variant="outline">
                Ir para a primeira página
              </ButtonLink>
            ) : hasFilters ? (
              <ButtonLink href="/livros" variant="outline">
                Limpar filtros
              </ButtonLink>
            ) : null}
          </EmptyState>
        ) : (
          <BookGrid books={result.books} priorityCount={5} />
        )}
      </div>

      <div className="mt-14">
        <Pagination
          page={result.page}
          pageCount={result.pageCount}
          hrefFor={(page) => catalogHref({ ...filters, page })}
          label="Páginas do catálogo"
        />
      </div>
    </div>
  );
}
