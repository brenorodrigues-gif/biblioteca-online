import type { SupabaseClient } from '@supabase/supabase-js';
import { slugCandidate, slugify } from '@/lib/utils/slug';

/**
 * Encontra um endereço amigável que ainda não esteja em uso em uma tabela.
 * Se "dom-casmurro" já existir, tenta "dom-casmurro-2", "dom-casmurro-3"...
 */
export async function findFreeSlug(
  supabase: SupabaseClient,
  table: string,
  text: string,
  options: { fallback: string; excludeId?: string },
): Promise<string> {
  const base = slugify(text) || options.fallback;

  for (let attempt = 0; attempt < 30; attempt += 1) {
    const candidate = slugCandidate(base, attempt);

    let query = supabase.from(table).select('id').eq('slug', candidate);
    if (options.excludeId) query = query.neq('id', options.excludeId);

    const { data, error } = await query.limit(1);
    if (error) throw new Error(error.message);
    if (!data || data.length === 0) return candidate;
  }

  // Caso raríssimo: 30 endereços iguais. Usa um número grande no final.
  return slugCandidate(base, 1000 + (Date.now() % 90000));
}
