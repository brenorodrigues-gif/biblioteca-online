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
import { getAdminForAction } from '@/modules/auth/session';
import { removeStoredFiles } from '@/modules/media/storage';
import { isUuid } from '@/modules/media/validation';
import { TABLES } from '@/types/database';
import { categorySchema } from './schema';

type StoredCategory = {
  id: string;
  slug: string;
  image_path: string | null;
};

type OrderedCategory = {
  id: string;
  display_order: number;
};

/** Criar ou editar uma categoria. */
export async function saveCategoryAction(
  _previous: ActionResult<{ id: string }> | null,
  formData: FormData,
): Promise<ActionResult<{ id: string }>> {
  const admin = await getAdminForAction();
  if (!admin) return failure(SESSION_EXPIRED_MESSAGE);

  const parsed = categorySchema.safeParse({
    id: getString(formData, 'id'),
    name: getString(formData, 'name'),
    slug: getString(formData, 'slug'),
    description: getString(formData, 'description'),
    icon: getString(formData, 'icon'),
    imagePath: getString(formData, 'imagePath'),
  });

  if (!parsed.success) {
    return failure(VALIDATION_ERROR_MESSAGE, fieldErrorsFromZod(parsed.error));
  }

  const input = parsed.data;
  const imagePath = emptyToNull(input.imagePath);
  const supabase = await createServerSupabase();

  try {
    // Categoria nova: entra no fim da lista.
    if (input.id === '') {
      const slug = await findFreeSlug(supabase, TABLES.categories, input.slug || input.name, {
        fallback: 'categoria',
      });

      const { data: lastData, error: lastError } = await supabase
        .from(TABLES.categories)
        .select('id, display_order')
        .order('display_order', { ascending: false })
        .limit(1);

      if (lastError) throw new Error(lastError.message);

      const last = ((lastData ?? []) as unknown as OrderedCategory[])[0];
      const displayOrder = last ? last.display_order + 1 : 1;

      const { data, error } = await supabase
        .from(TABLES.categories)
        .insert({
          slug,
          name: input.name,
          description: emptyToNull(input.description),
          icon: emptyToNull(input.icon),
          image_path: imagePath,
          display_order: displayOrder,
        })
        .select('id')
        .single();

      if (error) throw new Error(error.message);

      const created = data as unknown as { id: string };
      revalidatePublicSite();
      return success('Categoria criada.', { id: created.id });
    }

    // Categoria existente.
    const { data: currentData, error: currentError } = await supabase
      .from(TABLES.categories)
      .select('id, slug, image_path')
      .eq('id', input.id)
      .maybeSingle();

    if (currentError) throw new Error(currentError.message);

    const current = (currentData ?? null) as unknown as StoredCategory | null;
    if (!current) {
      return failure('Esta categoria não existe mais. Volte para a lista e tente de novo.');
    }

    const slug =
      input.slug !== '' && input.slug !== current.slug
        ? await findFreeSlug(supabase, TABLES.categories, input.slug, {
            fallback: 'categoria',
            excludeId: current.id,
          })
        : current.slug;

    const { error } = await supabase
      .from(TABLES.categories)
      .update({
        slug,
        name: input.name,
        description: emptyToNull(input.description),
        icon: emptyToNull(input.icon),
        image_path: imagePath,
      })
      .eq('id', current.id);

    if (error) throw new Error(error.message);

    if (current.image_path && current.image_path !== imagePath) {
      await removeStoredFiles(supabase, BUCKETS.site, [current.image_path]);
    }

    revalidatePublicSite();
    return success('Categoria salva.', { id: current.id });
  } catch (error) {
    console.error('[categorias] Não foi possível salvar:', error);
    return failure(GENERIC_ERROR_MESSAGE);
  }
}

/** Excluir uma categoria. Os livros dela continuam existindo, sem categoria. */
export async function deleteCategoryAction(id: string): Promise<ActionResult> {
  const admin = await getAdminForAction();
  if (!admin) return failure(SESSION_EXPIRED_MESSAGE);
  if (!isUuid(id)) return failure('Categoria inválida.');

  const supabase = await createServerSupabase();

  try {
    const { data: currentData } = await supabase
      .from(TABLES.categories)
      .select('id, slug, image_path')
      .eq('id', id)
      .maybeSingle();

    const current = (currentData ?? null) as unknown as StoredCategory | null;

    const { error } = await supabase.from(TABLES.categories).delete().eq('id', id);
    if (error) throw new Error(error.message);

    await removeStoredFiles(supabase, BUCKETS.site, [current?.image_path]);

    revalidatePublicSite();
    return success('Categoria excluída.');
  } catch (error) {
    console.error('[categorias] Não foi possível excluir:', error);
    return failure(GENERIC_ERROR_MESSAGE);
  }
}

/** Subir ou descer uma categoria na ordem de exibição. */
export async function moveCategoryAction(
  id: string,
  direction: 'up' | 'down',
): Promise<ActionResult> {
  const admin = await getAdminForAction();
  if (!admin) return failure(SESSION_EXPIRED_MESSAGE);
  if (!isUuid(id)) return failure('Categoria inválida.');

  const supabase = await createServerSupabase();

  try {
    const { data, error } = await supabase
      .from(TABLES.categories)
      .select('id, display_order')
      .order('display_order', { ascending: true })
      .order('name', { ascending: true });

    if (error) throw new Error(error.message);

    const list = (data ?? []) as unknown as OrderedCategory[];
    const index = list.findIndex((category) => category.id === id);
    const target = direction === 'up' ? index - 1 : index + 1;

    // Já está na ponta da lista: nada a fazer.
    if (index < 0 || target < 0 || target >= list.length) return success();

    const reordered = [...list];
    const moved = reordered[index];
    reordered[index] = reordered[target];
    reordered[target] = moved;

    // Renumera a lista inteira (1, 2, 3...) e grava só o que mudou.
    for (let position = 0; position < reordered.length; position += 1) {
      const category = reordered[position];
      const displayOrder = position + 1;
      if (category.display_order === displayOrder) continue;

      const { error: updateError } = await supabase
        .from(TABLES.categories)
        .update({ display_order: displayOrder })
        .eq('id', category.id);

      if (updateError) throw new Error(updateError.message);
    }

    revalidatePublicSite();
    return success();
  } catch (error) {
    console.error('[categorias] Não foi possível reordenar:', error);
    return failure(GENERIC_ERROR_MESSAGE);
  }
}
