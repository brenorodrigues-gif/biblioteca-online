import Image from 'next/image';
import Link from 'next/link';
import { Icon } from '@/components/ui/icons';
import { pluralize } from '@/lib/utils/format';
import type { Category } from '@/modules/categories/types';

/**
 * Uma categoria: moldura fina com o nome no centro.
 * Com imagem cadastrada, ela aparece escurecida ao fundo.
 * Sem imagem, aparece o ícone escolhido no painel.
 */
export function CategoryCard({ category }: { category: Category }) {
  return (
    <Link
      href={`/categorias/${category.slug}`}
      className="group relative isolate flex min-h-40 flex-col items-center justify-center gap-2 overflow-hidden rounded-[3px] border border-ink/15 px-4 py-7 text-center transition-colors hover:border-brand"
    >
      {category.imageUrl ? (
        <>
          <Image
            src={category.imageUrl}
            alt=""
            fill
            sizes="(min-width: 1024px) 24vw, (min-width: 640px) 32vw, 48vw"
            className="-z-20 object-cover opacity-40 transition-opacity duration-300 group-hover:opacity-55"
          />
          <span aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-paper via-paper/60 to-paper/20" />
        </>
      ) : category.icon ? (
        <Icon name={category.icon} size={30} strokeWidth={1.25} className="text-brand" />
      ) : null}

      <span className="text-[1.5rem] leading-tight font-medium transition-colors group-hover:text-brand">
        {category.name}
      </span>

      <span className="text-[0.9375rem] text-muted">
        {pluralize(category.bookCount, 'livro', 'livros')}
      </span>
    </Link>
  );
}
