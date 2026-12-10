import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Icon } from '@/components/ui/icons';
import { BookForm } from '@/components/admin/book-form';
import { listAuthorOptions } from '@/modules/authors/queries';
import { listCategoryOptions } from '@/modules/categories/queries';
import { getBookForAdmin } from '@/modules/books/admin-queries';
import { getBookPdfForAdmin } from '@/modules/books/digital-queries';
import { isSupabaseServiceConfigured } from '@/lib/supabase/service';

export const metadata = {
  title: 'Editar livro | Administração',
  robots: { index: false, follow: false },
};

type EditBookPageProps = {
  params: Promise<{ id: string }>;
};

/** Carrega os dados do livro e as opções editoriais para edição. */
export default async function EditBookPage({ params }: EditBookPageProps) {
  const { id } = await params;
  const [book, authors, categories, digitalFile] = await Promise.all([
    getBookForAdmin(id),
    listAuthorOptions(),
    listCategoryOptions(),
    getBookPdfForAdmin(id),
  ]);

  if (!book) notFound();

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <Link href="/admin/livros" className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-brand">
        <Icon name="chevron-left" size={16} /> Voltar para livros
      </Link>
      <header>
        <p className="text-xs font-semibold tracking-[0.2em] text-brand uppercase">Acervo</p>
        <h1 className="mt-1 max-w-4xl truncate font-serif text-3xl font-semibold text-ink sm:text-4xl">Editar livro</h1>
        <p className="mt-2 text-sm text-muted">Atualize as informações, as imagens e a publicação de “{book.title}”.</p>
      </header>
      <BookForm bookId={book.id} book={book} authors={authors} categories={categories} digitalFile={digitalFile} readerConfigured={isSupabaseServiceConfigured()} />
    </div>
  );
}
