'use client';

import Link from 'next/link';
import { startTransition, useActionState, useEffect, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { RichTextEditor } from '@/components/admin/rich-text-editor';
import { Button, ButtonLink } from '@/components/ui/button';
import { Icon } from '@/components/ui/icons';
import { TextField } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { TextAreaField } from '@/components/ui/textarea';
import { cn } from '@/lib/utils/cn';
import { savePageAction } from '@/modules/pages/actions';
import type { InstitutionalPage } from '@/modules/pages/types';

/** Formulário para editar o título e o texto de uma página institucional. */
export function PageForm({ page }: { page: InstitutionalPage }) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(savePageAction, null);
  const errors: Record<string, string> = state && !state.ok ? (state.fieldErrors ?? {}) : {};

  useEffect(() => {
    if (state?.ok) router.refresh();
  }, [state, router]);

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
      <input type="hidden" name="slug" value={page.slug} />

      {state && !state.ok ? (
        <div role="alert" className="rounded-md border border-danger/35 bg-danger-soft p-4 text-sm text-danger">
          <p className="font-semibold">{state.message}</p>
          {Object.keys(errors).length > 0 ? (
            <ul className="mt-2 list-inside list-disc space-y-1">
              {Object.entries(errors).map(([field, message]) => (
                <li key={field}>{message}</li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

      {page.slug === 'contato' ? (
        <div className="flex items-start gap-3 rounded-md border border-line bg-surface p-4 text-sm text-muted">
          <Icon name="info" size={18} className="mt-0.5 shrink-0" />
          <p>
            E-mail, telefone, WhatsApp, endereço e redes sociais aparecem automaticamente abaixo
            deste texto. Eles são preenchidos em{' '}
            <Link href="/admin/configuracoes#contato" className="text-brand underline underline-offset-2">
              Configurações
            </Link>
            .
          </p>
        </div>
      ) : null}

      <section className="rounded-lg border border-line bg-surface p-4 sm:p-6">
        <div className="mb-5">
          <h2 className="font-serif text-xl font-semibold text-ink">Informações</h2>
          <p className="mt-1 text-sm text-muted">Os campos com asterisco são obrigatórios.</p>
        </div>

        <div className="grid gap-4">
          <TextField
            name="title"
            label="Título da página"
            required
            maxLength={120}
            autoComplete="off"
            defaultValue={page.title}
            error={errors.title}
          />
          <TextAreaField
            name="seoDescription"
            label="Resumo para o Google"
            rows={2}
            maxLength={200}
            defaultValue={page.seoDescription}
            hint="Opcional. Uma ou duas frases que aparecem nos resultados de busca."
            error={errors.seoDescription}
          />
        </div>
      </section>

      <section className="rounded-lg border border-line bg-surface p-4 sm:p-6">
        <div className="mb-5">
          <h2 className="font-serif text-xl font-semibold text-ink">Texto da página</h2>
          <p className="mt-1 text-sm text-muted">
            Selecione um trecho e use os botões para formatar: negrito, título, lista, link.
          </p>
        </div>

        <RichTextEditor
          name="content"
          label="Texto"
          initialValue={page.content}
          error={errors.content}
        />
      </section>

      <div className="sticky bottom-3 z-10 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line-strong bg-paper/95 p-3 shadow-xl backdrop-blur">
        {state ? (
          <p
            role="status"
            className={cn('flex items-center gap-2 text-sm', state.ok ? 'text-success' : 'text-danger')}
          >
            <Icon name={state.ok ? 'check' : 'alert'} size={16} />
            {state.message ?? 'Página salva.'}
          </p>
        ) : (
          <p className="hidden text-xs text-muted sm:block">
            As alterações só aparecem no site depois de salvar.
          </p>
        )}

        <div className="ml-auto flex flex-wrap justify-end gap-2">
          <ButtonLink href={page.path} variant="secondary" target="_blank" rel="noreferrer">
            <Icon name="external" size={16} /> Ver no site
          </ButtonLink>
          <ButtonLink href="/admin/paginas" variant="secondary">
            Voltar
          </ButtonLink>
          <Button type="submit" disabled={pending}>
            {pending ? <Spinner size={16} /> : <Icon name="check" size={16} />}
            {pending ? 'Salvando...' : 'Salvar página'}
          </Button>
        </div>
      </div>
    </form>
  );
}
