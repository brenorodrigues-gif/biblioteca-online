'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Icon } from '@/components/ui/icons';
import { pluralize } from '@/lib/utils/format';
import { deleteAuthorAction } from '@/modules/authors/actions';
import { deleteCategoryAction } from '@/modules/categories/actions';

type DeleteEntityButtonProps = {
  kind: 'author' | 'category';
  id: string;
  name: string;
  /** Quantos livros estão ligados a este item. */
  bookCount: number;
  /** Para onde ir depois de excluir. Sem isso, a lista só é atualizada. */
  redirectTo?: string;
  /** Mostra só o ícone da lixeira (usado nas linhas das listas). */
  compact?: boolean;
};

/**
 * Botão de excluir uma categoria ou um autor, com confirmação.
 * A confirmação avisa quantos livros serão afetados. Os livros nunca são
 * apagados: eles só ficam sem a categoria ou sem aquele autor.
 */
export function DeleteEntityButton({
  kind,
  id,
  name,
  bookCount,
  redirectTo,
  compact = false,
}: DeleteEntityButtonProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  const isCategory = kind === 'category';
  const noun = isCategory ? 'categoria' : 'autor';

  const impact =
    bookCount === 0
      ? isCategory
        ? 'Esta categoria não tem livros.'
        : 'Este autor não está em nenhum livro.'
      : isCategory
        ? `Esta categoria tem ${pluralize(bookCount, 'livro', 'livros')}. Eles continuam no acervo, mas ficam sem categoria.`
        : `Este autor está em ${pluralize(bookCount, 'livro', 'livros')}. Eles continuam no acervo, mas sem este autor.`;

  function close() {
    if (pending) return;
    setOpen(false);
    setError('');
  }

  async function confirm() {
    setPending(true);
    setError('');

    try {
      const result = isCategory ? await deleteCategoryAction(id) : await deleteAuthorAction(id);

      if (!result.ok) {
        setError(result.message);
        setPending(false);
        return;
      }

      setOpen(false);
      if (redirectTo) router.push(redirectTo);
      else router.refresh();
    } catch {
      setError('Não foi possível excluir agora. Tente novamente.');
    }

    setPending(false);
  }

  return (
    <>
      {compact ? (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setOpen(true)}
          title={`Excluir ${noun}`}
          aria-label={`Excluir ${noun} ${name}`}
          className="h-9 w-9 rounded-md px-0 text-danger hover:bg-danger-soft"
        >
          <Icon name="trash" size={16} />
        </Button>
      ) : (
        <Button variant="danger" onClick={() => setOpen(true)}>
          <Icon name="trash" size={16} /> Excluir {noun}
        </Button>
      )}

      <ConfirmDialog
        open={open}
        title={`Excluir ${noun}?`}
        description={
          <>
            <p>
              <strong className="text-ink">{name}</strong> será excluído. {impact}
            </p>
            <p className="mt-2">Esta ação não pode ser desfeita.</p>
            {error ? (
              <p role="alert" className="mt-3 text-danger">
                {error}
              </p>
            ) : null}
          </>
        }
        confirmLabel="Excluir"
        danger
        pending={pending}
        onConfirm={confirm}
        onCancel={close}
      />
    </>
  );
}
