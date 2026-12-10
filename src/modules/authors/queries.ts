import { cache } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { publicQuery } from '@/lib/public-query';
import { createPublicClient } from '@/lib/supabase/public';
import { createServerSupabase } from '@/lib/supabase/server';
import { isValidSlug } from '@/lib/utils/slug';
import { requireAdmin } from '@/modules/auth/session';
import { isUuid } from '@/modules/media/validation';
import { TABLES } from '@/types/database';
import {
  AUTHOR_SELECT,
  mapAuthorRow,
  type Author,
  type AuthorOption,
  type AuthorRowWithCount,
} from './types';

async function fetchAuthors(supabase: SupabaseClient): Promise<Author[]> {
  const { data, error } = await supabase
    .from(TABLES.authors)
    .select(AUTHOR_SELECT)
    .order('name', { ascending: true })
    .limit(1000);

  if (error) throw new Error(error.message);
  return ((data ?? []) as unknown as AuthorRowWithCount[]).map(mapAuthorRow);
}

async function loadAuthorsWithBooks(): Promise<Author[]> {
  return publicQuery('autores', [], async () => {
    const authors = await fetchAuthors(createPublicClient());
    return authors.filter((author) => author.bookCount > 0);
  });
}

/** Autores que têm pelo menos um livro publicado. Usado no filtro do catálogo. */
export const getAuthorsWithBooks = cache(loadAuthorsWithBooks);

/** Um autor pelo endereço. Devolve null quando não existe. */
export async function getAuthorBySlug(slug: string): Promise<Author | null> {
  if (!isValidSlug(slug)) return null;

  return publicQuery('autores', null, async () => {
    const { data, error } = await createPublicClient()
      .from(TABLES.authors)
      .select(AUTHOR_SELECT)
      .eq('slug', slug)
      .maybeSingle();

    if (error) throw new Error(error.message);
    return data ? mapAuthorRow(data as unknown as AuthorRowWithCount) : null;
  });
}

/** Todos os autores, para a lista do painel. */
export async function listAuthorsForAdmin(): Promise<Author[]> {
  await requireAdmin();
  const supabase = await createServerSupabase();
  return fetchAuthors(supabase);
}

/** Um autor, para o formulário do painel. */
export async function getAuthorForAdmin(id: string): Promise<Author | null> {
  await requireAdmin();
  if (!isUuid(id)) return null;

  const supabase = await createServerSupabase();

  const { data, error } = await supabase
    .from(TABLES.authors)
    .select(AUTHOR_SELECT)
    .eq('id', id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? mapAuthorRow(data as unknown as AuthorRowWithCount) : null;
}

/** Autores para o seletor do formulário de livros. */
export async function listAuthorOptions(): Promise<AuthorOption[]> {
  const authors = await listAuthorsForAdmin();
  return authors.map((author) => ({ id: author.id, name: author.name }));
}
