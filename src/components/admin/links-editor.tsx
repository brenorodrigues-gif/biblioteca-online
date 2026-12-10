'use client';

import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { FieldError } from '@/components/ui/field';
import { Icon } from '@/components/ui/icons';
import { Input } from '@/components/ui/input';

export type EditableLink = {
  label: string;
  url: string;
};

type Row = EditableLink & { id: number };

type LinksEditorProps = {
  /** Nome do campo enviado com o formulário. Exemplo: footerLinks */
  name: string;
  initialLinks: EditableLink[];
  /** Quantos links no máximo. */
  max: number;
  /** Erros devolvidos pelo servidor, por campo. */
  errors: Record<string, string>;
};

/**
 * Lista de links com nome e endereço (usada nos links extras do rodapé).
 * O campo escondido envia só as linhas preenchidas.
 */
export function LinksEditor({ name, initialLinks, max, errors }: LinksEditorProps) {
  const nextId = useRef(initialLinks.length + 1);
  const [rows, setRows] = useState<Row[]>(() =>
    initialLinks.map((link, index) => ({ id: index + 1, ...link })),
  );

  const filled = rows.filter((row) => row.label.trim() !== '' || row.url.trim() !== '');

  function update(id: number, field: 'label' | 'url', value: string) {
    setRows((current) => current.map((row) => (row.id === id ? { ...row, [field]: value } : row)));
  }

  function add() {
    if (rows.length >= max) return;
    const id = nextId.current;
    nextId.current += 1;
    setRows((current) => [...current, { id, label: '', url: '' }]);
  }

  function remove(id: number) {
    setRows((current) => current.filter((row) => row.id !== id));
  }

  return (
    <div className="flex flex-col gap-3">
      <input
        type="hidden"
        name={name}
        value={JSON.stringify(filled.map(({ label, url }) => ({ label: label.trim(), url: url.trim() })))}
      />

      {rows.length === 0 ? (
        <p className="rounded-md border border-dashed border-line-strong p-4 text-sm text-muted">
          Nenhum link extra. Use o botão abaixo para adicionar.
        </p>
      ) : (
        <ul className="space-y-3">
          {rows.map((row, position) => {
            // Os erros do servidor contam só as linhas preenchidas.
            const serverIndex = filled.findIndex((item) => item.id === row.id);
            const labelError = serverIndex >= 0 ? errors[`${name}.${serverIndex}.label`] : undefined;
            const urlError = serverIndex >= 0 ? errors[`${name}.${serverIndex}.url`] : undefined;

            return (
              <li key={row.id} className="grid gap-2 rounded-md border border-line p-3 md:grid-cols-[1fr_1.4fr_auto] md:items-start">
                <div className="flex flex-col gap-1">
                  <Input
                    value={row.label}
                    onChange={(event) => update(row.id, 'label', event.currentTarget.value)}
                    placeholder="Nome do link"
                    aria-label={`Nome do link ${position + 1}`}
                    maxLength={60}
                    invalid={Boolean(labelError)}
                  />
                  {labelError ? <FieldError message={labelError} /> : null}
                </div>

                <div className="flex flex-col gap-1">
                  <Input
                    value={row.url}
                    onChange={(event) => update(row.id, 'url', event.currentTarget.value)}
                    placeholder="https://... ou /livros"
                    aria-label={`Endereço do link ${position + 1}`}
                    inputMode="url"
                    autoComplete="off"
                    invalid={Boolean(urlError)}
                  />
                  {urlError ? <FieldError message={urlError} /> : null}
                </div>

                <button
                  type="button"
                  onClick={() => remove(row.id)}
                  aria-label={`Remover o link ${position + 1}`}
                  title="Remover"
                  className="grid size-11 place-items-center rounded-full border border-line text-danger transition-colors hover:border-danger hover:bg-danger-soft"
                >
                  <Icon name="trash" size={17} />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <div>
        <Button type="button" variant="secondary" onClick={add} disabled={rows.length >= max}>
          <Icon name="plus" size={16} /> Adicionar link
        </Button>
        <span className="ml-3 text-xs text-muted">
          {rows.length}/{max}
        </span>
      </div>

      {errors[name] ? <FieldError message={errors[name]} /> : null}
    </div>
  );
}
