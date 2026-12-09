import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BookShelf } from '@/components/site/book-shelf';
import { Breadcrumbs } from '@/components/site/breadcrumbs';
import { RichTextView } from '@/components/site/rich-text-view';
import { SectionHeading } from '@/components/site/section-heading';
import { ButtonLink } from '@/components/ui/button';
import { Icon } from '@/components/ui/icons';
import { isRichTextEmpty } from '@/lib/rich-text';
import { formatNumber } from '@/lib/utils/format';
import { getBookBySlug, getRelatedBooks } from '@/modules/books/queries';
import { imageAltText, type Book } from '@/modules/books/types';

type BookPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: BookPageProps): Promise<Metadata> {
  const { slug } = await params;
  const book = await getBookBySlug(slug);

  if (!book) return { title: 'Livro não encontrado' };

  const description = book.seoDescription || book.synopsis || undefined;

  return {
    title: book.seoTitle || book.title,
    description,
    openGraph: {
      title: book.title,
      description,
      images: book.cover
        ? [{ url: book.cover.url, alt: imageAltText(book.cover, book.title) }]
        : undefined,
    },
  };
}

/** Ficha do livro: só os campos preenchidos no painel. */
function detailRows(book: Book): Array<{ label: string; value: string }> {
  const rows = [
    { label: 'Editora', value: book.publisher },
    { label: 'Ano', value: book.publicationYear ? String(book.publicationYear) : '' },
    { label: 'Páginas', value: book.pageCount ? formatNumber(book.pageCount) : '' },
    { label: 'Idioma', value: book.language },
    { label: 'Formato', value: book.format },
    { label: 'Edição', value: book.edition },
    { label: 'ISBN', value: book.isbn },
    { label: 'Dimensões', value: book.dimensions },
    ...book.extraInfo.map((item) => ({ label: item.label, value: item.value })),
  ];

  return rows.filter((row) => row.value.trim().length > 0);
}

/** Página de um livro: capa, apresentação, ficha técnica e livros relacionados. */
export default async function BookPage({ params }: BookPageProps) {
  const { slug } = await params;
  const book = await getBookBySlug(slug);

  if (!book) notFound();

  const related = await getRelatedBooks(book);
  const details = detailRows(book);

  return (
    <div className="pagina pt-[clamp(2rem,2.6vw,2.75rem)] pb-[clamp(3rem,5vw,5rem)]">
      <Breadcrumbs
        items={[
          { label: 'Início', href: '/' },
          { label: 'Catálogo', href: '/livros' },
          ...(book.category
            ? [{ label: book.category.name, href: `/categorias/${book.category.slug}` }]
            : []),
          { label: book.title },
        ]}
      />

      <article className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,21rem)_minmax(0,1fr)] lg:gap-16">
        {/* Capa */}
        <div className="relative mx-auto w-full max-w-[21rem] lg:sticky lg:top-28 lg:self-start">
          <div
            aria-hidden="true"
            className="absolute -inset-6 -z-10 rounded-full opacity-60 blur-3xl"
            style={{
              background:
                'radial-gradient(closest-side, color-mix(in oklab, var(--accent) 32%, transparent), transparent)',
            }}
          />

          <div className="relative aspect-[2/3] overflow-hidden rounded-[4px] border border-ink/20 bg-surface shadow-[0_30px_60px_-30px_rgb(0_0_0/0.95)]">
            {book.cover ? (
              <Image
                src={book.cover.url}
                alt={imageAltText(book.cover, book.title)}
                fill
                sizes="(min-width: 1024px) 21rem, 78vw"
                priority
                className="object-contain"
              />
            ) : (
              <div
                aria-hidden="true"
                className="flex h-full flex-col items-center justify-end bg-linear-to-b from-accent/45 via-surface to-paper px-6 pb-[12%] text-center"
              >
                <span className="line-clamp-4 text-[1.5rem] leading-[1.15] font-medium tracking-[0.08em] text-ink/90 uppercase">
                  {book.title}
                </span>
                <span className="fio mt-3 w-9" />
              </div>
            )}
          </div>
        </div>

        {/* Apresentação */}
        <div>
          <div className="flex flex-wrap items-center gap-3">
            {book.category ? (
              <Link
                href={`/categorias/${book.category.slug}`}
                className="text-[0.75rem] font-medium tracking-[0.24em] text-brand uppercase transition-colors hover:text-brand-strong"
              >
                {book.category.name}
              </Link>
            ) : null}

            {book.category && book.genre ? (
              <span aria-hidden="true" className="h-3 w-px bg-line-strong" />
            ) : null}

            {book.genre ? (
              <span className="text-[0.75rem] tracking-[0.24em] text-muted uppercase">
                {book.genre}
              </span>
            ) : null}
          </div>

          <h1 className="mt-4 text-[clamp(2.5rem,4.2vw,3.75rem)] leading-[0.98] font-semibold">
            {book.title}
          </h1>

          {book.subtitle ? (
            <p className="mt-3 text-[1.375rem] leading-snug italic text-muted">{book.subtitle}</p>
          ) : null}

          {book.authors.length > 0 ? (
            <p className="mt-4 text-[1.1875rem] text-muted">
              por{' '}
              {book.authors.map((author, index) => (
                <span key={author.id}>
                  {index > 0 ? (index === book.authors.length - 1 ? ' e ' : ', ') : null}
                  <Link
                    href={`/livros?autor=${author.slug}`}
                    className="text-ink underline decoration-hairline underline-offset-4 transition-colors hover:text-brand"
                  >
                    {author.name}
                  </Link>
                </span>
              ))}
            </p>
          ) : null}

          {book.synopsis ? (
            <p className="mt-7 border-l border-hairline pl-5 text-[1.25rem] leading-relaxed text-ink/90">
              {book.synopsis}
            </p>
          ) : null}

          {details.length > 0 ? (
            <dl className="mt-9 grid gap-x-8 gap-y-5 border-t border-line pt-8 sm:grid-cols-2">
              {details.map((row) => (
                <div key={`${row.label}-${row.value}`} className="min-w-0">
                  <dt className="text-[0.6875rem] font-medium tracking-[0.24em] text-muted uppercase">
                    {row.label}
                  </dt>
                  <dd className="mt-1 text-[1.0625rem] leading-snug">{row.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}

          <div className="mt-9 flex flex-wrap gap-3">
            {book.category ? (
              <ButtonLink href={`/categorias/${book.category.slug}`} variant="outline">
                Mais em {book.category.name}
                <Icon name="chevron-right" size={17} />
              </ButtonLink>
            ) : null}

            <ButtonLink href="/livros" variant="secondary">
              Ver o catálogo
            </ButtonLink>
          </div>
        </div>
      </article>

      {!isRichTextEmpty(book.description) ? (
        <section aria-labelledby="sobre-o-livro" className="mt-16">
          <SectionHeading id="sobre-o-livro" title="Sobre o livro" />
          <RichTextView doc={book.description} className="mt-6 max-w-3xl text-ink/90" />
        </section>
      ) : null}

      {related.length > 0 ? (
        <div className="mt-16">
          <BookShelf
            id="relacionados"
            title="Você também pode gostar"
            books={related}
            href={book.category ? `/categorias/${book.category.slug}` : '/livros'}
          />
        </div>
      ) : null}
    </div>
  );
}
