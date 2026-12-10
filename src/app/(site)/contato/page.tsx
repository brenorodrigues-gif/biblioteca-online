import type { Metadata } from 'next';
import { ContactInfo } from '@/components/site/contact-info';
import { InstitutionalPageView } from '@/components/site/institutional-page';
import { getPage } from '@/modules/pages/queries';
import { getSiteSettings } from '@/modules/settings/queries';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage('contato');
  return {
    title: page.title,
    description: page.seoDescription || undefined,
    alternates: { canonical: page.path },
  };
}

/** Página de contato: o texto da página mais os canais cadastrados nas configurações. */
export default async function ContactPage() {
  const [page, settings] = await Promise.all([getPage('contato'), getSiteSettings()]);

  return (
    <InstitutionalPageView page={page}>
      <ContactInfo settings={settings} />
    </InstitutionalPageView>
  );
}
