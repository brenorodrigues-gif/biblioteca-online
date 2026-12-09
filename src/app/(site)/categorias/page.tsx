import type { Metadata } from 'next';
import { CategoryGrid } from '@/components/site/category-grid';
import { PageHero } from '@/components/site/page-hero';
import { ButtonLink } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Icon } from '@/components/ui/icons';
import { getCategories } from '@/modules/categories/queries';

export const metadata: Metadata = {
  title: 'Categorias',
  description: 'Explore o acervo da biblioteca por gênero e tema.',
};

/** Todas as categorias do acervo, na ordem definida no painel. */
export default async function CategoriesPage() {
  const categories = await getCategories();

  return (
    <>
      <PageHero
        eyebrow="Explore o acervo"
        title="Categorias"
        subtitle="Um mapa do acervo por gênero e tema. Escolha uma categoria para ver os livros que ela reúne."
      />

      <div className="pagina pb-[clamp(3rem,5vw,5rem)]">
        {categories.length > 0 ? (
          <CategoryGrid categories={categories} />
        ) : (
          <EmptyState
            icon="tag"
            title="Nenhuma categoria cadastrada"
            description="As categorias aparecem aqui assim que forem criadas no painel."
          >
            <ButtonLink href="/livros" variant="secondary">
              Ver o catálogo
            </ButtonLink>
          </EmptyState>
        )}

        <div className="mt-14 flex flex-col items-start justify-between gap-5 rounded-[4px] border border-line bg-surface/40 px-6 py-8 sm:flex-row sm:items-center sm:px-10">
          <div>
            <p className="text-[0.75rem] font-medium tracking-[0.24em] text-brand uppercase">
              Não sabe por onde começar?
            </p>
            <p className="mt-2 max-w-xl text-[1.1875rem] leading-relaxed text-ink/90">
              O catálogo completo reúne todos os títulos, com busca por autor e ordenação à sua
              escolha.
            </p>
          </div>

          <ButtonLink href="/livros" variant="outline" className="seta-desliza shrink-0">
            Abrir o catálogo
            <Icon name="chevron-right" size={17} />
          </ButtonLink>
        </div>
      </div>
    </>
  );
}
