import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BookGrid } from '@/components/site/book-grid';
import { Breadcrumbs } from '@/components/site/breadcrumbs';
import { PageHero } from '@/components/site/page-hero';
import { ButtonLink } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Pagination } from '@/components/ui/pagination';
import { pluralize } from '@/lib/utils/format';
import { searchCatalog } from '@/modules/books/queries';
import { parseCatalogFilters } from '@/modules/books/types';
import { getCategoryBySlug } from '@/modules/categories/queries';

type CategoryPageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);

  if (!category) return { title: 'Categoria não encontrada' };

  return {
    title: category.name,
    description: category.description || undefined,
  };
}

/** Livros de uma categoria, com paginação. */
export default async function CategoryPage({ params, searchParams }: CategoryPageProps) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);

  if (!category) notFound();

  const filters = parseCatalogFilters(await searchParams);
  const result = await searchCatalog({ ...filters, category: slug });

  const hrefFor = (page: number) =>
    page > 1 ? `/categorias/${slug}?pagina=${page}` : `/categorias/${slug}`;

  return (
    <>
      <PageHero
        eyebrow="Categoria"
        title={category.name}
        subtitle={
          category.description || `${pluralize(category.bookCount, 'livro', 'livros')} nesta categoria.`
        }
      />

      <div className="pagina pb-[clamp(3rem,5vw,5rem)]">
        <Breadcrumbs
          items={[
            { label: 'Início', href: '/' },
            { label: 'Categorias', href: '/categorias' },
            { label: category.name },
          ]}
        />

        <div className="mt-8 flex flex-wrap items-baseline justify-between gap-3">
          <p className="text-[1.0625rem] text-muted">
            {pluralize(result.total, 'livro encontrado', 'livros encontrados')}
          </p>

          <Link
            href="/categorias"
            className="text-[0.9375rem] text-brand transition-colors hover:text-brand-strong"
          >
            Todas as categorias
          </Link>
        </div>

        {result.books.length > 0 ? (
          <>
            <BookGrid books={result.books} priorityCount={10} className="mt-6" />

            <div className="mt-14">
              <Pagination
                page={result.page}
                pageCount={result.pageCount}
                hrefFor={hrefFor}
                label={`Páginas de ${category.name}`}
              />
            </div>
          </>
        ) : (
          <EmptyState
            icon="book"
            title="Ainda não há livros nesta categoria"
            description="Enquanto isso, explore o catálogo completo da biblioteca."
            className="mt-8"
          >
            <ButtonLink href="/livros">Ver o catálogo</ButtonLink>
          </EmptyState>
        )}
      </div>
    </>
  );
}
