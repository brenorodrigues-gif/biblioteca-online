import Link from 'next/link';
import { cn } from '@/lib/utils/cn';

type SectionHeadingProps = {
  /** Identificador do título, para ligar a seção a ele. */
  id?: string;
  title: string;
  /** Endereço do link à direita. Sem ele, o link não aparece. */
  href?: string;
  linkLabel?: string;
  className?: string;
};

/**
 * Título de seção: o nome à esquerda, um fio dourado no meio
 * e, à direita, o link "Ver todos" com a seta.
 *
 * Dentro de um bloco <Reveal>, o fio se desenha da esquerda para a direita.
 */
export function SectionHeading({
  id,
  title,
  href,
  linkLabel = 'Ver todos',
  className,
}: SectionHeadingProps) {
  return (
    <div className={cn('flex items-end gap-[clamp(1rem,1.5vw,1.75rem)]', className)}>
      <h2 id={id} className="text-[clamp(2rem,2.5vw,2.75rem)] leading-none font-medium">
        {title}
      </h2>

      <span aria-hidden="true" className="fio fio-desenha mb-[0.9rem] flex-1" />

      {href ? (
        <Link
          href={href}
          className="seta-desliza mb-1 inline-flex items-center gap-2 text-[1.0625rem] whitespace-nowrap text-brand transition-colors hover:text-brand-strong"
        >
          {linkLabel}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            width={19}
            height={19}
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M4 12h16M14 6l6 6-6 6" />
          </svg>
        </Link>
      ) : null}
    </div>
  );
}
