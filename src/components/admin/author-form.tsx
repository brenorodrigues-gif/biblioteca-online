'use client';

import { startTransition, useActionState, useEffect, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { ImageField } from '@/components/admin/image-field';
import { Button, ButtonLink } from '@/components/ui/button';
import { Icon } from '@/components/ui/icons';
import { TextField } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { TextAreaField } from '@/components/ui/textarea';
import { saveAuthorAction } from '@/modules/authors/actions';
import type { Author } from '@/modules/authors/types';

/** Formulário para criar ou editar um autor. */
export function AuthorForm({ author }: { author: Author | null }) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(saveAuthorAction, null);
  const isNew = author === null;
  const fieldErrors = state && !state.ok ? (state.fieldErrors ?? {}) : {};

  useEffect(() => {
    if (!state?.ok) return;
    if (isNew) router.push('/admin/autores');
    else router.refresh();
  }, [state, isNew, router]);

  // O envio é feito por aqui (e não por <form action>) para o formulário não
  // apagar o que foi digitado quando há um erro de validação.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => {
      formAction(formData);
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <input type="hidden" name="id" value={author?.id ?? ''} />

      {state && !state.ok ? (
        <div role="alert" className="rounded-md border border-danger/35 bg-danger-soft p-4 text-sm text-danger">
          <p className="font-semibold">{state.message}</p>
          {Object.keys(fieldErrors).length > 0 ? (
            <ul className="mt-2 list-inside list-disc space-y-1">
              {Object.entries(fieldErrors).map(([field, message]) => (
                <li key={field}>{message}</li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

      {state?.ok && state.message ? (
        <div role="status" className="rounded-md border border-success/35 bg-success-soft p-3 text-sm text-success">
          {state.message}
        </div>
      ) : null}

      <section className="rounded-lg border border-line bg-surface p-4 sm:p-6">
        <div className="mb-5">
          <h2 className="font-serif text-xl font-semibold text-ink">Informações</h2>
          <p className="mt-1 text-sm text-muted">Os campos com asterisco são obrigatórios.</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <TextField
            name="name"
            label="Nome do autor"
            required
            autoComplete="off"
            maxLength={160}
            defaultValue={author?.name ?? ''}
            placeholder="Nome como deve aparecer no site"
            error={fieldErrors.name}
          />
          <TextField
            name="slug"
            label="Endereço (slug)"
            autoComplete="off"
            defaultValue={author?.slug ?? ''}
            placeholder="Gerado a partir do nome"
            hint="Pode deixar em branco. Mudar o endereço muda o link do autor."
            error={fieldErrors.slug}
          />
          <TextAreaField
            name="bio"
            label="Biografia"
            rows={6}
            maxLength={2000}
            defaultValue={author?.bio ?? ''}
            placeholder="Uma apresentação curta do autor..."
            error={fieldErrors.bio}
            fieldClassName="md:col-span-2"
          />
        </div>
      </section>

      <section className="rounded-lg border border-line bg-surface p-4 sm:p-6">
        <div className="mb-5">
          <h2 className="font-serif text-xl font-semibold text-ink">Foto</h2>
          <p className="mt-1 text-sm text-muted">Opcional.</p>
        </div>

        <ImageField
          name="photoPath"
          label="Foto do autor"
          kind="author"
          shape="square"
          initialPath={author?.photoPath ?? null}
          savedToken={state?.ok ? state : null}
          hint="Uma foto quadrada, com o rosto centralizado, funciona melhor."
          error={fieldErrors.photoPath}
        />
      </section>

      <div className="sticky bottom-3 z-10 flex flex-wrap items-center justify-end gap-2 rounded-lg border border-line-strong bg-paper/95 p-3 shadow-xl backdrop-blur">
        <ButtonLink href="/admin/autores" variant="secondary">
          Cancelar
        </ButtonLink>
        <Button type="submit" disabled={pending}>
          {pending ? <Spinner size={16} /> : <Icon name="check" size={16} />}
          {pending ? 'Salvando...' : isNew ? 'Cadastrar autor' : 'Salvar autor'}
        </Button>
      </div>
    </form>
  );
}
