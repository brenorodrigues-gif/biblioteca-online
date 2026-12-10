import { randomUUID } from 'node:crypto';
import Link from 'next/link';
import { Icon } from '@/components/ui/icons';
import { BookForm } from '@/components/admin/book-form';
import { listAuthorOptions } from '@/modules/authors/queries';
import { listCategoryOptions } from '@/modules/categories/queries';
import { isSupabaseServiceConfigured } from '@/lib/supabase/service';

export const metadata = {
  title: 'Cadastrar livro | Administração',
  robots: { index: false, follow: false },
};

/** Formulário para cadastrar um livro novo. */
export default async function NewBookPage() {
  const [authors, categories] = await Promise.all([listAuthorOptions(), listCategoryOptions()]);
  const bookId = randomUUID();

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <Link href="/admin/livros" className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-brand">
        <Icon name="chevron-left" size={16} /> Voltar para livros
      </Link>
      <header>
        <p className="text-xs font-semibold tracking-[0.2em] text-brand uppercase">Acervo</p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-ink sm:text-4xl">Cadastrar livro</h1>
        <p className="mt-2 text-sm text-muted">Preencha os dados editoriais, selecione autores e adicione as imagens do exemplar.</p>
      </header>
      <BookForm bookId={bookId} book={null} authors={authors} categories={categories} digitalFile={null} readerConfigured={isSupabaseServiceConfigured()} />
    </div>
  );
}
