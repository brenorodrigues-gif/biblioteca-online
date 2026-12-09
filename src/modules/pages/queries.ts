import { cache } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { INSTITUTIONAL_PAGES, type InstitutionalPageSlug } from '@/lib/constants';
import { publicQuery } from '@/lib/public-query';
import { createPublicClient } from '@/lib/supabase/public';
import { createServerSupabase } from '@/lib/supabase/server';
import { requireAdmin } from '@/modules/auth/session';
import { TABLES, type PageRow } from '@/types/database';
import { mapPageRow, type InstitutionalPage } from './types';

async function fetchPageRow(
  supabase: SupabaseClient,
  slug: InstitutionalPageSlug,
): Promise<PageRow | null> {
  const { data, error } = await supabase
    .from(TABLES.pages)
    .select('*')
    .eq('slug', slug)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return (data ?? null) as unknown as PageRow | null;
}

async function loadPage(slug: InstitutionalPageSlug): Promise<InstitutionalPage> {
  return publicQuery('páginas', mapPageRow(slug, null), async () =>
    mapPageRow(slug, await fetchPageRow(createPublicClient(), slug)),
  );
}

/** Uma página institucional, para a área pública. */
export const getPage = cache(loadPage);

/** Uma página institucional, para o formulário do painel. Sempre lê direto do banco. */
export async function getPageForAdmin(slug: InstitutionalPageSlug): Promise<InstitutionalPage> {
  await requireAdmin();
  const supabase = await createServerSupabase();
  return mapPageRow(slug, await fetchPageRow(supabase, slug));
}

/** As quatro páginas institucionais, para a lista do painel. */
export async function listPagesForAdmin(): Promise<InstitutionalPage[]> {
  await requireAdmin();
  const supabase = await createServerSupabase();

  const { data, error } = await supabase.from(TABLES.pages).select('*');
  if (error) throw new Error(error.message);

  const rows = (data ?? []) as unknown as PageRow[];

  return INSTITUTIONAL_PAGES.map((page) =>
    mapPageRow(
      page.slug,
      rows.find((row) => row.slug === page.slug),
    ),
  );
}
