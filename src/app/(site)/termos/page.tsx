import type { Metadata } from 'next';
import { InstitutionalPageView } from '@/components/site/institutional-page';
import { getPage } from '@/modules/pages/queries';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage('termos');
  return {
    title: page.title,
    description: page.seoDescription || undefined,
    alternates: { canonical: page.path },
  };
}

/** Termos de uso. O texto é editado no painel. */
export default async function TermsPage() {
  const page = await getPage('termos');
  return <InstitutionalPageView page={page} />;
}
