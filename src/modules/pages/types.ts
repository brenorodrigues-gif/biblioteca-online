import { INSTITUTIONAL_PAGES, type InstitutionalPageSlug } from '@/lib/constants';
import { emptyRichText, sanitizeRichText, type RichTextDoc } from '@/lib/rich-text';
import type { PageRow } from '@/types/database';

/**
 * Páginas institucionais (Sobre, Contato, Privacidade e Termos):
 * formato dos dados e conversão da linha do banco para esse formato.
 */

export type InstitutionalPage = {
  slug: InstitutionalPageSlug;
  /** Endereço da página no site. Exemplo: /sobre */
  path: string;
  title: string;
  content: RichTextDoc;
  seoDescription: string;
  updatedAt: string | null;
};

export function isInstitutionalPageSlug(value: unknown): value is InstitutionalPageSlug {
  return INSTITUTIONAL_PAGES.some((page) => page.slug === value);
}

/** Converte a linha do banco no formato usado pelo site. Sem linha, usa o título padrão. */
export function mapPageRow(
  slug: InstitutionalPageSlug,
  row: PageRow | null | undefined,
): InstitutionalPage {
  const info = INSTITUTIONAL_PAGES.find((page) => page.slug === slug) ?? INSTITUTIONAL_PAGES[0];

  return {
    slug,
    path: info.path,
    title: (row?.title ?? '').trim() || info.label,
    content: row ? sanitizeRichText(row.content) : emptyRichText(),
    seoDescription: (row?.seo_description ?? '').trim(),
    updatedAt: row?.updated_at ?? null,
  };
}
