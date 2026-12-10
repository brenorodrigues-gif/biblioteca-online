import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BookGrid } from '@/components/site/book-grid';
import { Breadcrumbs } from '@/components/site/breadcrumbs';
import { ButtonLink } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Pagination } from '@/components/ui/pagination';
import { DEFAULT_CATALOG_SORT } from '@/lib/constants';
import { pluralize } from '@/lib/utils/format';
import { searchCatalog } from '@/modules/books/queries';
import { parseCatalogFilters } from '@/modules/books/types';
import { getCategoryBySlug } from '@/modules/categories/queries';

type CategoryPageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params, searchParams }: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) return { title: 'Categoria não encontrada' };

  const { page } = parseCatalogFilters(await searchParams);

  return {
    title: category.name,
    description: category.description || `Livros da categoria ${category.name}.`,
    alternates: { canonical: `/categorias/${category.slug}` },
    robots: page > 1 ? { index: false, follow: true } : undefined,
  };
}

/** Livros de uma categoria. */
export default async function CategoryPage({ params, searchParams }: CategoryPageProps) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) notFound();

  const { page } = parseCatalogFilters(await searchParams);

  const result = await searchCatalog({
    search: '',
    category: category.slug,
    author: '',
    sort: DEFAULT_CATALOG_SORT,
    page,
  });

  const basePath = `/categorias/${category.slug}`;

  return (
    <div className="pagina pt-8 pb-4 sm:pt-12">
      <Breadcrumbs
        items={[
          { label: 'Início', href: '/' },
          { label: 'Categorias', href: '/categorias' },
          { label: category.name },
        ]}
      />

      <header className="mt-8 max-w-3xl">
        <p className="sobrescrito">Categoria</p>
        <h1 className="mt-2 text-[clamp(2.5rem,5vw,4.25rem)] leading-none font-medium">{category.name}</h1>
        {category.description ? (
          <p className="mt-5 text-[1.3125rem] leading-relaxed text-ink/90">{category.description}</p>
        ) : null}
        <span aria-hidden="true" className="fio mt-6 block w-24" />
      </header>

      {result.books.length > 0 ? (
        <>
          <p aria-live="polite" className="mt-8 text-muted">
            {pluralize(result.total, 'livro', 'livros')}
            {page > 1 ? ` · página ${page} de ${result.pageCount}` : ''}
          </p>
          <div className="mt-8">
            <BookGrid books={result.books} priorityCount={5} />
          </div>
          <div className="mt-14">
            <Pagination
              page={result.page}
              pageCount={result.pageCount}
              hrefFor={(target) => (target > 1 ? `${basePath}?pagina=${target}` : basePath)}
              label={`Páginas da categoria ${category.name}`}
            />
          </div>
        </>
      ) : (
        <div className="mt-10">
          <EmptyState
            icon="book"
            title={result.total > 0 ? 'Não há livros nesta página' : 'Ainda não há livros nesta categoria'}
            description={
              result.total > 0
                ? 'Esta página de resultados não existe. Volte para o começo da lista.'
                : 'Os livros desta seção estão a caminho. Veja o restante do acervo no catálogo.'
            }
          >
            <ButtonLink href={result.total > 0 ? basePath : '/livros'} variant="outline">
              {result.total > 0 ? 'Ir para a primeira página' : 'Ver o catálogo'}
            </ButtonLink>
          </EmptyState>
        </div>
      )}
    </div>
  );
}
