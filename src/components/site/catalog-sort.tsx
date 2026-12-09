'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { Icon } from '@/components/ui/icons';
import { CATALOG_SORT_OPTIONS, DEFAULT_CATALOG_SORT } from '@/lib/constants';

type CatalogSortProps = {
  /** Ordem atual, lida do endereço da página. */
  value: string;
  /** Busca e filtros atuais, preservados ao trocar a ordem. */
  params: Record<string, string>;
};

/**
 * Lista de seleção da ordem do catálogo.
 * Ao escolher outra ordem, o site abre a mesma busca já reordenada.
 */
export function CatalogSort({ value, params }: CatalogSortProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();

  function change(next: string) {
    const query = new URLSearchParams(params);

    if (next === DEFAULT_CATALOG_SORT) query.delete('ordem');
    else query.set('ordem', next);

    // Uma ordem nova sempre começa da primeira página.
    query.delete('pagina');

    const search = query.toString();
    startTransition(() => router.push(search ? `${pathname}?${search}` : pathname));
  }

  return (
    <label className="relative inline-flex items-center">
      <span className="sr-only">Ordenar o catálogo</span>

      <select
        value={value}
        onChange={(event) => change(event.target.value)}
        disabled={pending}
        className="h-11 appearance-none rounded-full border border-line-strong bg-transparent pr-10 pl-4 text-[0.9375rem] text-ink transition-colors hover:border-brand focus:border-brand focus:outline-none disabled:opacity-70"
      >
        {CATALOG_SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value} className="bg-paper text-ink">
            {option.label}
          </option>
        ))}
      </select>

      <Icon
        name="chevron-down"
        size={16}
        className="pointer-events-none absolute right-3.5 text-muted"
      />
    </label>
  );
}
