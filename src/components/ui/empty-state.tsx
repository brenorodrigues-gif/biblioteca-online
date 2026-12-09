import type { ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';
import { Icon, type IconName } from './icons';

type EmptyStateProps = {
  icon?: IconName;
  title: string;
  description?: ReactNode;
  /** Botões ou links com o próximo passo. */
  children?: ReactNode;
  className?: string;
};

/** Mensagem para quando uma lista está vazia, com o próximo passo sugerido. */
export function EmptyState({ icon, title, description, children, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-start gap-3 rounded-lg border border-dashed border-line-strong px-6 py-10',
        className,
      )}
    >
      {icon ? <Icon name={icon} size={28} className="text-muted" /> : null}
      <h2 className="font-serif text-xl font-semibold text-ink">{title}</h2>
      {description ? (
        <p className="max-w-prose text-[0.9375rem] leading-relaxed text-muted">{description}</p>
      ) : null}
      {children ? <div className="mt-1 flex flex-wrap gap-3">{children}</div> : null}
    </div>
  );
}
