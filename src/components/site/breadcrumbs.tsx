import Link from 'next/link';

export type Crumb = {
  label: string;
  /** Sem endereço, o item é a página atual. */
  href?: string;
};

type BreadcrumbsProps = {
  items: Crumb[];
  className?: string;
};

/**
 * Trilha de navegação das páginas internas.
 * Exemplo: Início / Catálogo / Romance / Dom Casmurro
 */
export function Breadcrumbs({ items, className }: BreadcrumbsProps) {
  return (
    <nav aria-label="Trilha de navegação" className={className}>
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.75rem] tracking-[0.2em] uppercase">
        {items.map((item, index) => {
          const last = index === items.length - 1;

          return (
            <li key={`${item.label}-${index}`} className="flex min-w-0 items-center gap-2">
              {index > 0 ? (
                <span aria-hidden="true" className="text-hairline">
                  /
                </span>
              ) : null}

              {item.href && !last ? (
                <Link href={item.href} className="text-muted transition-colors hover:text-brand">
                  {item.label}
                </Link>
              ) : (
                <span aria-current={last ? 'page' : undefined} className="truncate text-ink/80">
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
