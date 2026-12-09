'use client';

import type { ReactNode } from 'react';
import { Button } from './button';
import { Modal } from './modal';
import { Spinner } from './spinner';

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  description?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  /** Deixa o botão de confirmar vermelho. Use em exclusões. */
  danger?: boolean;
  /** Mostra que a ação está em andamento e trava os botões. */
  pending?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

/** Pergunta de confirmação. Exemplo: "Excluir este livro?". */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  danger = false,
  pending = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Modal
      open={open}
      onClose={pending ? () => {} : onCancel}
      title={title}
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onCancel} disabled={pending}>
            {cancelLabel}
          </Button>
          <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm} disabled={pending}>
            {pending ? <Spinner size={16} label="Aguarde" /> : null}
            {confirmLabel}
          </Button>
        </>
      }
    >
      {description ? (
        <div className="text-[0.9375rem] leading-relaxed text-muted">{description}</div>
      ) : null}
    </Modal>
  );
}
