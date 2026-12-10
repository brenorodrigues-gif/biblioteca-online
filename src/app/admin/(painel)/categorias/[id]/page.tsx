import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CategoryForm } from '@/components/admin/category-form';
import { DeleteEntityButton } from '@/components/admin/delete-button';
import { Icon } from '@/components/ui/icons';
import { getCategoryForAdmin } from '@/modules/categories/queries';

export const metadata = {
  title: 'Editar categoria | Administração',
  robots: { index: false, follow: false },
};

type EditCategoryPageProps = {
  params: Promise<{ id: string }>;
};

/** Carrega uma categoria para edição. */
export default async function EditCategoryPage({ params }: EditCategoryPageProps) {
  const { id } = await params;
  const category = await getCategoryForAdmin(id);

  if (!category) notFound();

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6">
      <Link
        href="/admin/categorias"
        className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-brand"
      >
        <Icon name="chevron-left" size={16} /> Voltar para categorias
      </Link>

      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-[0.2em] text-brand uppercase">Conteúdo</p>
          <h1 className="mt-1 truncate font-serif text-3xl font-semibold text-ink sm:text-4xl">
            Editar categoria
          </h1>
          <p className="mt-2 text-sm text-muted">Atualize as informações de “{category.name}”.</p>
        </div>
        <DeleteEntityButton
          kind="category"
          id={category.id}
          name={category.name}
          bookCount={category.bookCount}
          redirectTo="/admin/categorias"
        />
      </header>

      <CategoryForm category={category} />
    </div>
  );
}
