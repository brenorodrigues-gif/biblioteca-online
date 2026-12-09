import type { Metadata } from 'next';
import Link from 'next/link';
import { InstitutionalArticle } from '@/components/site/institutional-article';
import { PageHero } from '@/components/site/page-hero';
import { Icon } from '@/components/ui/icons';
import { formatNumber } from '@/lib/utils/format';
import { getAuthorsWithBooks } from '@/modules/authors/queries';
import { countPublishedBooks } from '@/modules/books/queries';
import { getCategories } from '@/modules/categories/queries';
import { getPage } from '@/modules/pages/queries';
import { getSiteSettings } from '@/modules/settings/queries';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage('sobre');

  return {
    title: page.title,
    description: page.seoDescription || undefined,
  };
}

const EXPLORE_LINKS = [
  { href: '/livros', label: 'Catálogo completo' },
  { href: '/categorias', label: 'Categorias' },
  { href: '/contato', label: 'Fale com a biblioteca' },
] as const;

/** Sobre a biblioteca: apresentação, números do acervo e caminhos para explorar. */
export default async function AboutPage() {
  const [page, settings, categories, authors, bookCount] = await Promise.all([
    getPage('sobre'),
    getSiteSettings(),
    getCategories(),
    getAuthorsWithBooks(),
    countPublishedBooks(),
  ]);

  const stats = [
    { label: 'Livros no acervo', value: bookCount },
    { label: 'Categorias', value: categories.length },
    { label: 'Autores', value: authors.length },
  ].filter((stat) => stat.value > 0);

  return (
    <>
      <PageHero
        eyebrow="A biblioteca"
        title={page.title}
        subtitle={
          settings.description ||
          settings.tagline ||
          'Uma biblioteca digital para descobrir, ler e sonhar.'
        }
      >
        {stats.length > 0 ? (
          <dl className="flex flex-wrap items-center gap-x-12 gap-y-5">
            {stats.map((stat) => (
              <div key={stat.label}>
                <dt className="text-[0.6875rem] font-medium tracking-[0.24em] text-muted uppercase">
                  {stat.label}
                </dt>
                <dd className="mt-1.5 text-[2rem] leading-none font-semibold text-brand">
                  {formatNumber(stat.value)}
                </dd>
              </div>
            ))}
          </dl>
        ) : null}
      </PageHero>

      <div className="pagina pb-[clamp(3rem,5vw,5rem)]">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16">
          <div className="rounded-[4px] border border-line bg-surface/30 px-6 py-8 sm:px-10 sm:py-12">
            <InstitutionalArticle page={page} />
          </div>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-[4px] border border-line bg-surface/40 p-6">
              <h2 className="text-[1.375rem] font-medium">Explore a biblioteca</h2>

              <ul className="mt-4">
                {EXPLORE_LINKS.map((link) => (
                  <li key={link.href} className="border-b border-line/70 last:border-b-0">
                    <Link
                      href={link.href}
                      className="group flex items-center justify-between gap-3 py-3 text-[1.0625rem] transition-colors hover:text-brand"
                    >
                      {link.label}
                      <Icon
                        name="chevron-right"
                        size={16}
                        className="text-muted transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-brand"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
