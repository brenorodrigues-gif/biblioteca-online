import Link from 'next/link';
import { INSTITUTIONAL_PAGES } from '@/lib/constants';
import type { SiteSettings } from '@/modules/settings/types';
import { SiteEmblem } from './site-logo';
import { SocialLinks } from './social-links';

const LINK_CLASSES = 'text-muted transition-colors hover:text-brand';

function FooterLink({ label, url }: { label: string; url: string }) {
  // Página do próprio site.
  if (url.startsWith('/')) {
    return (
      <Link href={url} className={LINK_CLASSES}>
        {label}
      </Link>
    );
  }

  // E-mail ou telefone.
  if (url.startsWith('mailto:') || url.startsWith('tel:')) {
    return (
      <a href={url} className={LINK_CLASSES}>
        {label}
      </a>
    );
  }

  // Outro site: abre em nova aba.
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className={LINK_CLASSES}>
      {label}
    </a>
  );
}

/**
 * Rodapé compacto, como na identidade visual:
 *  - um fio dourado de ponta a ponta, com o emblema no centro;
 *  - logo abaixo, uma linha só: direitos autorais à esquerda,
 *    links institucionais no centro e redes sociais à direita.
 */
export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const year = new Date().getFullYear();

  const links = [
    ...INSTITUTIONAL_PAGES.map((page) => ({ label: page.label, url: page.path })),
    ...settings.footerLinks,
  ];

  return (
    <footer className="mt-[clamp(2.75rem,3.4vw,4.5rem)] pb-6">
      <div className="flex w-full items-center gap-[clamp(1.5rem,3vw,3.25rem)] px-[clamp(1rem,2.4vw,2.75rem)]">
        <span aria-hidden="true" className="fio flex-1" />
        <Link
          href="/"
          aria-label={`${settings.siteName}: página inicial`}
          className="transition-transform duration-300 hover:-translate-y-0.5"
        >
          <SiteEmblem settings={settings} />
        </Link>
        <span aria-hidden="true" className="fio flex-1" />
      </div>

      {settings.footerText ? (
        <p className="pagina mt-3 text-center text-[1rem] text-muted">{settings.footerText}</p>
      ) : null}

      <div className="pagina mt-1 grid items-center gap-x-8 gap-y-4 text-center text-[0.875rem] lg:grid-cols-[1fr_auto_1fr] lg:text-left">
        <p className="text-muted">
          © {year} {settings.siteName}. Todos os direitos reservados.
        </p>

        <nav aria-label="Rodapé">
          <ul className="flex flex-wrap justify-center gap-x-6 gap-y-1">
            {links.map((link) => (
              <li key={`${link.label}|${link.url}`}>
                <FooterLink label={link.label} url={link.url} />
              </li>
            ))}
          </ul>
        </nav>

        <SocialLinks settings={settings} className="justify-center lg:justify-self-end" />
      </div>
    </footer>
  );
}
