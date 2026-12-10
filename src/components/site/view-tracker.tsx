'use client';

import { useEffect } from 'react';
import { createBrowserSupabase } from '@/lib/supabase/client';
import { DB_FUNCTIONS } from '@/types/database';

/**
 * Soma uma visita à página de um livro.
 *
 * Conta uma vez por livro em cada sessão do navegador, então atualizar a
 * página várias vezes não infla o número. Não guarda quem visitou: o banco
 * só soma 1 ao contador do livro (função increment_book_view).
 *
 * Se algo falhar, a página continua normal. A contagem é opcional.
 */
export function ViewTracker({ slug }: { slug: string }) {
  useEffect(() => {
    const key = `visita:${slug}`;

    try {
      if (window.sessionStorage.getItem(key)) return;
      window.sessionStorage.setItem(key, '1');
    } catch {
      // Navegador sem armazenamento da sessão: conta mesmo assim.
    }

    try {
      void createBrowserSupabase()
        .rpc(DB_FUNCTIONS.incrementBookView, { p_slug: slug })
        .then(({ error }) => {
          if (error) console.warn('[visitas] Não foi possível registrar a visita:', error.message);
        });
    } catch {
      // Sem conexão com o banco: ignora.
    }
  }, [slug]);

  return null;
}
