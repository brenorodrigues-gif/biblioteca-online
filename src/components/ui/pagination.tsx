import Link from 'next/link';
import { cn } from '@/lib/utils/cn';
import { Icon } from './icons';

type PaginationProps = {
  page: number;
  pageCount: number;
  /** Monta o endereço de cada página. Exemplo: (p) => `/livros?pagina=${p}` */
  hrefFor: (page: number) => string;
  /** Nome da lista, para leitores de tela. Exemplo: "Páginas do catálogo". */
  label?: string;
};

/** Devolve as páginas a mostrar, com "gap" onde houver um salto. Exemplo: 1 … 4 5 6 … 20 */
function pagesToShow(page: number, pageCount: number): Array<number | 'gap'> {
  const wanted = new Set<number>([1, pageCount, page - 1, page, page + 1]);
  const sorted = Array.from(wanted)
    .filter((value) => value >= 1 && value <= pageCount)
    .sort((a, b) => a - b);

  const result: Array<number | 'gap'> = [];
  let previous = 0;

  for (const value of sorted) {
    if (value - previous > 1) result.push('gap');
    result.push(value);
    previous = value;
  }

  return result;
}

const ITEM = 'inline-flex h-10 min-w-10 items-center justify-center rounded-md px-3 text-sm';

export function Pagination({ page, pageCount, hrefFor, label = 'Páginas' }: PaginationProps) {
  if (pageCount <= 1) return null;

  const current = Math.min(Math.max(1, page), pageCount);

  return (
    <nav aria-label={label} className="flex flex-wrap items-center justify-center gap-1">
      {current > 1 ? (
        <Link href={hrefFor(current - 1)} rel="prev" className={cn(ITEM, 'gap-1 hover:bg-brand-soft')}>
          <Icon name="chevron-left" size={16} />
          Anterior
        </Link>
      ) : null}

      {pagesToShow(current, pageCount).map((item, index) =>
        item === 'gap' ? (
          <span key={`gap-${index}`} aria-hidden="true" className={cn(ITEM, 'px-1 text-muted')}>
            …
          </span>
        ) : item === current ? (
          <span
            key={item}
            aria-current="page"
            className={cn(ITEM, 'bg-brand font-semibold text-brand-fg')}
          >
            <span className="sr-only">Página </span>
            {item}
          </span>
        ) : (
          <Link key={item} href={hrefFor(item)} className={cn(ITEM, 'hover:bg-brand-soft')}>
            <span className="sr-only">Página </span>
            {item}
          </Link>
        ),
      )}

      {current < pageCount ? (
        <Link href={hrefFor(current + 1)} rel="next" className={cn(ITEM, 'gap-1 hover:bg-brand-soft')}>
          Próxima
          <Icon name="chevron-right" size={16} />
        </Link>
      ) : null}
    </nav>
  );
}
