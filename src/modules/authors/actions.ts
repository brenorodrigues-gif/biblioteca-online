'use server';

import {
  failure,
  fieldErrorsFromZod,
  GENERIC_ERROR_MESSAGE,
  SESSION_EXPIRED_MESSAGE,
  success,
  VALIDATION_ERROR_MESSAGE,
  type ActionResult,
} from '@/lib/action-result';
import { revalidatePublicSite } from '@/lib/cache/revalidate';
import { BUCKETS } from '@/lib/constants';
import { emptyToNull, getString } from '@/lib/form-data';
import { createServerSupabase } from '@/lib/supabase/server';
import { findFreeSlug } from '@/lib/unique-slug';
import { slugify } from '@/lib/utils/slug';
import { getAdminForAction } from '@/modules/auth/session';
import { removeStoredFiles } from '@/modules/media/storage';
import { isUuid } from '@/modules/media/validation';
import { TABLES } from '@/types/database';
import { authorNameSchema, authorSchema } from './schema';
import type { AuthorOption } from './types';

type StoredAuthor = {
  id: string;
  slug: string;
  photo_path: string | null;
};

/** Criar ou editar um autor. */
export async function saveAuthorAction(
  _previous: ActionResult<{ id: string }> | null,
  formData: FormData,
): Promise<ActionResult<{ id: string }>> {
  const admin = await getAdminForAction();
  if (!admin) return failure(SESSION_EXPIRED_MESSAGE);

  const parsed = authorSchema.safeParse({
    id: getString(formData, 'id'),
    name: getString(formData, 'name'),
    slug: getString(formData, 'slug'),
    bio: getString(formData, 'bio'),
    photoPath: getString(formData, 'photoPath'),
  });

  if (!parsed.success) {
    return failure(VALIDATION_ERROR_MESSAGE, fieldErrorsFromZod(parsed.error));
  }

  const input = parsed.data;
  const photoPath = emptyToNull(input.photoPath);
  const supabase = await createServerSupabase();

  try {
    // Autor novo.
    if (input.id === '') {
      const slug = await findFreeSlug(supabase, TABLES.authors, input.slug || input.name, {
        fallback: 'autor',
      });

      const { data, error } = await supabase
        .from(TABLES.authors)
        .insert({
          slug,
          name: input.name,
          bio: emptyToNull(input.bio),
          photo_path: photoPath,
        })
        .select('id')
        .single();

      if (error) throw new Error(error.message);

      const created = data as unknown as { id: string };
      revalidatePublicSite();
      return success('Autor cadastrado.', { id: created.id });
    }

    // Autor existente.
    const { data: currentData, error: currentError } = await supabase
      .from(TABLES.authors)
      .select('id, slug, photo_path')
      .eq('id', input.id)
      .maybeSingle();

    if (currentError) throw new Error(currentError.message);

    const current = (currentData ?? null) as unknown as StoredAuthor | null;
    if (!current) {
      return failure('Este autor não existe mais. Volte para a lista e tente de novo.');
    }

    const slug =
      input.slug !== '' && input.slug !== current.slug
        ? await findFreeSlug(supabase, TABLES.authors, input.slug, {
            fallback: 'autor',
            excludeId: current.id,
          })
        : current.slug;

    const { error } = await supabase
      .from(TABLES.authors)
      .update({
        slug,
        name: input.name,
        bio: emptyToNull(input.bio),
        photo_path: photoPath,
      })
      .eq('id', current.id);

    if (error) throw new Error(error.message);

    if (current.photo_path && current.photo_path !== photoPath) {
      await removeStoredFiles(supabase, BUCKETS.site, [current.photo_path]);
    }

    revalidatePublicSite();
    return success('Autor salvo.', { id: current.id });
  } catch (error) {
    console.error('[autores] Não foi possível salvar:', error);
    return failure(GENERIC_ERROR_MESSAGE);
  }
}

/** Excluir um autor. Os livros dele continuam existindo, sem esse autor. */
export async function deleteAuthorAction(id: string): Promise<ActionResult> {
  const admin = await getAdminForAction();
  if (!admin) return failure(SESSION_EXPIRED_MESSAGE);
  if (!isUuid(id)) return failure('Autor inválido.');

  const supabase = await createServerSupabase();

  try {
    const { data: currentData } = await supabase
      .from(TABLES.authors)
      .select('id, slug, photo_path')
      .eq('id', id)
      .maybeSingle();

    const current = (currentData ?? null) as unknown as StoredAuthor | null;

    const { error } = await supabase.from(TABLES.authors).delete().eq('id', id);
    if (error) throw new Error(error.message);

    await removeStoredFiles(supabase, BUCKETS.site, [current?.photo_path]);

    revalidatePublicSite();
    return success('Autor excluído.');
  } catch (error) {
    console.error('[autores] Não foi possível excluir:', error);
    return failure(GENERIC_ERROR_MESSAGE);
  }
}

/**
 * Cadastro rápido, feito de dentro do formulário de livros: basta o nome.
 * Se já existir um autor com o mesmo nome (sem contar acentos e maiúsculas),
 * devolve o autor existente em vez de criar outro.
 */
export async function quickCreateAuthorAction(name: string): Promise<ActionResult<AuthorOption>> {
  const admin = await getAdminForAction();
  if (!admin) return failure(SESSION_EXPIRED_MESSAGE);

  const parsed = authorNameSchema.safeParse(typeof name === 'string' ? name : '');
  if (!parsed.success) {
    return failure(parsed.error.issues[0]?.message ?? 'Informe o nome do autor.');
  }

  const cleanName = parsed.data;
  const baseSlug = slugify(cleanName) || 'autor';
  const supabase = await createServerSupabase();

  try {
    const { data: sameData, error: sameError } = await supabase
      .from(TABLES.authors)
      .select('id, name')
      .eq('slug', baseSlug)
      .maybeSingle();

    if (sameError) throw new Error(sameError.message);

    const same = (sameData ?? null) as unknown as AuthorOption | null;
    if (same) return success('Este autor já estava cadastrado.', same);

    const { data, error } = await supabase
      .from(TABLES.authors)
      .insert({ slug: baseSlug, name: cleanName })
      .select('id, name')
      .single();

    if (error) throw new Error(error.message);

    return success('Autor cadastrado.', data as unknown as AuthorOption);
  } catch (error) {
    console.error('[autores] Não foi possível cadastrar:', error);
    return failure(GENERIC_ERROR_MESSAGE);
  }
}
