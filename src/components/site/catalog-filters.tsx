'use client';

import Form from 'next/form';
import Link from 'next/link';
import type { ChangeEvent } from 'react';
import { buttonClasses } from '@/components/ui/button';
import { Icon } from '@/components/ui/icons';
import { CATALOG_SORT_OPTIONS } from '@/lib/constants';
import type { Author } from '@/modules/authors/types';
import type { CatalogFilters as ActiveFilters } from '@/modules/books/types';
import type { Category } from '@/modules/categories/types';

type CatalogFiltersProps = {
  filters: ActiveFilters;
  categories: Category[];
  authors: Author[];
  /** Mostra o link "Limpar filtros". */
  hasFilters: boolean;
};

const LABEL = 'mb-1.5 block text-[0.8125rem] tracking-[0.16em] text-muted uppercase';

const FIELD =
  'h-11 w-full rounded-full border border-ink/30 bg-transparent px-5 text-[1rem] text-ink ' +
  'transition-colors hover:border-ink/60 focus:border-brand focus:ring-2 focus:ring-brand/30 focus:outline-none';

/** Escolher uma opção já aplica o filtro, sem precisar clicar em "Buscar". */
function submitOnChange(event: ChangeEvent<HTMLSelectElement>) {
  event.currentTarget.form?.requestSubmit();
}

/**
 * Busca, filtros e ordenação do catálogo.
 * É um formulário comum: os valores vão para o endereço da página
 * (por exemplo /livros?q=machado&categoria=romance), então qualquer
 * resultado pode ser copiado e compartilhado.
 */
export function CatalogFilters({ filters, categories, authors, hasFilters }: CatalogFiltersProps) {
  return (
    <Form
      action="/livros"
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,1fr))_auto] lg:items-end"
    >
      <div>
        <label htmlFor="filtro-busca" className={LABEL}>
          Buscar
        </label>
        <div className="relative">
          <Icon
            name="search"
            size={18}
            className="pointer-events-none absolute top-1/2 left-4 z-10 -translate-y-1/2 text-ink/80"
          />
          <input
            id="filtro-busca"
            type="search"
            name="q"
            defaultValue={filters.search}
            placeholder="Título ou autor"
            autoComplete="off"
            className={`${FIELD} pl-11 placeholder:text-ink/45`}
          />
        </div>
      </div>

      <div>
        <label htmlFor="filtro-categoria" className={LABEL}>
          Categoria
        </label>
        <select
          id="filtro-categoria"
          name="categoria"
          defaultValue={filters.category}
          onChange={submitOnChange}
          className={FIELD}
        >
          <option value="">Todas</option>
          {categories.map((category) => (
            <option key={category.id} value={category.slug}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="filtro-autor" className={LABEL}>
          Autor
        </label>
        <select
          id="filtro-autor"
          name="autor"
          defaultValue={filters.author}
          onChange={submitOnChange}
          className={FIELD}
        >
          <option value="">Todos</option>
          {authors.map((author) => (
            <option key={author.id} value={author.slug}>
              {author.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="filtro-ordem" className={LABEL}>
          Ordenar por
        </label>
        <select
          id="filtro-ordem"
          name="ordem"
          defaultValue={filters.sort}
          onChange={submitOnChange}
          className={FIELD}
        >
          {CATALOG_SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-4 sm:col-span-2 lg:col-span-1">
        <button type="submit" className={buttonClasses('outline', 'md', 'flex-1 lg:flex-none')}>
          Buscar
        </button>
        {hasFilters ? (
          <Link href="/livros" className="whitespace-nowrap text-brand transition-colors hover:text-brand-strong">
            Limpar filtros
          </Link>
        ) : null}
      </div>
    </Form>
  );
}
