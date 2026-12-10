import Link from 'next/link';
import { Icon } from '@/components/ui/icons';

type Crumb = {
  label: string;
  /** Sem endereço, o item é só um texto. O último item nunca é link. */
  href?: string;
};

/** Trilha de navegação. Exemplo: Início > Catálogo */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Você está em" className="text-[0.9375rem] text-muted">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {items.map((item, index) => {
          const last = index === items.length - 1;

          return (
            <li key={`${item.label}-${index}`} className="flex items-center gap-2">
              {item.href && !last ? (
                <Link href={item.href} className="transition-colors hover:text-brand">
                  {item.label}
                </Link>
              ) : (
                <span aria-current={last ? 'page' : undefined} className={last ? 'text-ink' : undefined}>
                  {item.label}
                </span>
              )}
              {!last ? <Icon name="chevron-right" size={14} /> : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
