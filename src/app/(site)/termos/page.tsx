import type { Metadata } from 'next';
import { InstitutionalPageView } from '@/components/site/institutional-page-view';
import { getPage } from '@/modules/pages/queries';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage('termos');

  return {
    title: page.title,
    description: page.seoDescription || undefined,
  };
}

/** Termos de uso, editados no painel. */
export default async function TermsPage() {
  const page = await getPage('termos');

  return <InstitutionalPageView page={page} />;
}
