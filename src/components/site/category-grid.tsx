import { cn } from '@/lib/utils/cn';
import type { Category } from '@/modules/categories/types';
import { CategoryCard } from './category-card';

type CategoryGridProps = {
  categories: Category[];
  className?: string;
};

/** Grade de categorias: 2 colunas no celular, até 4 em telas grandes. */
export function CategoryGrid({ categories, className }: CategoryGridProps) {
  return (
    <ul className={cn('grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4', className)}>
      {categories.map((category) => (
        <li key={category.id}>
          <CategoryCard category={category} />
        </li>
      ))}
    </ul>
  );
}
