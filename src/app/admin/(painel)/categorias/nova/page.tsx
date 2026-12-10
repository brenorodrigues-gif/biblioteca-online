import Link from 'next/link';
import { CategoryForm } from '@/components/admin/category-form';
import { Icon } from '@/components/ui/icons';

export const metadata = {
  title: 'Nova categoria | Administração',
  robots: { index: false, follow: false },
};

/** Formulário para criar uma categoria. */
export default function NewCategoryPage() {
  return (
    <div className="mx-auto w-full max-w-4xl space-y-6">
      <Link
        href="/admin/categorias"
        className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-brand"
      >
        <Icon name="chevron-left" size={16} /> Voltar para categorias
      </Link>

      <header>
        <p className="text-xs font-semibold tracking-[0.2em] text-brand uppercase">Conteúdo</p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-ink sm:text-4xl">Nova categoria</h1>
        <p className="mt-2 text-sm text-muted">
          A nova categoria entra no fim da lista. Depois você pode mudar a posição com as setas.
        </p>
      </header>

      <CategoryForm category={null} />
    </div>
  );
}
