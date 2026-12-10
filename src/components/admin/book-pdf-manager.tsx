'use client';

import Link from 'next/link';
import { useRef, useState, type ChangeEvent } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button, ButtonLink } from '@/components/ui/button';
import { Icon } from '@/components/ui/icons';
import { Spinner } from '@/components/ui/spinner';
import { BOOK_PDF_MAX_MEGABYTES } from '@/lib/constants';
import { deleteBookPdfAction, saveBookPdfAction } from '@/modules/books/digital-actions';
import type { BookPdfInfo } from '@/modules/books/digital-queries';
import { removeUploadedBookPdf, uploadBookPdf } from '@/modules/media/pdf-upload';

type BookPdfManagerProps = {
  bookId: string;
  bookSlug: string;
  initialFile: BookPdfInfo | null;
  readerConfigured: boolean;
  bookPublished: boolean;
  enabled: boolean;
  disabled?: boolean;
};

function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`;
}

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Data não informada';
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(date);
}

/** Envio, substituição e remoção do PDF que alimenta a leitura online. */
export function BookPdfManager({
  bookId,
  bookSlug,
  initialFile,
  readerConfigured,
  bookPublished,
  enabled,
  disabled = false,
}: BookPdfManagerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [pdf, setPdf] = useState<BookPdfInfo | null>(initialFile);
  const [busy, setBusy] = useState<'upload' | 'delete' | null>(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  async function handleFileSelection(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file || !enabled || busy || disabled) return;

    setError('');
    setMessage('');
    setBusy('upload');

    const uploaded = await uploadBookPdf(file, bookId);
    if (!uploaded.ok) {
      setError(uploaded.message);
      setBusy(null);
      return;
    }

    const saved = await saveBookPdfAction(bookId, uploaded.path, file.name, file.size);
    if (!saved.ok || !saved.data) {
      await removeUploadedBookPdf(uploaded.path, bookId);
      setError(
        saved.ok ? 'O PDF foi enviado, mas não foi possível vinculá-lo ao livro.' : saved.message,
      );
      setBusy(null);
      return;
    }

    setPdf(saved.data);
    setConfirmDelete(false);
    setMessage(
      readerConfigured
        ? 'PDF enviado. O botão de leitura aparece na página pública quando o livro estiver publicado.'
        : 'PDF enviado. Configure SUPABASE_SECRET_KEY no servidor para habilitar a leitura online.',
    );
    setBusy(null);
  }

  async function handleDelete() {
    setError('');
    setMessage('');
    setBusy('delete');
    const result = await deleteBookPdfAction(bookId);
    if (!result.ok) {
      setError(result.message);
    } else {
      setPdf(null);
      setConfirmDelete(false);
      setMessage(result.message ?? 'PDF removido.');
    }
    setBusy(null);
  }

  return (
    <section className="rounded-lg border border-line bg-surface p-4 sm:p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-brand uppercase">Leitura digital</p>
          <h2 className="mt-1 font-serif text-xl font-semibold text-ink">Arquivo do livro (PDF)</h2>
          <p className="mt-1 max-w-2xl text-sm text-muted">
            Envie o arquivo completo para que o visitante possa ler esta obra dentro do site, sem sair da biblioteca.
          </p>
        </div>
        {pdf ? <Badge tone="success">PDF cadastrado</Badge> : <Badge tone="neutral">Sem PDF</Badge>}
      </div>

      {error ? (
        <p role="alert" className="mb-4 rounded-md border border-danger/35 bg-danger-soft p-3 text-sm text-danger">
          {error}
        </p>
      ) : null}
      {message ? (
        <p role="status" className="mb-4 rounded-md border border-success/35 bg-success-soft p-3 text-sm text-success">
          {message}
        </p>
      ) : null}

      {!enabled ? (
        <div className="rounded-md border border-dashed border-line-strong bg-paper p-4">
          <div className="flex items-start gap-3">
            <Icon name="info" size={19} className="mt-0.5 text-muted" />
            <div>
              <p className="text-sm font-medium text-ink">Salve o livro primeiro</p>
              <p className="mt-1 text-sm text-muted">
                Depois de criar o cadastro, abra a tela de edição para liberar o envio do PDF.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <>
          {pdf ? (
            <div className="mb-4 flex flex-col gap-3 rounded-md border border-line p-4 sm:flex-row sm:items-center">
              <span className="grid size-12 shrink-0 place-items-center rounded-md border border-hairline bg-brand-soft text-brand">
                <Icon name="file" size={24} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink" title={pdf.fileName}>{pdf.fileName}</p>
                <p className="mt-1 text-xs text-muted">
                  {formatFileSize(pdf.fileSize)} · Enviado em {formatDate(pdf.uploadedAt)}
                </p>
              </div>
              {bookSlug && readerConfigured && bookPublished ? (
                <ButtonLink href={`/ler/${bookSlug}`} target="_blank" rel="noreferrer" variant="secondary" size="sm">
                  <Icon name="book" size={15} /> Testar leitura
                </ButtonLink>
              ) : null}
            </div>
          ) : (
            <div className="mb-4 rounded-md border border-dashed border-line-strong bg-paper px-4 py-6 text-center">
              <Icon name="file" size={30} className="mx-auto text-muted" />
              <p className="mt-2 text-sm font-medium text-ink">Nenhum PDF enviado</p>
              <p className="mt-1 text-xs text-muted">O arquivo aparecerá no leitor depois que o livro for publicado.</p>
            </div>
          )}

          {pdf && !bookPublished ? (
            <p className="mb-4 text-xs text-muted">Publique o livro para liberar a leitura pública e testar o leitor.</p>
          ) : null}

          {!readerConfigured ? (
            <p className="mb-4 rounded-md border border-warning/35 bg-warning-soft p-3 text-sm text-warning">
              O envio está disponível, mas a leitura pública precisa da variável <strong>SUPABASE_SECRET_KEY</strong> no servidor. Adicione-a ao .env.local e às variáveis da hospedagem.
            </p>
          ) : null}

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="application/pdf,.pdf"
              className="sr-only"
              disabled={busy !== null || disabled}
              onChange={handleFileSelection}
            />
            <Button
              type="button"
              variant="primary"
              disabled={busy !== null || disabled}
              onClick={() => inputRef.current?.click()}
            >
              {busy === 'upload' ? <Spinner size={16} /> : <Icon name="upload" size={16} />}
              {busy === 'upload' ? 'Enviando PDF...' : pdf ? 'Substituir PDF' : 'Enviar PDF'}
            </Button>
            {pdf ? (
              <Button
                type="button"
                variant="danger"
                disabled={busy !== null || disabled}
                onClick={() => setConfirmDelete((current) => !current)}
              >
                <Icon name="trash" size={15} /> Remover PDF
              </Button>
            ) : null}
            <span className="text-xs text-muted">PDF · até {BOOK_PDF_MAX_MEGABYTES} MB</span>
          </div>

          {confirmDelete ? (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-md border border-danger/35 bg-danger-soft p-3">
              <p className="text-sm text-ink">Remover o arquivo digital deste livro?</p>
              <div className="flex gap-2">
                <Button type="button" variant="secondary" size="sm" disabled={busy !== null} onClick={() => setConfirmDelete(false)}>
                  Cancelar
                </Button>
                <Button type="button" variant="danger" size="sm" disabled={busy !== null} onClick={handleDelete}>
                  {busy === 'delete' ? <Spinner size={14} /> : null}
                  Confirmar remoção
                </Button>
              </div>
            </div>
          ) : null}
        </>
      )}

      <p className="mt-4 text-xs leading-relaxed text-muted">
        O envio aceita somente arquivos PDF válidos de até {BOOK_PDF_MAX_MEGABYTES} MB. O leitor do navegador permite que o visitante salve ou capture o conteúdo; este recurso não é DRM.
      </p>
      {bookSlug && pdf && readerConfigured && bookPublished ? (
        <p className="mt-2 text-xs text-muted">
          Endereço de leitura: <Link className="text-brand underline underline-offset-2" href={`/ler/${bookSlug}`}>{`/ler/${bookSlug}`}</Link>
        </p>
      ) : null}
    </section>
  );
}
