import { createBrowserClient } from '@supabase/ssr';
import { getSupabaseEnv } from '@/lib/env';

/**
 * Conexão usada no navegador do administrador.
 * Serve para enviar imagens direto ao armazenamento do Supabase,
 * sem passar pelo servidor do site.
 */
export function createBrowserSupabase() {
  const { url, key } = getSupabaseEnv();
  return createBrowserClient(url, key);
}
