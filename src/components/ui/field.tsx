import type { ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';
import { Icon } from './icons';

/**
 * Moldura de um campo de formulário: rótulo, dica e mensagem de erro.
 * Os campos prontos (TextField, TextAreaField, SelectField) já usam esta moldura.
 */

/** Identificador do campo na página, criado a partir do nome. */
export function fieldId(name: string): string {
  return `campo-${name.replace(/[^a-zA-Z0-9_-]/g, '-')}`;
}

/** Liga o campo à sua dica ou ao seu erro, para leitores de tela. */
export function describedBy(id: string, hint: unknown, error: unknown): string | undefined {
  if (error) return `${id}-erro`;
  if (hint) return `${id}-dica`;
  return undefined;
}

/** Aparência comum de caixas de texto, áreas de texto e listas de seleção. */
export function controlClasses(invalid: boolean, className?: string): string {
  return cn(
    'w-full rounded-md border bg-surface px-3 text-[0.9375rem] text-ink transition-colors',
    'placeholder:text-muted/70 disabled:cursor-not-allowed disabled:opacity-60',
    invalid ? 'border-danger' : 'border-line-strong hover:border-ink/50',
    className,
  );
}

type FieldErrorProps = {
  id?: string;
  message: string;
};

export function FieldError({ id, message }: FieldErrorProps) {
  return (
    <p id={id} role="alert" className="flex items-start gap-1.5 text-[0.8125rem] leading-snug text-danger">
      <Icon name="alert" size={15} className="mt-px shrink-0" />
      <span>{message}</span>
    </p>
  );
}

type FieldProps = {
  id: string;
  label: string;
  hint?: ReactNode;
  error?: string;
  required?: boolean;
  className?: string;
  children: ReactNode;
};

export function Field({ id, label, hint, error, required, className, children }: FieldProps) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
        {required ? (
          <span className="text-danger" title="Preenchimento obrigatório">
            {' '}
            *
          </span>
        ) : null}
      </label>

      {children}

      {hint && !error ? (
        <p id={`${id}-dica`} className="text-[0.8125rem] leading-snug text-muted">
          {hint}
        </p>
      ) : null}

      {error ? <FieldError id={`${id}-erro`} message={error} /> : null}
    </div>
  );
}
