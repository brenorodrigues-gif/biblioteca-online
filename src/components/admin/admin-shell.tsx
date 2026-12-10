'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { ButtonLink } from '@/components/ui/button';
import { Icon, type IconName } from '@/components/ui/icons';
import { DEFAULT_SITE_NAME } from '@/lib/constants';
import { cn } from '@/lib/utils/cn';
import { signOutAction } from '@/modules/auth/actions';

type NavigationItem = {
  label: string;
  icon: IconName;
  href?: string;
  comingSoon?: boolean;
};

type NavigationSection = {
  label: string;
  items: NavigationItem[];
};

const NAVIGATION: NavigationSection[] = [
  {
    label: 'Painel',
    items: [{ label: 'Visão geral', href: '/admin', icon: 'dashboard' }],
  },
  {
    label: 'Conteúdo',
    items: [
      { label: 'Livros', href: '/admin/livros', icon: 'book' },
      { label: 'Autores', href: '/admin/autores', icon: 'users' },
      { label: 'Categorias', href: '/admin/categorias', icon: 'tag' },
    ],
  },
  {
    label: 'Site',
    items: [
      { label: 'Páginas', href: '/admin/paginas', icon: 'file' },
      { label: 'Configurações', href: '/admin/configuracoes', icon: 'settings' },
    ],
  },
];

function AdminNavigation({ onNavigate }: { onNavigate: () => void }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Navegação administrativa" className="space-y-7">
      {NAVIGATION.map((section) => (
        <div key={section.label}>
          <p className="mb-2 px-3 text-[0.6875rem] font-semibold tracking-[0.18em] text-muted uppercase">
            {section.label}
          </p>
          <ul className="space-y-1">
            {section.items.map((item) => {
              const active = Boolean(
                item.href &&
                  (pathname === item.href ||
                    (item.href !== '/admin' && pathname.startsWith(`${item.href}/`))),
              );

              return (
                <li key={item.label}>
                  {item.href ? (
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors',
                        active
                          ? 'border border-hairline bg-brand-soft text-brand'
                          : 'text-muted hover:bg-white/[0.035] hover:text-ink',
                      )}
                    >
                      <Icon name={item.icon} size={18} />
                      <span>{item.label}</span>
                    </Link>
                  ) : (
                    <div
                      aria-disabled="true"
                      title="Disponível em uma próxima etapa"
                      className="flex cursor-not-allowed items-center gap-3 rounded-md px-3 py-2.5 text-sm text-muted/60"
                    >
                      <Icon name={item.icon} size={18} />
                      <span className="flex-1">{item.label}</span>
                      {item.comingSoon ? (
                        <span className="rounded-sm border border-line px-1.5 py-0.5 text-[0.625rem]">
                          Em breve
                        </span>
                      ) : null}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/** Navegação persistente das telas administrativas. */
export function AdminShell({
  adminEmail,
  children,
}: {
  adminEmail: string | null;
  children: ReactNode;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="min-h-screen bg-paper text-ink md:flex">
      {menuOpen ? (
        <button
          type="button"
          aria-label="Fechar menu"
          onClick={closeMenu}
          className="fixed inset-0 z-30 bg-black/65 md:hidden"
        />
      ) : null}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-[17rem] flex-col border-r border-line bg-surface transition-transform duration-200',
          'md:sticky md:top-0 md:h-screen md:translate-x-0',
          menuOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="border-b border-line px-5 py-5">
          <Link href="/admin" onClick={closeMenu} className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-md border border-hairline bg-brand-soft text-brand">
              <Icon name="library" size={22} />
            </span>
            <span className="min-w-0">
              <span className="block truncate font-serif text-lg font-semibold text-ink">
                {DEFAULT_SITE_NAME}
              </span>
              <span className="mt-0.5 block text-[0.6875rem] tracking-[0.12em] text-muted uppercase">
                Administração
              </span>
            </span>
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-6">
          <AdminNavigation onNavigate={closeMenu} />
        </div>

        <div className="border-t border-line p-4">
          <p className="mb-3 truncate px-1 text-xs text-muted" title={adminEmail ?? undefined}>
            {adminEmail ?? 'Administrador'}
          </p>
          <form action={signOutAction}>
            <button
              type="submit"
              className="flex w-full items-center gap-2 rounded-md px-3 py-2.5 text-sm text-muted transition-colors hover:bg-danger-soft hover:text-danger"
            >
              <Icon name="logout" size={17} />
              Sair do painel
            </button>
          </form>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex h-[4.25rem] items-center justify-between gap-4 border-b border-line bg-paper/90 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
              aria-expanded={menuOpen}
              className="grid size-9 shrink-0 place-items-center rounded-md border border-line text-muted transition-colors hover:border-brand hover:text-brand md:hidden"
            >
              <Icon name={menuOpen ? 'close' : 'menu'} size={19} />
            </button>
            <span className="truncate text-sm font-medium text-ink">Área administrativa</span>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <ButtonLink href="/" variant="secondary" size="sm" target="_blank" rel="noreferrer">
              <Icon name="external" size={15} />
              <span className="hidden sm:inline">Ver biblioteca</span>
              <span className="sm:hidden">Site</span>
            </ButtonLink>
          </div>
        </header>

        <main className="px-4 py-7 sm:px-6 sm:py-8 lg:px-8 lg:py-10">{children}</main>
      </div>
    </div>
  );
}
