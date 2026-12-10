'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Icon } from '@/components/ui/icons';
import { moveCategoryAction } from '@/modules/categories/actions';

type CategoryOrderButtonsProps = {
  id: string;
  name: string;
  isFirst: boolean;
  isLast: boolean;
};

const BUTTON =
  'grid size-8 place-items-center rounded-md border border-line text-muted transition-colors ' +
  'hover:border-brand hover:text-brand disabled:cursor-not-allowed disabled:opacity-35 ' +
  'disabled:hover:border-line disabled:hover:text-muted';

/** Setas para subir ou descer uma categoria na ordem em que aparecem no site. */
export function CategoryOrderButtons({ id, name, isFirst, isLast }: CategoryOrderButtonsProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  async function move(direction: 'up' | 'down') {
    setPending(true);
    setError('');

    try {
      const result = await moveCategoryAction(id, direction);
      if (result.ok) router.refresh();
      else setError(result.message);
    } catch {
      setError('Não foi possível mudar a ordem. Tente novamente.');
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => move('up')}
          disabled={pending || isFirst}
          aria-label={`Subir a categoria ${name}`}
          title="Subir"
          className={BUTTON}
        >
          <Icon name="arrow-up" size={15} />
        </button>
        <button
          type="button"
          onClick={() => move('down')}
          disabled={pending || isLast}
          aria-label={`Descer a categoria ${name}`}
          title="Descer"
          className={BUTTON}
        >
          <Icon name="arrow-down" size={15} />
        </button>
      </div>
      {error ? (
        <span role="alert" className="max-w-[12rem] text-xs text-danger">
          {error}
        </span>
      ) : null}
    </div>
  );
}
