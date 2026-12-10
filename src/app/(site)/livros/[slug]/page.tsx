import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BookDetails } from '@/components/site/book-details';
import { BookGallery, type GalleryImage } from '@/components/site/book-gallery';
import { BookPurchaseSlot } from '@/components/site/book-purchase-slot';
import { Breadcrumbs } from '@/components/site/breadcrumbs';
import { CoverImage } from '@/components/site/cover-image';
import { RelatedBooks } from '@/components/site/related-books';
import { RichTextView } from '@/components/site/rich-text-view';
import { ViewTracker } from '@/components/site/view-tracker';
import { Badge } from '@/components/ui/badge';
import { ButtonLink } from '@/components/ui/button';
import { Icon } from '@/components/ui/icons';
import { BOOK_IMAGE_KIND_LABELS } from '@/lib/constants';
import { getSiteUrl } from '@/lib/env';
import { isRichTextEmpty } from '@/lib/rich-text';
import { buildBookJsonLd, JsonLd } from '@/lib/seo/json-ld';
import { isSupabaseServiceConfigured } from '@/lib/supabase/service';
import { joinNames } from '@/lib/utils/format';
import { getPublicBookPdf } from '@/modules/books/digital-queries';
import { getBookBySlug } from '@/modules/books/queries';
import { bookPath, imageAltText } from '@/modules/books/types';

type BookPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: BookPageProps): Promise<Metadata> {
  const { slug } = await params;
  const book = await getBookBySlug(slug);
  if (!book) return { title: 'Livro não encontrado' };

  const title = book.seoTitle || book.title;
  const description = book.seoDescription || book.synopsis || undefined;

  return {
    title,
    description,
    alternates: { canonical: bookPath(book.slug) },
    openGraph: {
      type: 'book',
      title,
      description,
      images: book.cover ? [{ url: book.cover.url, alt: book.title }] : undefined,
    },
  };
}

/** Página pública de um livro: imagens, dados, descrição, leitura online e livros relacionados. */
export default async function PublicBookPage({ params }: BookPageProps) {
  const { slug } = await params;
  const book = await getBookBySlug(slug);
  if (!book) notFound();

  const digitalFile = await getPublicBookPdf(book.id);
  const readerConfigured = isSupabaseServiceConfigured();
  const canReadOnline = Boolean(digitalFile && readerConfigured);
  const authorNames = joinNames(book.authors.map((author) => author.name));

  const galleryImages: GalleryImage[] = book.images.map((image) => ({
    id: image.id,
    url: image.url,
    alt: imageAltText(image, book.title),
    label: BOOK_IMAGE_KIND_LABELS[image.kind],
    width: image.width,
    height: image.height,
  }));

  const crumbs = [
    { label: 'Início', href: '/' },
    { label: 'Catálogo', href: '/livros' },
    ...(book.category
      ? [{ label: book.category.name, href: `/categorias/${book.category.slug}` }]
      : []),
    { label: book.title },
  ];

  return (
    <div className="pagina pt-8 pb-4 sm:pt-12">
      <Breadcrumbs items={crumbs} />

      <section className="mt-8 grid gap-10 md:grid-cols-[minmax(14rem,0.75fr)_minmax(0,1.5fr)] md:items-start lg:gap-16">
        <div className="mx-auto w-full max-w-[22rem] md:max-w-none">
          {galleryImages.length > 0 ? (
            <BookGallery images={galleryImages} />
          ) : (
            <CoverImage book={book} sizes="(min-width: 768px) 32vw, 78vw" className="mx-auto w-full" />
          )}
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            {book.category ? <Badge tone="accent">{book.category.name}</Badge> : null}
            {book.isNewRelease ? <Badge tone="neutral">Lançamento</Badge> : null}
            {canReadOnline ? <Badge tone="success">Leitura digital disponível</Badge> : null}
          </div>

          <p className="sobrescrito mt-5">Conheça a obra</p>
          <h1 className="mt-2 text-[clamp(2.5rem,4.6vw,4.25rem)] leading-[0.98] font-medium">
            {book.title}
          </h1>
          {book.subtitle ? <p className="mt-3 text-[1.5rem] text-muted">{book.subtitle}</p> : null}
          {authorNames ? <p className="mt-4 text-[1.375rem] text-brand">{authorNames}</p> : null}

          {book.synopsis ? (
            <p className="mt-7 max-w-3xl text-[1.3125rem] leading-relaxed text-ink/90">
              {book.synopsis}
            </p>
          ) : null}

          {canReadOnline ? (
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <ButtonLink href={`/ler/${book.slug}`} size="lg">
                <Icon name="book" size={18} /> Ler livro online
              </ButtonLink>
              <span className="text-[1.0625rem] text-muted">Leitura no próprio site</span>
            </div>
          ) : (
            <p className="mt-8 inline-flex items-center gap-2 text-[1.0625rem] text-muted">
              <Icon name="info" size={16} />{' '}
              {digitalFile
                ? 'A leitura digital está sendo preparada.'
                : 'A leitura digital ainda não está disponível para esta obra.'}
            </p>
          )}

          <BookPurchaseSlot />

          <BookDetails book={book} />
        </div>
      </section>

      {!isRichTextEmpty(book.description) ? (
        <section className="mt-16 border-t border-line pt-10">
          <h2 className="text-[clamp(1.75rem,2.5vw,2.5rem)] leading-none font-medium">Sobre o livro</h2>
          <RichTextView doc={book.description} className="mt-6 max-w-4xl" />
        </section>
      ) : null}

      <RelatedBooks book={book} />

      <ViewTracker slug={book.slug} />
      <JsonLd data={buildBookJsonLd(book, getSiteUrl())} />
    </div>
  );
}
