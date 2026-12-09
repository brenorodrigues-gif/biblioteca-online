import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';
import { controlClasses, describedBy, Field, fieldId } from './field';

type InputProps = ComponentProps<'input'> & {
  invalid?: boolean;
};

/** Caixa de texto simples, sem rótulo. */
export function Input({ invalid = false, className, ...props }: InputProps) {
  return (
    <input
      className={controlClasses(invalid, cn('h-11', className))}
      aria-invalid={invalid || undefined}
      {...props}
    />
  );
}

type TextFieldProps = Omit<InputProps, 'id' | 'invalid' | 'required'> & {
  name: string;
  label: string;
  hint?: ReactNode;
  error?: string;
  required?: boolean;
  fieldClassName?: string;
};

/** Caixa de texto completa: rótulo, campo, dica e erro. */
export function TextField({
  name,
  label,
  hint,
  error,
  required,
  fieldClassName,
  ...props
}: TextFieldProps) {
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
      <Input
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
