import type { ReactNode } from 'react';
import { isRichTextEmpty } from '@/lib/rich-text';
import type { InstitutionalPage } from '@/modules/pages/types';
import { Breadcrumbs } from './breadcrumbs';
import { RichTextView } from './rich-text-view';

type InstitutionalPageViewProps = {
  page: InstitutionalPage;
  /** Conteúdo extra depois do texto. Exemplo: os canais de contato. */
  children?: ReactNode;
};

/**
 * Moldura das páginas institucionais (Sobre, Contato, Privacidade e Termos):
 * trilha de navegação, título e o texto editado no painel.
 */
export function InstitutionalPageView({ page, children }: InstitutionalPageViewProps) {
  return (
    <article className="pagina pt-8 pb-4 sm:pt-12">
      <Breadcrumbs items={[{ label: 'Início', href: '/' }, { label: page.title }]} />

      <header className="mt-8 max-w-3xl">
        <h1 className="text-[clamp(2.5rem,5vw,4.25rem)] leading-[0.95] font-medium">{page.title}</h1>
        <span aria-hidden="true" className="fio mt-6 block w-24" />
      </header>

      <div className="mt-10 max-w-3xl">
        {isRichTextEmpty(page.content) ? (
          <p className="text-[1.3125rem] text-muted">Esta página ainda não tem texto.</p>
        ) : (
          <RichTextView doc={page.content} />
        )}
      </div>

      {children}
    </article>
  );
}
