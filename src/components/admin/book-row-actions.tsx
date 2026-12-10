'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icons';
import {
  deleteBookAction,
  duplicateBookAction,
  setBookFeaturedAction,
  setBookStatusAction,
} from '@/modules/books/actions';
import type { BookStatus } from '@/lib/constants';

/** Ações rápidas disponíveis na linha de cada livro do acervo. */
export function BookRowActions({
  bookId,
  title,
  status,
  isFeatured,
}: {
  bookId: string;
  title: string;
  status: BookStatus;
  isFeatured: boolean;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState('');

  async function changeStatus() {
    setPending(true);
    setFeedback('');
    try {
      const nextStatus: BookStatus = status === 'published' ? 'draft' : 'published';
      const result = await setBookStatusAction(bookId, nextStatus);
      setFeedback(result.ok ? result.message ?? 'Situação atualizada.' : result.message);
      if (result.ok) router.refresh();
    } catch {
      setFeedback('Não foi possível atualizar a situação. Tente novamente.');
    } finally {
      setPending(false);
    }
  }

  async function toggleFeatured() {
    setPending(true);
    setFeedback('');
    try {
      const result = await setBookFeaturedAction(bookId, !isFeatured);
      setFeedback(result.ok ? result.message ?? 'Destaque atualizado.' : result.message);
      if (result.ok) router.refresh();
    } catch {
      setFeedback('Não foi possível atualizar o destaque. Tente novamente.');
    } finally {
      setPending(false);
    }
  }

  async function duplicate() {
    setPending(true);
    setFeedback('');
    try {
      const result = await duplicateBookAction(bookId);
      if (result.ok && result.data) {
        router.push(`/admin/livros/${result.data.id}`);
        return;
      }

      setFeedback(result.ok ? 'Livro duplicado.' : result.message);
      if (result.ok) router.refresh();
    } catch {
      setFeedback('Não foi possível duplicar o livro. Tente novamente.');
    } finally {
      setPending(false);
    }
  }

  async function remove() {
    const confirmed = window.confirm(
      `Excluir “${title}”? Esta ação também remove as imagens salvas deste livro e não pode ser desfeita.`,
    );
    if (!confirmed) return;

    setPending(true);
    setFeedback('');
    try {
      const result = await deleteBookAction(bookId);
      setFeedback(result.ok ? result.message ?? 'Livro excluído.' : result.message);
      if (result.ok) router.refresh();
    } catch {
      setFeedback('Não foi possível excluir o livro. Tente novamente.');
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Button
        size="sm"
        variant="ghost"
        disabled={pending}
        onClick={toggleFeatured}
        title={isFeatured ? 'Remover dos destaques' : 'Marcar como destaque'}
        aria-label={isFeatured ? `Remover ${title} dos destaques` : `Destacar ${title}`}
        className="h-9 w-9 rounded-md px-0"
      >
        <Icon name="star" size={16} filled={isFeatured} className={isFeatured ? 'text-brand' : ''} />
      </Button>
      <Button
        size="sm"
        variant="secondary"
        disabled={pending}
        onClick={changeStatus}
        title={status === 'published' ? 'Voltar para rascunho' : 'Publicar livro'}
        className="h-9 rounded-md px-3"
      >
        {status === 'published' ? 'Rascunho' : 'Publicar'}
      </Button>
      <Button
        size="sm"
        variant="ghost"
        disabled={pending}
        onClick={duplicate}
        title="Duplicar livro"
        aria-label={`Duplicar ${title}`}
        className="h-9 w-9 rounded-md px-0"
      >
        <Icon name="copy" size={16} />
      </Button>
      <Button
        size="sm"
        variant="ghost"
        disabled={pending}
        onClick={remove}
        title="Excluir livro"
        aria-label={`Excluir ${title}`}
        className="h-9 w-9 rounded-md px-0 text-danger hover:bg-danger-soft"
      >
        <Icon name="trash" size={16} />
      </Button>
      {feedback ? (
        <span role="status" className="basis-full text-xs text-muted">
          {feedback}
        </span>
      ) : null}
    </div>
  );
}
