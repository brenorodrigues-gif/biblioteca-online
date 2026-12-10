'use client';

import { startTransition, useActionState, useEffect, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { ImageField } from '@/components/admin/image-field';
import { Button, ButtonLink } from '@/components/ui/button';
import { Icon } from '@/components/ui/icons';
import { TextField } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { TextAreaField } from '@/components/ui/textarea';
import { saveCategoryAction } from '@/modules/categories/actions';
import { CATEGORY_ICONS, type Category } from '@/modules/categories/types';

const ICON_OPTION =
  'flex h-16 flex-col items-center justify-center gap-1 rounded-md border border-line text-[0.6875rem] text-muted ' +
  'transition-colors hover:border-line-strong peer-checked:border-brand peer-checked:bg-brand-soft ' +
  'peer-checked:text-brand peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand';

/** Escolha do ícone da categoria. Funciona com mouse e com teclado. */
function IconPicker({ defaultValue }: { defaultValue: string }) {
  return (
    <fieldset>
      <legend className="text-sm font-medium text-ink">Ícone</legend>
      <p className="mt-1 text-[0.8125rem] leading-snug text-muted">
        Aparece no cartão da categoria quando ela não tem imagem.
      </p>

      <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-9">
        <label className="relative block">
          <input
            type="radio"
            name="icon"
            value=""
            defaultChecked={defaultValue === ''}
            className="peer sr-only"
          />
          <span className={ICON_OPTION}>
            <Icon name="close" size={18} />
            Nenhum
          </span>
        </label>

        {CATEGORY_ICONS.map((icon) => (
          <label key={icon.key} title={icon.label} className="relative block">
            <input
              type="radio"
              name="icon"
              value={icon.key}
              defaultChecked={defaultValue === icon.key}
              aria-label={icon.label}
              className="peer sr-only"
            />
            <span className={ICON_OPTION}>
              <Icon name={icon.key} size={24} />
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Formulário para criar ou editar uma categoria. */
export function CategoryForm({ category }: { category: Category | null }) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(saveCategoryAction, null);
  const isNew = category === null;
  const fieldErrors = state && !state.ok ? (state.fieldErrors ?? {}) : {};

  useEffect(() => {
    if (!state?.ok) return;
    if (isNew) router.push('/admin/categorias');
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
      <input type="hidden" name="id" value={category?.id ?? ''} />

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
            label="Nome"
            required
            autoComplete="off"
            maxLength={120}
            defaultValue={category?.name ?? ''}
            placeholder="Ex.: Fantasia"
            error={fieldErrors.name}
          />
          <TextField
            name="slug"
            label="Endereço (slug)"
            autoComplete="off"
            defaultValue={category?.slug ?? ''}
            placeholder="Gerado a partir do nome"
            hint="Pode deixar em branco. Mudar o endereço muda o link da categoria no site."
            error={fieldErrors.slug}
          />
          <TextAreaField
            name="description"
            label="Descrição"
            rows={4}
            maxLength={600}
            defaultValue={category?.description ?? ''}
            placeholder="Uma frase sobre o tipo de livro desta categoria..."
            error={fieldErrors.description}
            fieldClassName="md:col-span-2"
          />
        </div>
      </section>

      <section className="space-y-6 rounded-lg border border-line bg-surface p-4 sm:p-6">
        <div>
          <h2 className="font-serif text-xl font-semibold text-ink">Aparência</h2>
          <p className="mt-1 text-sm text-muted">
            Use uma imagem ou um ícone. Se houver os dois, a imagem aparece no cartão.
          </p>
        </div>

        <ImageField
          name="imagePath"
          label="Imagem da categoria"
          kind="category"
          shape="wide"
          initialPath={category?.imagePath ?? null}
          savedToken={state?.ok ? state : null}
          hint="Opcional. Aparece escurecida atrás do nome. Prefira imagens largas e escuras."
          error={fieldErrors.imagePath}
        />

        <IconPicker defaultValue={category?.icon ?? ''} />
        {fieldErrors.icon ? <p className="text-xs text-danger">{fieldErrors.icon}</p> : null}
      </section>

      <div className="sticky bottom-3 z-10 flex flex-wrap items-center justify-end gap-2 rounded-lg border border-line-strong bg-paper/95 p-3 shadow-xl backdrop-blur">
        <ButtonLink href="/admin/categorias" variant="secondary">
          Cancelar
        </ButtonLink>
        <Button type="submit" disabled={pending}>
          {pending ? <Spinner size={16} /> : <Icon name="check" size={16} />}
          {pending ? 'Salvando...' : isNew ? 'Criar categoria' : 'Salvar categoria'}
        </Button>
      </div>
    </form>
  );
}
