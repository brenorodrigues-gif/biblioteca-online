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
import { emptyToNull, getRawString, getString } from '@/lib/form-data';
import { parseRichTextInput } from '@/lib/rich-text';
import { createServerSupabase } from '@/lib/supabase/server';
import { getAdminForAction } from '@/modules/auth/session';
import { TABLES } from '@/types/database';
import { MAX_PAGE_CONTENT_LENGTH, pageSchema } from './schema';

/** Salvar o título e o texto de uma página institucional. */
export async function savePageAction(
  _previous: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const admin = await getAdminForAction();
  if (!admin) return failure(SESSION_EXPIRED_MESSAGE);

  const parsed = pageSchema.safeParse({
    slug: getString(formData, 'slug'),
    title: getString(formData, 'title'),
    seoDescription: getString(formData, 'seoDescription'),
  });

  if (!parsed.success) {
    return failure(VALIDATION_ERROR_MESSAGE, fieldErrorsFromZod(parsed.error));
  }

  const rawContent = getRawString(formData, 'content');

  if (rawContent.length > MAX_PAGE_CONTENT_LENGTH) {
    return failure(VALIDATION_ERROR_MESSAGE, {
      content: 'O texto ficou longo demais. Reduza o texto e salve de novo.',
    });
  }

  // Mantém só os blocos e as formatações permitidos.
  const content = parseRichTextInput(rawContent);

  const supabase = await createServerSupabase();

  const { error } = await supabase.from(TABLES.pages).upsert({
    slug: parsed.data.slug,
    title: parsed.data.title,
    seo_description: emptyToNull(parsed.data.seoDescription),
    content,
  });

  if (error) {
    console.error('[páginas] Não foi possível salvar:', error.message);
    return failure(GENERIC_ERROR_MESSAGE);
  }

  revalidatePublicSite();
  return success('Página salva.');
}
