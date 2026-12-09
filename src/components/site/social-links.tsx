import type { ReactNode } from 'react';
import { Icon } from '@/components/ui/icons';
import { SOCIAL_NETWORKS, type SocialNetworkKey } from '@/lib/constants';
import { cn } from '@/lib/utils/cn';
import type { SiteSettings } from '@/modules/settings/types';

/** Desenhos das redes sociais. O do YouTube é preenchido; os outros, em traço fino. */
const GLYPHS: Record<SocialNetworkKey, ReactNode> = {
  youtube: (
    <path
      fill="currentColor"
      stroke="none"
      fillRule="evenodd"
      d="M21.6 7.2a2.5 2.5 0 0 0-1.76-1.77C18.25 5 12 5 12 5s-6.25 0-7.84.43A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.76 1.77C5.75 19 12 19 12 19s6.25 0 7.84-.43a2.5 2.5 0 0 0 1.76-1.77A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8ZM10 15V9l5.2 3Z"
    />
  ),
  instagram: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <path d="M17 7h.01" />
    </>
  ),
  facebook: <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />,
  tiktok: <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />,
  x: <path d="M4 4l16 16M20 4 4 20" />,
  linkedin: (
    <>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </>
  ),
};

/** Ordem em que os ícones aparecem. */
const ORDER: SocialNetworkKey[] = ['youtube', 'instagram', 'facebook', 'tiktok', 'x', 'linkedin'];

const LINK_CLASSES =
  'block text-ink/75 transition-[color,transform] duration-300 hover:-translate-y-0.5 hover:text-brand';

type SocialLinksProps = {
  settings: Pick<SiteSettings, 'socialLinks' | 'contact'>;
  className?: string;
};

/**
 * Ícones das redes sociais preenchidas no painel, mais o de e-mail.
 * Rede sem endereço cadastrado não aparece.
 */
export function SocialLinks({ settings, className }: SocialLinksProps) {
  const networks = ORDER.filter((key) => Boolean(settings.socialLinks[key]));
  const email = settings.contact.email;

  if (networks.length === 0 && !email) return null;

  return (
    <ul className={cn('flex items-center gap-6', className)}>
      {networks.map((key) => {
        const label = SOCIAL_NETWORKS.find((network) => network.key === key)?.label ?? key;

        return (
          <li key={key}>
            <a
              href={settings.socialLinks[key]}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${label} (abre em nova aba)`}
              className={LINK_CLASSES}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                width={21}
                height={21}
                fill="none"
                stroke="currentColor"
                strokeWidth={1.6}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                {GLYPHS[key]}
              </svg>
            </a>
          </li>
        );
      })}

      {email ? (
        <li>
          <a href={`mailto:${email}`} aria-label={`Enviar e-mail para ${email}`} className={LINK_CLASSES}>
            <Icon name="mail" size={21} strokeWidth={1.6} />
          </a>
        </li>
      ) : null}
    </ul>
  );
}
