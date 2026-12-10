'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

type RevealProps = {
  children: ReactNode;
  /**
   * self: o bloco inteiro surge de uma vez.
   * children: os itens marcados com a classe "revelar-item" surgem em sequência.
   */
  mode?: 'self' | 'children';
  className?: string;
};

type RevealState = 'inicial' | 'oculto' | 'visivel';

/**
 * Faz uma seção surgir quando entra na tela.
 *
 * O conteúdo já chega visível na página. Só é escondido, por um instante,
 * o que ainda está abaixo da área visível; por isso nada pisca ao carregar,
 * e o site funciona normalmente mesmo sem animações.
 */
export function Reveal({ children, mode = 'self', className }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<RevealState>('inicial');

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (!('IntersectionObserver' in window)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    // O que já está na tela fica como está.
    if (element.getBoundingClientRect().top < window.innerHeight * 0.9) return;

    setState('oculto');

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setState('visivel');
          observer.disconnect();
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.05 },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} data-revelar={state} className={cn(mode === 'self' && 'revelar', className)}>
      {children}
    </div>
  );
}
