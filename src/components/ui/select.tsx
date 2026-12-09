import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';
import { controlClasses, describedBy, Field, fieldId } from './field';

export type SelectOption = {
  value: string;
  label: string;
};

type SelectProps = Omit<ComponentProps<'select'>, 'children'> & {
  invalid?: boolean;
  options: readonly SelectOption[];
  /** Texto da opção vazia. Exemplo: "Sem categoria". */
  placeholder?: string;
};

/** Lista de seleção simples, sem rótulo. */
export function Select({ invalid = false, options, placeholder, className, ...props }: SelectProps) {
  return (
    <select
      className={controlClasses(invalid, cn('h-11', className))}
      aria-invalid={invalid || undefined}
      {...props}
    >
      {placeholder !== undefined ? <option value="">{placeholder}</option> : null}
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

type SelectFieldProps = Omit<SelectProps, 'id' | 'invalid' | 'required'> & {
  name: string;
  label: string;
  hint?: ReactNode;
  error?: string;
  required?: boolean;
  fieldClassName?: string;
};

/** Lista de seleção completa: rótulo, campo, dica e erro. */
export function SelectField({
  name,
  label,
  hint,
  error,
  required,
  fieldClassName,
  ...props
}: SelectFieldProps) {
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
      <Select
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
