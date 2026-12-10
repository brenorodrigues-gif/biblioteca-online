import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Icon, type IconName } from '@/components/ui/icons';
import { formatDate, formatNumber } from '@/lib/utils/format';
import { getDashboardStats } from '@/modules/books/admin-queries';
import type { BookSummary } from '@/modules/books/types';

type Metric = {
  label: string;
  value: number;
  description: string;
  icon: 'book' | 'check' | 'file' | 'tag' | 'users';
};

type Shortcut = {
  href: string;
  label: string;
  description: string;
  icon: IconName;
};

const SHORTCUTS: Shortcut[] = [
  {
    href: '/admin/livros/novo',
    label: 'Cadastrar livro',
    description: 'Adicione uma nova obra ao acervo.',
    icon: 'plus',
  },
  {
    href: '/admin/livros',
    label: 'Gerenciar livros',
    description: 'Publique, destaque, duplique ou exclua.',
    icon: 'book',
  },
  {
    href: '/admin/categorias',
    label: 'Categorias',
    description: 'Organize as seções do catálogo.',
    icon: 'tag',
  },
  {
    href: '/admin/autores',
    label: 'Autores',
    description: 'Cadastre e edite quem assina os livros.',
    icon: 'users',
  },
  {
    href: '/admin/paginas',
    label: 'Páginas',
    description: 'Sobre, Contato, Privacidade e Termos.',
    icon: 'file',
  },
  {
    href: '/admin/configuracoes',
    label: 'Configurações do site',
    description: 'Logotipo, banner, cores e contatos.',
    icon: 'settings',
  },
];

function MetricCard({ metric }: { metric: Metric }) {
  return (
    <Card className="min-w-0">
      <CardBody className="flex items-start justify-between gap-3 p-4 sm:p-5">
        <div className="min-w-0">
          <p className="text-sm text-muted">{metric.label}</p>
          <p className="mt-2 text-3xl font-semibold tabular-nums text-ink">
            {formatNumber(metric.value)}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-muted">{metric.description}</p>
        </div>
        <span className="grid size-10 shrink-0 place-items-center rounded-md border border-hairline bg-brand-soft text-brand">
          <Icon name={metric.icon} size={20} />
        </span>
      </CardBody>
    </Card>
  );
}

function LatestBookRow({ book }: { book: BookSummary }) {
  const authorNames = book.authors.map((author) => author.name).join(', ');

  return (
    <li className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-md bg-brand-soft text-brand">
          <Icon name="book" size={19} />
        </span>
        <div className="min-w-0">
          <Link
            href={`/admin/livros/${book.id}`}
            className="block truncate font-medium text-ink transition-colors hover:text-brand"
          >
            {book.title}
          </Link>
          <p className="mt-0.5 truncate text-xs text-muted">
            {authorNames || 'Autor não informado'}
            {book.publicationYear ? ` · ${book.publicationYear}` : ''}
          </p>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-3 pl-[3.25rem] sm:pl-0">
        <Badge tone={book.status === 'published' ? 'success' : 'warning'}>
          {book.status === 'published' ? 'Publicado' : 'Rascunho'}
        </Badge>
        <span className="text-xs text-muted">{formatDate(book.createdAt)}</span>
      </div>
    </li>
  );
}

/** Visão geral do painel, com contagens consultadas diretamente no Supabase. */
export default async function AdminDashboardPage() {
  const stats = await getDashboardStats();

  const metrics: Metric[] = [
    {
      label: 'Livros cadastrados',
      value: stats.totalBooks,
      description: 'Total no acervo',
      icon: 'book',
    },
    {
      label: 'Publicados',
      value: stats.publishedBooks,
      description: 'Visíveis no catálogo',
      icon: 'check',
    },
    {
      label: 'Rascunhos',
      value: stats.draftBooks,
      description: 'Ainda não publicados',
      icon: 'file',
    },
    {
      label: 'Categorias',
      value: stats.totalCategories,
      description: 'Organização do acervo',
      icon: 'tag',
    },
    {
      label: 'Autores',
      value: stats.totalAuthors,
      description: 'Pessoas cadastradas',
      icon: 'users',
    },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl">
      <header className="mb-7 flex flex-col gap-2 sm:mb-8">
        <p className="text-xs font-semibold tracking-[0.2em] text-brand uppercase">
          Visão geral
        </p>
        <h1 className="font-serif text-3xl font-semibold text-ink sm:text-4xl">
          Painel administrativo
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted">
          Acompanhe a biblioteca e vá direto ao que você quer atualizar.
        </p>
      </header>

      <section aria-label="Resumo da biblioteca" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {metrics.map((metric) => (
          <MetricCard key={metric.label} metric={metric} />
        ))}
      </section>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(18rem,0.8fr)]">
        <Card className="min-w-0 overflow-hidden">
          <CardHeader
            title="Adicionados recentemente"
            description="Os últimos livros registrados na biblioteca."
          />
          {stats.latestBooks.length > 0 ? (
            <ul className="divide-y divide-line">
              {stats.latestBooks.map((book) => (
                <LatestBookRow key={book.id} book={book} />
              ))}
            </ul>
          ) : (
            <CardBody>
              <EmptyState
                icon="book"
                title="Ainda não há livros"
                description="Quando os primeiros livros forem cadastrados, eles aparecerão aqui."
                className="border-0 px-2 py-7"
              />
            </CardBody>
          )}
        </Card>

        <Card className="h-fit">
          <CardHeader title="Atalhos" description="Ações mais usadas." />
          <ul className="divide-y divide-line">
            {SHORTCUTS.map((shortcut) => (
              <li key={shortcut.href}>
                <Link
                  href={shortcut.href}
                  className="flex items-start gap-3 px-5 py-3.5 transition-colors hover:bg-white/[0.035]"
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-md bg-brand-soft text-brand">
                    <Icon name={shortcut.icon} size={18} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-medium text-ink">{shortcut.label}</span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-muted">
                      {shortcut.description}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
