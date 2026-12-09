import type { Metadata } from 'next';
import { ContactCards } from '@/components/site/contact-cards';
import { InstitutionalArticle } from '@/components/site/institutional-article';
import { PageHero } from '@/components/site/page-hero';
import { SocialLinks } from '@/components/site/social-links';
import { cn } from '@/lib/utils/cn';
import { getPage } from '@/modules/pages/queries';
import { getSiteSettings } from '@/modules/settings/queries';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage('contato');

  return {
    title: page.title,
    description: page.seoDescription || undefined,
  };
}

/** Contato: canais preenchidos no painel, redes sociais e o texto da página. */
export default async function ContactPage() {
  const [page, settings] = await Promise.all([getPage('contato'), getSiteSettings()]);

  const hasSocial =
    Object.keys(settings.socialLinks).length > 0 || Boolean(settings.contact.email);

  return (
    <>
      <PageHero
        eyebrow="Fale com a biblioteca"
        title={page.title}
        subtitle={
          page.seoDescription || 'Dúvidas, sugestões de leitura ou parcerias: escolha o canal que preferir.'
        }
      />

      <div className="pagina pb-[clamp(3rem,5vw,5rem)]">
        <ContactCards settings={settings} />

        <div
          className={cn(
            'grid gap-12',
            hasSocial ? 'mt-12 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16' : 'mt-0',
          )}
        >
          <div className="rounded-[4px] border border-line bg-surface/30 px-6 py-8 sm:px-10 sm:py-12">
            <InstitutionalArticle page={page} />
          </div>

          {hasSocial ? (
            <aside className="lg:sticky lg:top-28 lg:self-start">
              <div className="rounded-[4px] border border-line bg-surface/40 p-6">
                <h2 className="text-[1.375rem] font-medium">Acompanhe</h2>
                <p className="mt-2 text-[1rem] leading-relaxed text-muted">
                  Novidades do acervo também aparecem nas nossas redes.
                </p>
                <SocialLinks settings={settings} className="mt-5 gap-5" />
              </div>
            </aside>
          ) : null}
        </div>
      </div>
    </>
  );
}
