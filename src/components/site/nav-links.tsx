'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils/cn';

/** Itens do menu principal, na ordem em que aparecem. */
const MAIN_NAV = [
  { href: '/', label: 'Início' },
  { href: '/livros', label: 'Catálogo' },
  { href: '/categorias', label: 'Categorias' },
  { href: '/sobre', label: 'Sobre' },
  { href: '/contato', label: 'Contato' },
] as const;

function isActive(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}

type NavLinksProps = {
  /** Horizontal no cabeçalho; vertical no menu do celular. */
  orientation?: 'horizontal' | 'vertical';
  /** Chamado ao clicar em um item. Usado para fechar o menu do celular. */
  onNavigate?: () => void;
};

/**
 * Menu principal. O item da página atual tem um fio dourado embaixo;
 * nos outros, o fio cresce ao passar o mouse (classe "menu-link").
 */
export function NavLinks({ orientation = 'horizontal', onNavigate }: NavLinksProps) {
  const pathname = usePathname();

  return (
    <ul
      className={cn(
        orientation === 'horizontal'
          ? 'flex items-center gap-[clamp(0.75rem,1.85vw,2rem)] text-[clamp(1.0625rem,1.08vw,1.1875rem)]'
          : 'flex flex-col items-start gap-3 text-[1.375rem]',
      )}
    >
      {MAIN_NAV.map((item) => {
        const active = isActive(pathname, item.href);

        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? 'page' : undefined}
              className="menu-link inline-block px-2.5 py-2 transition-colors hover:text-brand"
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
