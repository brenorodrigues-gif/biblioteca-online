import Link from 'next/link';
import { AuthorForm } from '@/components/admin/author-form';
import { Icon } from '@/components/ui/icons';

export const metadata = {
  title: 'Cadastrar autor | Administração',
  robots: { index: false, follow: false },
};

/** Formulário para cadastrar um autor. */
export default function NewAuthorPage() {
  return (
    <div className="mx-auto w-full max-w-4xl space-y-6">
      <Link
        href="/admin/autores"
        className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-brand"
      >
        <Icon name="chevron-left" size={16} /> Voltar para autores
      </Link>

      <header>
        <p className="text-xs font-semibold tracking-[0.2em] text-brand uppercase">Conteúdo</p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-ink sm:text-4xl">Cadastrar autor</h1>
        <p className="mt-2 text-sm text-muted">
          Depois de cadastrado, o autor pode ser escolhido no formulário de qualquer livro.
        </p>
      </header>

      <AuthorForm author={null} />
    </div>
  );
}
