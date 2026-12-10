import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Icon } from '@/components/ui/icons';
import { createBookPdfSignedUrl, getPublicBookPdf } from '@/modules/books/digital-queries';
import { getBookBySlug } from '@/modules/books/queries';
import { isSupabaseServiceConfigured } from '@/lib/supabase/service';

type ReaderPageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const metadata = {
  title: 'Leitor digital',
  robots: { index: false, follow: false },
};

/** Abre o PDF dentro do site usando uma URL assinada e temporaria do Supabase. */
export default async function BookReaderPage({ params }: ReaderPageProps) {
  const { slug } = await params;
  const book = await getBookBySlug(slug);
  if (!book) notFound();

  if (!isSupabaseServiceConfigured()) notFound();

  const document = await getPublicBookPdf(book.id);
  if (!document) notFound();

  const signedUrl = await createBookPdfSignedUrl(book.id, document.storagePath);
  if (!signedUrl) notFound();

  return (
    <main className="flex min-h-dvh flex-col">
      <header className="flex min-h-16 flex-wrap items-center justify-between gap-3 border-b border-line bg-surface px-4 py-3 sm:px-6">
        <div className="min-w-0">
          <Link href={`/livros/${book.slug}`} className="inline-flex items-center gap-2 text-xs text-muted transition-colors hover:text-brand">
            <Icon name="chevron-left" size={14} /> Voltar para os detalhes
          </Link>
          <h1 className="mt-1 truncate font-serif text-lg font-semibold text-ink sm:text-xl">{book.title}</h1>
        </div>
      </header>

      <div className="flex-1 bg-[#24232a] p-0 sm:p-3">
        <iframe
          title={`Leitor do livro ${book.title}`}
          src={signedUrl}
          className="h-[calc(100dvh-5rem)] min-h-[32rem] w-full border-0 bg-white sm:rounded-sm"
        />
      </div>
    </main>
  );
}
