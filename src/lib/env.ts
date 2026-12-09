/**
 * Variáveis de ambiente do projeto.
 *
 * Onde ficam os valores:
 *  - no computador: arquivo .env.local, na pasta do projeto;
 *  - no site publicado: painel da Vercel, em Settings > Environment Variables.
 *
 * Nenhuma delas é secreta. O site usa apenas a chave pública do Supabase;
 * quem protege os dados são as regras de acesso do banco (RLS).
 */

const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim().replace(/\/+$/, '');

const SUPABASE_KEY = (
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  ''
).trim();

/** Diz se as variáveis do Supabase foram preenchidas. */
export function isSupabaseConfigured(): boolean {
  return /^https?:\/\//.test(SUPABASE_URL) && SUPABASE_KEY.length > 0;
}

/** Devolve o endereço e a chave pública do Supabase, ou explica o que falta. */
export function getSupabaseEnv(): { url: string; key: string } {
  if (!isSupabaseConfigured()) {
    throw new Error(
      'Configuração incompleta: preencha NEXT_PUBLIC_SUPABASE_URL e ' +
        'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY no arquivo .env.local (no computador) ' +
        'ou nas variáveis de ambiente da Vercel. O passo a passo está em docs/02-SUPABASE.md.',
    );
  }
  return { url: SUPABASE_URL, key: SUPABASE_KEY };
}

/** Endereço do Supabase, sem barra no final. Fica vazio enquanto não for configurado. */
export function getSupabaseUrl(): string {
  return SUPABASE_URL;
}

/**
 * Endereço público do site, sem barra no final.
 * Usado apenas no servidor: sitemap, metadados e links absolutos.
 */
export function getSiteUrl(): string {
  const explicit = (process.env.NEXT_PUBLIC_SITE_URL || '').trim().replace(/\/+$/, '');
  const onVercel = process.env.VERCEL === '1';
  const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL || '';

  // Proteção: se o endereço do computador (localhost) for copiado para a
  // Vercel por engano, o site usa o endereço que a própria Vercel informa.
  const explicitIsLocal = /localhost|127\.0\.0\.1/.test(explicit);

  if (/^https?:\/\//.test(explicit) && !(onVercel && explicitIsLocal)) return explicit;
  if (vercelHost) return `https://${vercelHost}`;
  return 'http://localhost:3000';
}
