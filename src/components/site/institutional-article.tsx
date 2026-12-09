import { isRichTextEmpty } from '@/lib/rich-text';
import { formatDate } from '@/lib/utils/format';
import type { InstitutionalPage } from '@/modules/pages/types';
import { RichTextView } from './rich-text-view';

type InstitutionalArticleProps = {
  page: InstitutionalPage;
  className?: string;
};

/**
 * Texto de uma página institucional (Sobre, Contato, Privacidade, Termos).
 * O conteúdo vem do painel; sem texto, aparece um aviso discreto.
 */
export function InstitutionalArticle({ page, className }: InstitutionalArticleProps) {
  const empty = isRichTextEmpty(page.content);

  return (
    <article className={className}>
      {empty ? (
        <p className="text-[1.1875rem] leading-relaxed text-muted">
          Este texto ainda está sendo preparado. Volte em breve.
        </p>
      ) : (
        <RichTextView doc={page.content} className="text-ink/90" />
      )}

      {page.updatedAt ? (
        <p className="mt-10 text-[0.875rem] text-muted">Atualizado em {formatDate(page.updatedAt)}.</p>
      ) : null}
    </article>
  );
}
