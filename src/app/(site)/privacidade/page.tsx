import type { Metadata } from 'next';
import { InstitutionalPageView } from '@/components/site/institutional-page-view';
import { getPage } from '@/modules/pages/queries';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage('privacidade');

  return {
    title: page.title,
    description: page.seoDescription || undefined,
  };
}

/** Política de privacidade, editada no painel. */
export default async function PrivacyPage() {
  const page = await getPage('privacidade');

  return <InstitutionalPageView page={page} />;
}
