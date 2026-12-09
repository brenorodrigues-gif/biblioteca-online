import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { getSupabaseEnv } from '@/lib/env';

let publicClient: SupabaseClient | null = null;

/**
 * Conexão SEM login, usada pela área pública do site.
 *
 * Ela não lê nem grava cookies. Por isso as páginas públicas podem ficar em
 * cache e ser entregues a qualquer visitante. As regras do banco (RLS) fazem
 * esta conexão enxergar somente conteúdo publicado.
 */
export function createPublicClient(): SupabaseClient {
  if (publicClient) return publicClient;

  const { url, key } = getSupabaseEnv();

  publicClient = createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });

  return publicClient;
}
