import { cache } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { publicQuery } from '@/lib/public-query';
import { createPublicClient } from '@/lib/supabase/public';
import { createServerSupabase } from '@/lib/supabase/server';
import { requireAdmin } from '@/modules/auth/session';
import { TABLES, type SiteSettingsRow } from '@/types/database';
import { mapSettingsRow, type SiteSettings } from './types';

async function fetchSettingsRow(supabase: SupabaseClient): Promise<SiteSettingsRow | null> {
  const { data, error } = await supabase
    .from(TABLES.siteSettings)
    .select('*')
    .eq('id', 1)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return (data ?? null) as unknown as SiteSettingsRow | null;
}

async function loadSiteSettings(): Promise<SiteSettings> {
  return publicQuery('configurações', mapSettingsRow(null), async () =>
    mapSettingsRow(await fetchSettingsRow(createPublicClient())),
  );
}

/**
 * Configurações do site, para a área pública.
 * Mesmo chamada várias vezes na mesma página, consulta o banco uma vez só.
 */
export const getSiteSettings = cache(loadSiteSettings);

/** Configurações do site, para o formulário do painel. Sempre lê direto do banco. */
export async function getSiteSettingsForAdmin(): Promise<SiteSettings> {
  await requireAdmin();
  const supabase = await createServerSupabase();
  return mapSettingsRow(await fetchSettingsRow(supabase));
}
