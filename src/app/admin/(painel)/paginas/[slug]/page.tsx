import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PageForm } from '@/components/admin/page-form';
import { Icon } from '@/components/ui/icons';
import { getPageForAdmin } from '@/modules/pages/queries';
import { isInstitutionalPageSlug } from '@/modules/pages/types';

export const metadata = {
  title: 'Editar página | Administração',
  robots: { index: false, follow: false },
};

type EditInstitutionalPageProps = {
  params: Promise<{ slug: string }>;
};

/** Carrega uma página institucional para edição. */
export default async function EditInstitutionalPage({ params }: EditInstitutionalPageProps) {
  const { slug } = await params;
  if (!isInstitutionalPageSlug(slug)) notFound();

  const page = await getPageForAdmin(slug);

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6">
      <Link
        href="/admin/paginas"
        className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-brand"
      >
        <Icon name="chevron-left" size={16} /> Voltar para páginas
      </Link>

      <header>
        <p className="text-xs font-semibold tracking-[0.2em] text-brand uppercase">Site</p>
        <h1 className="mt-1 truncate font-serif text-3xl font-semibold text-ink sm:text-4xl">
          Editar página
        </h1>
        <p className="mt-2 text-sm text-muted">
          Atualize o texto de “{page.title}”. Endereço no site: {page.path}
        </p>
      </header>

      <PageForm page={page} />
    </div>
  );
}
