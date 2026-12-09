import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

type SwitchProps = Omit<ComponentProps<'input'>, 'type' | 'className'> & {
  name: string;
  label: string;
  description?: ReactNode;
  className?: string;
};

/**
 * Chave de ligar e desligar. Exemplo: "Destacar na página inicial".
 * Por baixo é uma caixa de seleção comum, então funciona com teclado
 * e com leitores de tela.
 */
export function Switch({ name, label, description, className, ...props }: SwitchProps) {
  return (
    <label className={cn('flex cursor-pointer items-start gap-3', className)}>
      <input type="checkbox" name={name} className="peer sr-only" {...props} />

      <span
        aria-hidden="true"
        className={cn(
          'relative mt-0.5 h-6 w-11 shrink-0 rounded-full bg-line-strong transition-colors',
          'peer-checked:bg-brand peer-disabled:opacity-50',
          'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand',
          "after:absolute after:left-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-white after:shadow after:transition-transform after:content-['']",
          'peer-checked:after:translate-x-5',
        )}
      />

      <span className="flex flex-col">
        <span className="text-sm font-medium text-ink">{label}</span>
        {description ? (
          <span className="text-[0.8125rem] leading-snug text-muted">{description}</span>
        ) : null}
      </span>
    </label>
  );
}
