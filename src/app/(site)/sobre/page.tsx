import type { Metadata } from 'next';
import { InstitutionalPageView } from '@/components/site/institutional-page';
import { getPage } from '@/modules/pages/queries';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage('sobre');
  return {
    title: page.title,
    description: page.seoDescription || undefined,
    alternates: { canonical: page.path },
  };
}

/** Página "Sobre a biblioteca". O texto é editado no painel. */
export default async function AboutPage() {
  const page = await getPage('sobre');
  return <InstitutionalPageView page={page} />;
}
