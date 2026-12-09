import Image from 'next/image';
import Link from 'next/link';
import { Icon } from '@/components/ui/icons';
import { cn } from '@/lib/utils/cn';
import type { SiteSettings } from '@/modules/settings/types';

type LogoSettings = Pick<SiteSettings, 'siteName' | 'logoUrl'>;

/**
 * Separa o nome em duas linhas, como na identidade visual:
 * "Biblioteca Eterna" vira "Biblioteca" e "Eterna".
 */
export function splitName(name: string): { first: string; last: string | null } {
  const words = name.split(/\s+/).filter(Boolean);
  if (words.length < 2) return { first: name, last: null };
  return { first: words.slice(0, -1).join(' '), last: words[words.length - 1] };
}

type SiteEmblemProps = {
  settings: LogoSettings;
  /** lg: cabeçalho. md: rodapé. */
  size?: 'md' | 'lg';
  className?: string;
};

/**
 * O símbolo da biblioteca: o logotipo enviado no painel.
 * Enquanto não houver logotipo, mostra um livro aberto em dourado.
 */
export function SiteEmblem({ settings, size = 'md', className }: SiteEmblemProps) {
  if (settings.logoUrl) {
    return (
      <Image
        src={settings.logoUrl}
        alt=""
        width={240}
        height={170}
        sizes="170px"
        className={cn(
          size === 'lg' ? 'h-[clamp(2.75rem,4.4vw,4.75rem)] w-auto' : 'h-9 w-auto',
          className,
        )}
      />
    );
  }

  return (
    <Icon
      name="book"
      size={size === 'lg' ? 46 : 30}
      strokeWidth={1.25}
      className={cn('shrink-0 text-brand', className)}
    />
  );
}

type SiteLogoProps = {
  settings: LogoSettings;
  className?: string;
};

/** Logotipo com o nome da biblioteca ao lado, em duas linhas. Leva para a página inicial. */
export function SiteLogo({ settings, className }: SiteLogoProps) {
  const { first, last } = splitName(settings.siteName);

  return (
    <Link href="/" className={cn('flex shrink-0 items-center gap-3 sm:gap-4', className)}>
      <SiteEmblem settings={settings} size="lg" />
      <span className="text-[clamp(1.25rem,1.45vw,1.5rem)] leading-none font-medium">
        <span className="block">{first}</span>
        {last ? <span className="block">{last}</span> : null}
      </span>
    </Link>
  );
}
