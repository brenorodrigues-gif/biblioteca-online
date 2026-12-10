import { AboutSection } from '@/components/site/about-section';
import { BookShelf } from '@/components/site/book-shelf';
import { CategoryGrid } from '@/components/site/category-grid';
import { HeroBanner } from '@/components/site/hero-banner';
import { Reveal } from '@/components/site/reveal';
import { SectionHeading } from '@/components/site/section-heading';
import { SECTION_LIMITS } from '@/lib/constants';
import {
  getFeaturedBooks,
  getLatestBooks,
  getNewReleases,
  getPopularBooks,
} from '@/modules/books/queries';
import { getCategories } from '@/modules/categories/queries';
import { getSiteSettings } from '@/modules/settings/queries';

/**
 * Página inicial.
 * Ordem das seções: banner, Destaques, Lançamentos, Mais populares
 * (se ligada no painel), Categorias e apresentação da biblioteca.
 * Seção sem conteúdo não aparece.
 *
 * Cada vitrine mostra 5 livros por vez em telas grandes. Com mais livros,
 * ela vira um carrossel.
 */
export default async function HomePage() {
  const settings = await getSiteSettings();

  const [featured, releases, popular, categories] = await Promise.all([
    getFeaturedBooks(SECTION_LIMITS.featured),
    getNewReleases(SECTION_LIMITS.releases),
    settings.showPopularSection ? getPopularBooks(SECTION_LIMITS.popular) : Promise.resolve([]),
    getCategories(),
  ]);

  // Sem nenhum livro marcado como destaque, mostra os publicados mais recentes.
  const highlights =
    featured.length > 0 ? featured : await getLatestBooks(SECTION_LIMITS.featured);
  const hasBooks = highlights.length > 0 || releases.length > 0;

  return (
    <>
      <HeroBanner settings={settings} />

      <div className="pagina space-y-[clamp(3.5rem,5vw,5.5rem)] pt-[clamp(1rem,1.3vw,1.5rem)]">
        {hasBooks ? (
          <>
            <BookShelf id="destaques" title="Destaques" books={highlights} href="/livros" priority />
            <BookShelf
              id="lancamentos"
              title="Lançamentos"
              books={releases}
              href="/livros?ordem=recentes"
            />
            <BookShelf id="populares" title="Mais populares" books={popular} href="/livros" />
          </>
        ) : (
          <section aria-labelledby="destaques">
            <SectionHeading
              id="destaques"
              title="Destaques"
              className="lg:pr-[0.9vw] lg:pl-[1.8vw]"
            />
            <p className="mt-7 max-w-2xl text-[1.3125rem] leading-relaxed text-muted lg:pl-[4.1vw]">
              Os primeiros livros estão a caminho. Em breve esta estante ganha suas capas.
            </p>
          </section>
        )}

        {categories.length > 0 ? (
          <Reveal mode="children">
            <section aria-labelledby="categorias">
              <SectionHeading
                id="categorias"
                title="Categorias"
                href="/categorias"
                linkLabel="Ver todas"
                className="revelar-item lg:pr-[0.9vw] lg:pl-[1.8vw]"
              />
              <CategoryGrid
                categories={categories.slice(0, SECTION_LIMITS.categories)}
                className="revelar-item mt-7 lg:px-[4.1vw]"
              />
            </section>
          </Reveal>
        ) : null}

        <Reveal>
          <div className="lg:pr-[0.9vw] lg:pl-[1.8vw]">
            <AboutSection settings={settings} />
          </div>
        </Reveal>
      </div>
    </>
  );
}
