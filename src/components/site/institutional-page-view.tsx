import type { InstitutionalPage } from '@/modules/pages/types';
import { InstitutionalArticle } from './institutional-article';
import { PageHero } from './page-hero';

/**
 * Página institucional simples: abertura com o título e o texto do painel.
 * Usada por Privacidade e Termos de uso.
 */
export function InstitutionalPageView({ page }: { page: InstitutionalPage }) {
  return (
    <>
      <PageHero
        eyebrow="Institucional"
        title={page.title}
        subtitle={page.seoDescription || undefined}
      />

      <div className="pagina pb-[clamp(3rem,5vw,5rem)]">
        <div className="max-w-4xl rounded-[4px] border border-line bg-surface/30 px-6 py-8 sm:px-10 sm:py-12">
          <InstitutionalArticle page={page} />
        </div>
      </div>
    </>
  );
}
