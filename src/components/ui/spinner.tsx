import { cn } from '@/lib/utils/cn';

type SpinnerProps = {
  size?: number;
  /** Texto lido por leitores de tela. */
  label?: string;
  className?: string;
};

/** Indicador de "carregando". */
export function Spinner({ size = 18, label = 'Carregando', className }: SpinnerProps) {
  return (
    <span role="status" className={cn('inline-flex items-center', className)}>
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        fill="none"
        className="animate-spin"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
        <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <span className="sr-only">{label}</span>
    </span>
  );
}
