import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AuthorForm } from '@/components/admin/author-form';
import { DeleteEntityButton } from '@/components/admin/delete-button';
import { Icon } from '@/components/ui/icons';
import { getAuthorForAdmin } from '@/modules/authors/queries';

export const metadata = {
  title: 'Editar autor | Administração',
  robots: { index: false, follow: false },
};

type EditAuthorPageProps = {
  params: Promise<{ id: string }>;
};

/** Carrega um autor para edição. */
export default async function EditAuthorPage({ params }: EditAuthorPageProps) {
  const { id } = await params;
  const author = await getAuthorForAdmin(id);

  if (!author) notFound();

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6">
      <Link
        href="/admin/autores"
        className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-brand"
      >
        <Icon name="chevron-left" size={16} /> Voltar para autores
      </Link>

      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-[0.2em] text-brand uppercase">Conteúdo</p>
          <h1 className="mt-1 truncate font-serif text-3xl font-semibold text-ink sm:text-4xl">
            Editar autor
          </h1>
          <p className="mt-2 text-sm text-muted">Atualize as informações de “{author.name}”.</p>
        </div>
        <DeleteEntityButton
          kind="author"
          id={author.id}
          name={author.name}
          bookCount={author.bookCount}
          redirectTo="/admin/autores"
        />
      </header>

      <AuthorForm author={author} />
    </div>
  );
}
