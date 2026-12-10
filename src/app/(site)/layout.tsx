import type { ReactNode } from 'react';
import { SiteFooter } from '@/components/site/site-footer';
import { SiteHeader } from '@/components/site/site-header';
import { getSiteSettings } from '@/modules/settings/queries';

/**
 * Moldura da área pública: cabeçalho em cima, página no meio, rodapé embaixo.
 * Vale para todas as páginas que os visitantes veem.
 */
export default async function SiteLayout({ children }: { children: ReactNode }) {
  const settings = await getSiteSettings();

  return (
    <div className="relative flex min-h-dvh flex-col">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-brand focus:px-5 focus:py-2 focus:text-brand-fg"
      >
        Pular para o conteúdo
      </a>

      <SiteHeader settings={settings} />

      <main id="conteudo" className="flex-1">
        {children}
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
