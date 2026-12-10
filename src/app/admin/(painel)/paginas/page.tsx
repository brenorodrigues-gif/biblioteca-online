import Link from 'next/link';
import { ButtonLink } from '@/components/ui/button';
import { Icon } from '@/components/ui/icons';
import type { InstitutionalPageSlug } from '@/lib/constants';
import { formatDateTime } from '@/lib/utils/format';
import { listPagesForAdmin } from '@/modules/pages/queries';

export const metadata = {
  title: 'Páginas | Administração',
  robots: { index: false, follow: false },
};

const DESCRIPTIONS: Record<InstitutionalPageSlug, string> = {
  sobre: 'Apresentação da biblioteca: história, proposta e quem cuida do acervo.',
  contato: 'Texto da página de contato. E-mail, telefone e redes sociais ficam em Configurações.',
  privacidade: 'Como o site trata os dados de quem visita. Revise antes de divulgar.',
  termos: 'Condições de uso do site. Revise antes de divulgar.',
};

/** Lista das páginas institucionais, que têm o texto editado aqui. */
export default async function AdminPagesPage() {
  const pages = await listPagesForAdmin();

  return (
    <div className="mx-auto w-full max-w-4xl space-y-7">
      <header>
        <p className="text-xs font-semibold tracking-[0.2em] text-brand uppercase">Site</p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-ink sm:text-4xl">Páginas</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Edite o texto das páginas institucionais. A lista é fixa: o que muda é o conteúdo de
          cada uma.
        </p>
      </header>

      <section className="overflow-hidden rounded-lg border border-line bg-surface" aria-label="Páginas institucionais">
        <ul className="divide-y divide-line">
          {pages.map((page) => (
            <li key={page.slug} className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-4 sm:px-5">
              <span className="grid size-12 shrink-0 place-items-center rounded-md border border-hairline bg-brand-soft text-brand">
                <Icon name="file" size={22} />
              </span>

              <div className="min-w-0 flex-1 basis-60">
                <Link
                  href={`/admin/paginas/${page.slug}`}
                  className="block truncate font-medium text-ink transition-colors hover:text-brand"
                >
                  {page.title}
                </Link>
                <p className="mt-0.5 text-xs text-muted">{page.path}</p>
                <p className="mt-1 text-xs text-muted">{DESCRIPTIONS[page.slug]}</p>
                {page.updatedAt ? (
                  <p className="mt-1 text-xs text-muted">Atualizada em {formatDateTime(page.updatedAt)}</p>
                ) : null}
              </div>

              <div className="flex items-center gap-2">
                <Link
                  href={`/admin/paginas/${page.slug}`}
                  className="inline-flex h-9 items-center gap-2 rounded-full border border-line-strong px-3 text-sm text-ink transition-colors hover:border-brand hover:text-brand"
                >
                  <Icon name="edit" size={15} /> Editar
                </Link>
                <ButtonLink
                  href={page.path}
                  variant="ghost"
                  size="sm"
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Ver a página ${page.title} no site`}
                  title="Ver no site"
                >
                  <Icon name="external" size={15} />
                </ButtonLink>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
