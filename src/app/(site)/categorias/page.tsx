import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/site/breadcrumbs';
import { CategoryGrid } from '@/components/site/category-grid';
import { ButtonLink } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { getCategories } from '@/modules/categories/queries';

export const metadata: Metadata = {
  title: 'Categorias',
  description: 'Explore o acervo da biblioteca por categoria.',
  alternates: { canonical: '/categorias' },
};

/** Todas as categorias do acervo. */
export default async function CategoriesPage() {
  const categories = await getCategories();

  return (
    <div className="pagina pt-8 pb-4 sm:pt-12">
      <Breadcrumbs items={[{ label: 'Início', href: '/' }, { label: 'Categorias' }]} />

      <div className="mt-8 flex items-end gap-[clamp(1rem,1.5vw,1.75rem)]">
        <h1 className="text-[clamp(2.5rem,5vw,4.25rem)] leading-none font-medium">Categorias</h1>
        <span aria-hidden="true" className="fio mb-2 flex-1 sm:mb-3" />
      </div>

      <div className="mt-10">
        {categories.length > 0 ? (
          <CategoryGrid categories={categories} />
        ) : (
          <EmptyState
            icon="tag"
            title="As categorias estão sendo preparadas"
            description="Em breve o acervo ganha suas seções. Enquanto isso, veja todos os livros no catálogo."
          >
            <ButtonLink href="/livros" variant="outline">
              Ver o catálogo
            </ButtonLink>
          </EmptyState>
        )}
      </div>
    </div>
  );
}
