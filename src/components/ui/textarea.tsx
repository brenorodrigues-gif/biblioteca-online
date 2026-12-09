import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';
import { controlClasses, describedBy, Field, fieldId } from './field';

type TextareaProps = ComponentProps<'textarea'> & {
  invalid?: boolean;
};

/** Área de texto simples, sem rótulo. */
export function Textarea({ invalid = false, className, rows = 4, ...props }: TextareaProps) {
  return (
    <textarea
      rows={rows}
      className={controlClasses(invalid, cn('min-h-24 py-2.5 leading-relaxed', className))}
      aria-invalid={invalid || undefined}
      {...props}
    />
  );
}

type TextAreaFieldProps = Omit<TextareaProps, 'id' | 'invalid' | 'required'> & {
  name: string;
  label: string;
  hint?: ReactNode;
  error?: string;
  required?: boolean;
  fieldClassName?: string;
};

/** Área de texto completa: rótulo, campo, dica e erro. */
export function TextAreaField({
  name,
  label,
  hint,
  error,
  required,
  fieldClassName,
  ...props
}: TextAreaFieldProps) {
  const id = fieldId(name);

  return (
    <Field
      id={id}
      label={label}
      hint={hint}
      error={error}
      required={required}
      className={fieldClassName}
    >
      <Textarea
        id={id}
        name={name}
        invalid={Boolean(error)}
        aria-required={required || undefined}
        aria-describedby={describedBy(id, hint, error)}
        {...props}
      />
    </Field>
  );
}
