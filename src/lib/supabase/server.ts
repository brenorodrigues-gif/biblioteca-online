import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { getSupabaseEnv } from '@/lib/env';

/**
 * Conexão COM a sessão de quem está logado, usada pelo painel no servidor
 * (páginas de /admin e ações de salvar, excluir e publicar).
 *
 * Crie uma conexão nova a cada uso: ela depende dos cookies de cada acesso.
 * Nunca use esta conexão em páginas públicas.
 */
export async function createServerSupabase() {
  const cookieStore = await cookies();
  const { url, key } = getSupabaseEnv();

  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Chamado de dentro de uma página (Server Component), que não pode
          // gravar cookies. Pode ser ignorado: src/proxy.ts renova a sessão.
        }
      },
    },
  });
}
