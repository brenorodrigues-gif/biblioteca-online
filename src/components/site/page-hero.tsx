import type { ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

type PageHeroProps = {
  /** Texto pequeno acima do título, em maiúsculas. Exemplo: "O acervo". */
  eyebrow?: string;
  title: string;
  subtitle?: string;
  /** Conteúdo extra abaixo do subtítulo, como números do acervo. */
  children?: ReactNode;
  className?: string;
};

/**
 * Abertura das páginas internas.
 *
 * Mantém a mesma linguagem do banner da página inicial: sobrescrito dourado,
 * título serifado, um halo de luar ao fundo e um fio com losango fechando o bloco.
 */
export function PageHero({ eyebrow, title, subtitle, children, className }: PageHeroProps) {
  return (
    <section
      className={cn(
        'relative isolate overflow-hidden pt-[clamp(7rem,8.4vw,9rem)] pb-[clamp(1.75rem,2.2vw,2.5rem)]',
        className,
      )}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div
          className="absolute -top-[22rem] left-1/2 h-[38rem] w-[70rem] -translate-x-1/2 rounded-full opacity-60 blur-3xl"
          style={{
            background:
              'radial-gradient(closest-side, color-mix(in oklab, var(--accent) 34%, transparent), transparent)',
          }}
        />
      </div>

      <div className="pagina">
        <div className="max-w-4xl">
          {eyebrow ? (
            <p className="sobrescrito anima-surgir flex items-center gap-4">
              <span>{eyebrow}</span>
              <span aria-hidden="true" className="fio w-[clamp(3.5rem,6vw,6.5rem)]" />
            </p>
          ) : null}

          <h1
            className="anima-surgir mt-2 text-[clamp(2.625rem,4.6vw,4.25rem)] leading-[0.95] font-semibold"
            style={{ animationDelay: '80ms' }}
          >
            {title}
          </h1>

          {subtitle ? (
            <p
              className="anima-surgir mt-4 max-w-2xl text-[1.1875rem] leading-relaxed text-muted"
              style={{ animationDelay: '160ms' }}
            >
              {subtitle}
            </p>
          ) : null}

          {children ? (
            <div className="anima-surgir mt-6" style={{ animationDelay: '220ms' }}>
              {children}
            </div>
          ) : null}
        </div>

        <div aria-hidden="true" className="mt-[clamp(1.5rem,2.2vw,2.5rem)] flex items-center gap-3">
          <span className="fio flex-1" />
          <span className="size-1.5 rotate-45 border border-brand/70" />
          <span className="fio w-16" />
        </div>
      </div>
    </section>
  );
}
