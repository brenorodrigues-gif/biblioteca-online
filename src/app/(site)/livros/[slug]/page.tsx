import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { ButtonLink } from '@/components/ui/button';
import { Icon } from '@/components/ui/icons';
import { CoverImage } from '@/components/site/cover-image';
import { RichTextView } from '@/components/site/rich-text-view';
import { isRichTextEmpty } from '@/lib/rich-text';
import { getBookBySlug } from '@/modules/books/queries';
import { getPublicBookPdf } from '@/modules/books/digital-queries';
import { joinNames } from '@/lib/utils/format';
import { isSupabaseServiceConfigured } from '@/lib/supabase/service';

type BookPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: BookPageProps): Promise<Metadata> {
  const { slug } = await params;
  const book = await getBookBySlug(slug);
  if (!book) return { title: 'Livro não encontrado' };

  return {
    title: book.seoTitle || book.title,
    description: book.seoDescription || book.synopsis || undefined,
    openGraph: {
      title: book.seoTitle || book.title,
      description: book.seoDescription || book.synopsis || undefined,
      images: book.cover ? [{ url: book.cover.url, alt: book.title }] : undefined,
    },
  };
}

/** Página pública de apresentação de um livro, com acesso ao leitor quando existe PDF. */
export default async function PublicBookPage({ params }: BookPageProps) {
  const { slug } = await params;
  const book = await getBookBySlug(slug);
  if (!book) notFound();

  const digitalFile = await getPublicBookPdf(book.id);
  const readerConfigured = isSupabaseServiceConfigured();
  const canReadOnline = Boolean(digitalFile && readerConfigured);
  const authorNames = joinNames(book.authors.map((author) => author.name));
  const additionalImages = book.images.filter((image) => image.kind !== 'front_cover');

  return (
    <div className="pagina space-y-12 py-8 sm:py-12">
      <Link href="/" className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-brand">
        <Icon name="chevron-left" size={16} /> Voltar para a biblioteca
      </Link>

      <section className="grid gap-8 md:grid-cols-[minmax(14rem,0.75fr)_minmax(0,1.5fr)] md:items-start lg:gap-14">
        <div className="mx-auto w-full max-w-[20rem] md:max-w-none">
          <CoverImage book={book} sizes="(min-width: 768px) 32vw, 78vw" className="mx-auto w-full" />
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            {book.category ? <Badge tone="accent">{book.category.name}</Badge> : null}
            {canReadOnline ? <Badge tone="success">Leitura digital disponível</Badge> : null}
          </div>

          <p className="sobrescrito mt-5">Conheça a obra</p>
          <h1 className="mt-2 font-serif text-4xl leading-tight font-semibold text-ink sm:text-5xl">
            {book.title}
          </h1>
          {book.subtitle ? <p className="mt-2 text-xl text-muted">{book.subtitle}</p> : null}
          {authorNames ? <p className="mt-4 text-lg text-brand">{authorNames}</p> : null}

          {book.synopsis ? (
            <p className="mt-7 max-w-3xl text-lg leading-relaxed text-ink/90">{book.synopsis}</p>
          ) : null}

          {canReadOnline ? (
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <ButtonLink href={`/ler/${book.slug}`} size="lg">
                <Icon name="book" size={18} /> Ler livro online
              </ButtonLink>
              <span className="text-sm text-muted">Leitura no próprio site</span>
            </div>
          ) : (
            <p className="mt-8 inline-flex items-center gap-2 text-sm text-muted">
              <Icon name="info" size={16} />{' '}
              {digitalFile
                ? 'A leitura digital está sendo preparada.'
                : 'A leitura digital ainda não está disponível para esta obra.'}
            </p>
          )}

          <dl className="mt-9 grid grid-cols-2 gap-x-5 gap-y-4 border-t border-line pt-6 text-sm sm:grid-cols-3">
            {book.publisher ? <div><dt className="text-muted">Editora</dt><dd className="mt-1 text-ink">{book.publisher}</dd></div> : null}
            {book.publicationYear ? <div><dt className="text-muted">Ano</dt><dd className="mt-1 text-ink">{book.publicationYear}</dd></div> : null}
            {book.pageCount ? <div><dt className="text-muted">Páginas</dt><dd className="mt-1 text-ink">{book.pageCount}</dd></div> : null}
            {book.language ? <div><dt className="text-muted">Idioma</dt><dd className="mt-1 text-ink">{book.language}</dd></div> : null}
            {book.isbn ? <div><dt className="text-muted">ISBN</dt><dd className="mt-1 text-ink">{book.isbn}</dd></div> : null}
            {book.edition ? <div><dt className="text-muted">Edição</dt><dd className="mt-1 text-ink">{book.edition}</dd></div> : null}
          </dl>
        </div>
      </section>

      {!isRichTextEmpty(book.description) ? (
        <section className="border-t border-line pt-9">
          <h2 className="font-serif text-3xl font-semibold text-ink">Sobre o livro</h2>
          <RichTextView doc={book.description} className="mt-5 max-w-4xl" />
        </section>
      ) : null}

      {additionalImages.length > 0 ? (
        <section className="border-t border-line pt-9">
          <h2 className="font-serif text-3xl font-semibold text-ink">Detalhes da edição</h2>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {additionalImages.map((image) => (
              <figure key={image.id} className="space-y-2">
                <div className="relative aspect-[4/3] overflow-hidden rounded border border-line bg-surface">
                  <Image src={image.url} alt={image.altText || `Imagem de ${book.title}`} fill sizes="(min-width: 1024px) 22vw, 45vw" className="object-contain" />
                </div>
                <figcaption className="text-sm text-muted">{image.altText || 'Imagem adicional'}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
