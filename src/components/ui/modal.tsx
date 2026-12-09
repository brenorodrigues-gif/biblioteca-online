'use client';

import { useEffect, useId, useRef, type MouseEvent, type ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';
import { Icon } from './icons';

const SIZES = {
  sm: 'w-[min(92vw,26rem)]',
  md: 'w-[min(92vw,34rem)]',
  lg: 'w-[min(94vw,48rem)]',
} as const;

type ModalProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  /** Botões do rodapé da janela. */
  footer?: ReactNode;
  size?: keyof typeof SIZES;
};

/**
 * Janela sobre a página. Fecha com a tecla Esc, com o botão de fechar
 * ou com um clique fora dela. Enquanto está aberta, o foco do teclado
 * fica preso dentro dela.
 */
export function Modal({ open, onClose, title, children, footer, size = 'md' }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  function handleClick(event: MouseEvent<HTMLDialogElement>) {
    // O clique acertou a área escura em volta da janela.
    if (event.target === dialogRef.current) onClose();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={handleClick}
      className={cn(
        'm-auto max-h-[88dvh] overflow-hidden rounded-lg border border-line bg-surface p-0 text-ink shadow-2xl',
        'backdrop:bg-black/50',
        SIZES[size],
      )}
    >
      <div className="flex max-h-[88dvh] flex-col">
        <header className="flex items-center justify-between gap-4 border-b border-line px-5 py-4">
          <h2 id={titleId} className="text-base font-semibold">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="-mr-2 rounded-md p-2 text-muted transition-colors hover:bg-brand-soft hover:text-ink"
          >
            <Icon name="close" size={18} />
          </button>
        </header>

        <div className="overflow-y-auto px-5 py-5">{children}</div>

        {footer ? (
          <footer className="flex flex-wrap justify-end gap-3 border-t border-line px-5 py-4">
            {footer}
          </footer>
        ) : null}
      </div>
    </dialog>
  );
}
