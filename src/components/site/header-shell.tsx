'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

/**
 * Moldura do cabeçalho. Ele acompanha a rolagem da página.
 *
 *  - Na página inicial, no topo: transparente, por cima do banner.
 *  - Depois de rolar um pouco: fundo escuro desfocado e altura menor.
 *  - Nas outras páginas: sempre com o fundo escuro.
 *
 * A aparência de cada estado está em globals.css (classe "cabecalho").
 */
export function HeaderShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const overBanner = pathname === '/';
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      data-solido={scrolled || !overBanner}
      data-rolou={scrolled}
      className={cn('cabecalho top-0 z-40 w-full', overBanner ? 'fixed inset-x-0' : 'sticky')}
    >
      {children}
    </header>
  );
}
