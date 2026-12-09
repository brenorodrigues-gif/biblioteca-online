import type { SiteSettings } from '@/modules/settings/types';
import { HeaderShell } from './header-shell';
import { MobileMenu } from './mobile-menu';
import { NavLinks } from './nav-links';
import { SearchForm } from './search-form';
import { SiteLogo } from './site-logo';

/**
 * Cabeçalho do site: logotipo à esquerda, menu no centro da página
 * e busca à direita. Em telas pequenas, o menu e a busca vão para um botão.
 */
export function SiteHeader({ settings }: { settings: SiteSettings }) {
  return (
    <HeaderShell>
      <div className="pagina cabecalho-barra grid grid-cols-[1fr_auto_1fr] items-center gap-4">
        <SiteLogo settings={settings} className="justify-self-start" />

        <nav aria-label="Principal" className="hidden lg:block">
          <NavLinks />
        </nav>

        <div className="col-start-3 flex items-center gap-3 justify-self-end">
          <SearchForm
            id="busca-topo"
            className="hidden w-[clamp(12rem,14.4vw,15rem)] transition-[width] duration-300 focus-within:w-[clamp(14rem,18vw,19rem)] md:block"
          />
          <MobileMenu />
        </div>
      </div>
    </HeaderShell>
  );
}
