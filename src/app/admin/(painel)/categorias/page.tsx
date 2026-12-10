import Image from 'next/image';
import Link from 'next/link';
import { CategoryOrderButtons } from '@/components/admin/category-order-buttons';
import { DeleteEntityButton } from '@/components/admin/delete-button';
import { Badge } from '@/components/ui/badge';
import { ButtonLink } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Icon } from '@/components/ui/icons';
import { formatNumber, pluralize, truncate } from '@/lib/utils/format';
import { listCategoriesForAdmin } from '@/modules/categories/queries';

export const metadata = {
  title: 'Categorias | Administração',
  robots: { index: false, follow: false },
};

/** Lista de categorias, na mesma ordem em que aparecem no site. */
export default async function AdminCategoriesPage() {
  const categories = await listCategoriesForAdmin();

  return (
    <div className="mx-auto w-full max-w-5xl space-y-7">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-brand uppercase">Conteúdo</p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-ink sm:text-4xl">Categorias</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            Organize o acervo em seções. Use as setas para definir a ordem em que as categorias
            aparecem no site.
          </p>
        </div>
        <ButtonLink href="/admin/categorias/nova">
          <Icon name="plus" size={17} /> Nova categoria
        </ButtonLink>
      </header>

      {categories.length === 0 ? (
        <EmptyState
          icon="tag"
          title="Nenhuma categoria ainda"
          description="Crie a primeira categoria, como Romance, Poesia ou Infantil, para organizar o catálogo."
        >
          <ButtonLink href="/admin/categorias/nova">
            <Icon name="plus" size={16} /> Criar primeira categoria
          </ButtonLink>
        </EmptyState>
      ) : (
        <>
          <p className="text-sm text-muted">
            {formatNumber(categories.length)}{' '}
            {categories.length === 1 ? 'categoria' : 'categorias'}
          </p>

          <section className="overflow-hidden rounded-lg border border-line bg-surface" aria-label="Lista de categorias">
            <ul className="divide-y divide-line">
              {categories.map((category, index) => (
                <li
                  key={category.id}
                  className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-4 sm:px-5"
                >
                  <CategoryOrderButtons
                    id={category.id}
                    name={category.name}
                    isFirst={index === 0}
                    isLast={index === categories.length - 1}
                  />

                  <div className="relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-md border border-line bg-paper text-brand">
                    {category.imageUrl ? (
                      <Image src={category.imageUrl} alt="" fill sizes="56px" className="object-cover" />
                    ) : (
                      <Icon name={category.icon ?? 'tag'} size={24} />
                    )}
                  </div>

                  <div className="min-w-0 flex-1 basis-48">
                    <Link
                      href={`/admin/categorias/${category.id}`}
                      className="block truncate font-medium text-ink transition-colors hover:text-brand"
                    >
                      {category.name}
                    </Link>
                    <p className="mt-0.5 truncate text-xs text-muted">/categorias/{category.slug}</p>
                    {category.description ? (
                      <p className="mt-1 text-xs text-muted">{truncate(category.description, 110)}</p>
                    ) : null}
                  </div>

                  <Badge tone="neutral">{pluralize(category.bookCount, 'livro', 'livros')}</Badge>

                  <div className="flex items-center gap-2">
                    <Link
                      href={`/admin/categorias/${category.id}`}
                      className="inline-flex h-9 items-center gap-2 rounded-full border border-line-strong px-3 text-sm text-ink transition-colors hover:border-brand hover:text-brand"
                    >
                      <Icon name="edit" size={15} /> Editar
                    </Link>
                    <DeleteEntityButton
                      kind="category"
                      id={category.id}
                      name={category.name}
                      bookCount={category.bookCount}
                      compact
                    />
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </div>
  );
}
