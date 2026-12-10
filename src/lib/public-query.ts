import { isSupabaseConfigured } from '@/lib/env';

/**
 * Proteção para as consultas da área pública.
 *
 *  - Site ainda sem banco configurado: devolve o valor reserva
 *    (uma lista vazia, por exemplo).
 *  - Falha durante a construção do site (publicação na Vercel): devolve o
 *    valor reserva, para a publicação não quebrar.
 *  - Falha com o site no ar: repassa o erro. Assim o Next.js continua
 *    mostrando a última versão boa da página, em vez de guardar uma página
 *    vazia no cache.
 */
export async function publicQuery<T>(
  label: string,
  fallback: T,
  run: () => Promise<T>,
): Promise<T> {
  if (!isSupabaseConfigured()) return fallback;

  try {
    return await run();
  } catch (error) {
    console.error(`[${label}] Falha ao consultar o banco de dados.`, error);
    if (process.env.NEXT_PHASE === 'phase-production-build') return fallback;
    throw error;
  }
}
