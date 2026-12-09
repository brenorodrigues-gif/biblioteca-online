import { cache } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { publicQuery } from '@/lib/public-query';
import { createPublicClient } from '@/lib/supabase/public';
import { createServerSupabase } from '@/lib/supabase/server';
import { requireAdmin } from '@/modules/auth/session';
import { isUuid } from '@/modules/media/validation';
import { TABLES } from '@/types/database';
import {
  CATEGORY_SELECT,
  mapCategoryRow,
  type Category,
  type CategoryOption,
  type CategoryRowWithCount,
} from './types';

async function fetchCategories(supabase: SupabaseClient): Promise<Category[]> {
  const { data, error } = await supabase
    .from(TABLES.categories)
    .select(CATEGORY_SELECT)
    .order('display_order', { ascending: true })
    .order('name', { ascending: true });

  if (error) throw new Error(error.message);
  return ((data ?? []) as unknown as CategoryRowWithCount[]).map(mapCategoryRow);
}

async function loadCategories(): Promise<Category[]> {
  return publicQuery('categorias', [], () => fetchCategories(createPublicClient()));
}

/** Todas as categorias, na ordem definida no painel. Para a área pública. */
export const getCategories = cache(loadCategories);

/** Uma categoria pelo endereço. Devolve null quando não existe. */
export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const categories = await getCategories();
  return categories.find((category) => category.slug === slug) ?? null;
}

/** Todas as categorias, para a lista do painel. */
export async function listCategoriesForAdmin(): Promise<Category[]> {
  await requireAdmin();
  const supabase = await createServerSupabase();
  return fetchCategories(supabase);
}

/** Uma categoria, para o formulário do painel. */
export async function getCategoryForAdmin(id: string): Promise<Category | null> {
  await requireAdmin();
  if (!isUuid(id)) return null;

  const supabase = await createServerSupabase();

  const { data, error } = await supabase
    .from(TABLES.categories)
    .select(CATEGORY_SELECT)
    .eq('id', id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? mapCategoryRow(data as unknown as CategoryRowWithCount) : null;
}

/** Categorias para a lista de seleção do formulário de livros. */
export async function listCategoryOptions(): Promise<CategoryOption[]> {
  const categories = await listCategoriesForAdmin();
  return categories.map((category) => ({ id: category.id, name: category.name }));
}
