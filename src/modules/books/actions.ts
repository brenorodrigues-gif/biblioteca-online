'use server';

import type { SupabaseClient } from '@supabase/supabase-js';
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
import { BUCKETS, GALLERY_MAX_IMAGES, type BookStatus } from '@/lib/constants';
import { emptyToNull, getBoolean, getJson, getRawString, getString } from '@/lib/form-data';
import { parseRichTextInput } from '@/lib/rich-text';
import { createServerSupabase } from '@/lib/supabase/server';
import { findFreeSlug } from '@/lib/unique-slug';
import { getAdminForAction } from '@/modules/auth/session';
import { removeStoredFiles } from '@/modules/media/storage';
import { belongsToBook, bookImagePath, isUuid } from '@/modules/media/validation';
import { TABLES, type BookImageRow, type BookRow } from '@/types/database';
import { bookSchema, MAX_BOOK_DESCRIPTION_LENGTH, type BookInput } from './schema';
import type { SavedBook } from './types';

// ---------------------------------------------------------------------------
// Apoio (uso interno deste arquivo)
// ---------------------------------------------------------------------------

type ImageInput = BookInput['images'][number];

type PreparedImage = ImageInput & { sortOrder: number };

type OrderRow = {
  id: string;
  display_order: number;
};

const BOOK_NOT_FOUND = 'Este livro não existe mais. Volte para a lista e tente de novo.';

function isMissingDocumentsTable(error: { code?: string; message?: string }): boolean {
  return error.code === '42P01' || error.code === 'PGRST205' || /book_documents.*(not found|does not exist)/i.test(error.message ?? '');
}

/** Descarta linhas vazias das informações extras antes de validar. */
function cleanExtraInfo(value: unknown): unknown[] {
  if (!Array.isArray(value)) return [];

  return value.filter((item) => {
    if (typeof item !== 'object' || item === null) return false;
    const record = item as Record<string, unknown>;
    const label = typeof record.label === 'string' ? record.label.trim() : '';
    const text = typeof record.value === 'string' ? record.value.trim() : '';
    return label !== '' || text !== '';
  });
}

/**
 * Confere a lista de imagens enviada pelo formulário:
 *  - só entram imagens guardadas na pasta deste livro;
 *  - capa, contracapa, lombada e orelhas aceitam uma imagem cada;
 *  - a galeria respeita o limite e a ordem em que as imagens foram enviadas.
 */
function prepareImages(images: ImageInput[], bookId: string): PreparedImage[] {
  const prepared: PreparedImage[] = [];
  const usedPaths = new Set<string>();
  const usedSingleKinds = new Set<string>();
  let galleryCount = 0;

  for (const image of images) {
    if (!belongsToBook(image.storagePath, bookId)) continue;
    if (usedPaths.has(image.storagePath)) continue;

    if (image.kind === 'gallery') {
      if (galleryCount >= GALLERY_MAX_IMAGES) continue;
      galleryCount += 1;
      prepared.push({ ...image, sortOrder: galleryCount });
    } else {
      if (usedSingleKinds.has(image.kind)) continue;
      usedSingleKinds.add(image.kind);
      prepared.push({ ...image, sortOrder: 0 });
    }

    usedPaths.add(image.storagePath);
  }

  return prepared;
}

/** Posição que coloca um livro novo no início do catálogo. */
async function firstPosition(supabase: SupabaseClient): Promise<number> {
  const { data, error } = await supabase
    .from(TABLES.books)
    .select('id, display_order')
    .order('display_order', { ascending: true })
    .limit(1);

  if (error) throw new Error(error.message);

  const first = ((data ?? []) as unknown as OrderRow[])[0];
  return first ? first.display_order - 1 : 0;
}

async function setPosition(supabase: SupabaseClient, id: string, position: number): Promise<void> {
  const { error } = await supabase
    .from(TABLES.books)
    .update({ display_order: position })
    .eq('id', id);

  if (error) throw new Error(error.message);
}

/** Grava os autores do livro, na ordem escolhida no formulário. */
async function syncAuthors(
  supabase: SupabaseClient,
  bookId: string,
  authorIds: string[],
): Promise<void> {
  const unique = Array.from(new Set(authorIds));

  const { error: deleteError } = await supabase
    .from(TABLES.bookAuthors)
    .delete()
    .eq('book_id', bookId);

  if (deleteError) throw new Error(deleteError.message);
  if (unique.length === 0) return;

  const { error } = await supabase.from(TABLES.bookAuthors).insert(
    unique.map((authorId, index) => ({
      book_id: bookId,
      author_id: authorId,
      sort_order: index,
    })),
  );

  if (error) throw new Error(error.message);
}

/**
 * Deixa as imagens do banco iguais às do formulário.
 * Devolve os arquivos que saíram do livro, para serem apagados do armazenamento.
 */
async function syncImages(
  supabase: SupabaseClient,
  bookId: string,
  images: PreparedImage[],
): Promise<string[]> {
  const { data, error } = await supabase
    .from(TABLES.bookImages)
    .select('id, storage_path')
    .eq('book_id', bookId);

  if (error) throw new Error(error.message);

  const existing = (data ?? []) as unknown as Array<Pick<BookImageRow, 'id' | 'storage_path'>>;
  const wantedPaths = new Set(images.map((image) => image.storagePath));
  const removed = existing.filter((row) => !wantedPaths.has(row.storage_path));

  // Primeiro apaga: uma capa nova só entra depois que a antiga sai.
  if (removed.length > 0) {
    const { error: deleteError } = await supabase
      .from(TABLES.bookImages)
      .delete()
      .in(
        'id',
        removed.map((row) => row.id),
      );

    if (deleteError) throw new Error(deleteError.message);
  }

  if (images.length > 0) {
    const { error: upsertError } = await supabase.from(TABLES.bookImages).upsert(
      images.map((image) => ({
        book_id: bookId,
        kind: image.kind,
        storage_path: image.storagePath,
        alt_text: emptyToNull(image.altText),
        width: image.width,
        height: image.height,
        sort_order: image.sortOrder,
      })),
      { onConflict: 'storage_path' },
    );

    if (upsertError) throw new Error(upsertError.message);
  }

  return removed.map((row) => row.storage_path);
}

// ---------------------------------------------------------------------------
// Salvar
// ---------------------------------------------------------------------------

/**
 * Criar ou editar um livro.
 * O botão clicado define a situação: "Salvar rascunho" ou "Publicar".
 */
export async function saveBookAction(
  _previous: ActionResult<SavedBook> | null,
  formData: FormData,
): Promise<ActionResult<SavedBook>> {
  const admin = await getAdminForAction();
  if (!admin) return failure(SESSION_EXPIRED_MESSAGE);

  const rawDescription = getRawString(formData, 'description');

  if (rawDescription.length > MAX_BOOK_DESCRIPTION_LENGTH) {
    return failure(VALIDATION_ERROR_MESSAGE, {
      description: 'A descrição ficou longa demais. Reduza o texto e salve de novo.',
    });
  }

  const parsed = bookSchema.safeParse({
    id: getString(formData, 'id'),
    title: getString(formData, 'title'),
    subtitle: getString(formData, 'subtitle'),
    synopsis: getString(formData, 'synopsis'),
    slug: getString(formData, 'slug'),
    categoryId: getString(formData, 'categoryId'),
    genre: getString(formData, 'genre'),
    publisher: getString(formData, 'publisher'),
    publicationYear: getString(formData, 'publicationYear'),
    pageCount: getString(formData, 'pageCount'),
    language: getString(formData, 'language'),
    format: getString(formData, 'format'),
    isbn: getString(formData, 'isbn'),
    edition: getString(formData, 'edition'),
    dimensions: getString(formData, 'dimensions'),
    status: getString(formData, 'status'),
    isFeatured: getBoolean(formData, 'isFeatured'),
    isNewRelease: getBoolean(formData, 'isNewRelease'),
    seoTitle: getString(formData, 'seoTitle'),
    seoDescription: getString(formData, 'seoDescription'),
    authorIds: getJson(formData, 'authorIds') ?? [],
    extraInfo: cleanExtraInfo(getJson(formData, 'extraInfo')),
    images: getJson(formData, 'images') ?? [],
  });

  if (!parsed.success) {
    return failure(VALIDATION_ERROR_MESSAGE, fieldErrorsFromZod(parsed.error));
  }

  const input = parsed.data;
  const description = parseRichTextInput(rawDescription);
  const images = prepareImages(input.images, input.id);
  const supabase = await createServerSupabase();

  try {
    const { data: existingData, error: existingError } = await supabase
      .from(TABLES.books)
      .select('id, slug')
      .eq('id', input.id)
      .maybeSingle();

    if (existingError) throw new Error(existingError.message);

    const existing = (existingData ?? null) as unknown as SavedBook | null;

    let slug: string;
    if (!existing) {
      slug = await findFreeSlug(supabase, TABLES.books, input.slug || input.title, {
        fallback: 'livro',
      });
    } else if (input.slug !== '' && input.slug !== existing.slug) {
      slug = await findFreeSlug(supabase, TABLES.books, input.slug, {
        fallback: 'livro',
        excludeId: existing.id,
      });
    } else {
      slug = existing.slug;
    }

    const values = {
      slug,
      title: input.title,
      subtitle: emptyToNull(input.subtitle),
      synopsis: emptyToNull(input.synopsis),
      description,
      category_id: emptyToNull(input.categoryId),
      genre: emptyToNull(input.genre),
      publisher: emptyToNull(input.publisher),
      publication_year: input.publicationYear,
      page_count: input.pageCount,
      language: emptyToNull(input.language),
      format: emptyToNull(input.format),
      isbn: emptyToNull(input.isbn),
      edition: emptyToNull(input.edition),
      dimensions: emptyToNull(input.dimensions),
      extra_info: input.extraInfo,
      status: input.status,
      is_featured: input.isFeatured,
      is_new_release: input.isNewRelease,
      seo_title: emptyToNull(input.seoTitle),
      seo_description: emptyToNull(input.seoDescription),
    };

    if (existing) {
      const { error } = await supabase.from(TABLES.books).update(values).eq('id', existing.id);
      if (error) throw new Error(error.message);
    } else {
      const displayOrder = await firstPosition(supabase);
      const { error } = await supabase
        .from(TABLES.books)
        .insert({ id: input.id, ...values, display_order: displayOrder });
      if (error) throw new Error(error.message);
    }

    await syncAuthors(supabase, input.id, input.authorIds);
    const removedPaths = await syncImages(supabase, input.id, images);
    await removeStoredFiles(supabase, BUCKETS.books, removedPaths);

    revalidatePublicSite();

    return success(
      input.status === 'published' ? 'Livro salvo e publicado.' : 'Livro salvo como rascunho.',
      { id: input.id, slug },
    );
  } catch (error) {
    console.error('[livros] Não foi possível salvar:', error);
    return failure(GENERIC_ERROR_MESSAGE);
  }
}

// ---------------------------------------------------------------------------
// Excluir
// ---------------------------------------------------------------------------

/** Excluir um livro, com suas imagens. Não tem volta. */
export async function deleteBookAction(id: string): Promise<ActionResult> {
  const admin = await getAdminForAction();
  if (!admin) return failure(SESSION_EXPIRED_MESSAGE);
  if (!isUuid(id)) return failure('Livro inválido.');

  const supabase = await createServerSupabase();

  try {
    const [imageResult, pdfResult] = await Promise.all([
      supabase
        .from(TABLES.bookImages)
        .select('id, storage_path')
        .eq('book_id', id),
      supabase
        .from(TABLES.bookDocuments)
        .select('storage_path')
        .eq('book_id', id)
        .maybeSingle(),
    ]);

    if (imageResult.error) throw new Error(imageResult.error.message);
    if (pdfResult.error && !isMissingDocumentsTable(pdfResult.error)) {
      throw new Error(pdfResult.error.message);
    }

    const images = (imageResult.data ?? []) as unknown as Array<Pick<BookImageRow, 'storage_path'>>;
    const pdfPath = (pdfResult.data as { storage_path?: string } | null)?.storage_path;

    // Apagar o livro apaga tambem as ligacoes e os arquivos associados.
    const { error } = await supabase.from(TABLES.books).delete().eq('id', id);
    if (error) throw new Error(error.message);

    await Promise.all([
      removeStoredFiles(
        supabase,
        BUCKETS.books,
        images.map((image) => image.storage_path),
      ),
      removeStoredFiles(supabase, BUCKETS.pdfs, [pdfPath]),
    ]);

    revalidatePublicSite();
    return success('Livro excluído.');
  } catch (error) {
    console.error('[livros] Não foi possível excluir:', error);
    return failure(GENERIC_ERROR_MESSAGE);
  }
}

// ---------------------------------------------------------------------------
// Duplicar
// ---------------------------------------------------------------------------

/**
 * Duplicar um livro. A cópia nasce como rascunho, com "(cópia)" no título,
 * os mesmos autores e cópias das mesmas imagens.
 */
export async function duplicateBookAction(id: string): Promise<ActionResult<SavedBook>> {
  const admin = await getAdminForAction();
  if (!admin) return failure(SESSION_EXPIRED_MESSAGE);
  if (!isUuid(id)) return failure('Livro inválido.');

  const supabase = await createServerSupabase();

  try {
    const { data: sourceData, error: sourceError } = await supabase
      .from(TABLES.books)
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (sourceError) throw new Error(sourceError.message);

    const source = (sourceData ?? null) as unknown as BookRow | null;
    if (!source) return failure(BOOK_NOT_FOUND);

    const newId = crypto.randomUUID();
    const slug = await findFreeSlug(supabase, TABLES.books, `${source.slug}-copia`, {
      fallback: 'livro',
    });
    const displayOrder = await firstPosition(supabase);

    const { error: insertError } = await supabase.from(TABLES.books).insert({
      id: newId,
      slug,
      title: `${source.title} (cópia)`.slice(0, 300),
      subtitle: source.subtitle,
      synopsis: source.synopsis,
      description: source.description,
      category_id: source.category_id,
      genre: source.genre,
      publisher: source.publisher,
      publication_year: source.publication_year,
      page_count: source.page_count,
      language: source.language,
      format: source.format,
      isbn: source.isbn,
      edition: source.edition,
      dimensions: source.dimensions,
      extra_info: source.extra_info,
      status: 'draft',
      is_featured: false,
      is_new_release: source.is_new_release,
      display_order: displayOrder,
      seo_title: source.seo_title,
      seo_description: source.seo_description,
    });

    if (insertError) throw new Error(insertError.message);

    // Autores.
    const { data: authorData, error: authorError } = await supabase
      .from(TABLES.bookAuthors)
      .select('author_id, sort_order')
      .eq('book_id', id);

    if (authorError) throw new Error(authorError.message);

    const authors = (authorData ?? []) as unknown as Array<{
      author_id: string;
      sort_order: number;
    }>;

    if (authors.length > 0) {
      const { error } = await supabase.from(TABLES.bookAuthors).insert(
        authors.map((author) => ({
          book_id: newId,
          author_id: author.author_id,
          sort_order: author.sort_order,
        })),
      );
      if (error) throw new Error(error.message);
    }

    // Imagens: cada arquivo é copiado para a pasta do livro novo.
    // Se uma cópia falhar, a duplicata apenas fica sem aquela imagem.
    const { data: imageData } = await supabase
      .from(TABLES.bookImages)
      .select('*')
      .eq('book_id', id);

    const sourceImages = (imageData ?? []) as unknown as BookImageRow[];
    const copiedImages: Array<Record<string, unknown>> = [];

    for (const image of sourceImages) {
      const extension = image.storage_path.split('.').pop() || 'webp';
      const newPath = bookImagePath(newId, image.kind, extension);

      const { error: copyError } = await supabase.storage
        .from(BUCKETS.books)
        .copy(image.storage_path, newPath);

      if (copyError) continue;

      copiedImages.push({
        book_id: newId,
        kind: image.kind,
        storage_path: newPath,
        alt_text: image.alt_text,
        width: image.width,
        height: image.height,
        sort_order: image.sort_order,
      });
    }

    if (copiedImages.length > 0) {
      const { error } = await supabase.from(TABLES.bookImages).insert(copiedImages);
      if (error) console.error('[livros] Imagens da cópia não foram registradas:', error.message);
    }

    revalidatePublicSite();
    return success('Livro duplicado. A cópia está em rascunho.', { id: newId, slug });
  } catch (error) {
    console.error('[livros] Não foi possível duplicar:', error);
    return failure(GENERIC_ERROR_MESSAGE);
  }
}

// ---------------------------------------------------------------------------
// Ações rápidas da lista
// ---------------------------------------------------------------------------

/** Publicar ou voltar para rascunho, direto da lista. */
export async function setBookStatusAction(id: string, status: BookStatus): Promise<ActionResult> {
  const admin = await getAdminForAction();
  if (!admin) return failure(SESSION_EXPIRED_MESSAGE);
  if (!isUuid(id)) return failure('Livro inválido.');
  if (status !== 'draft' && status !== 'published') return failure('Situação inválida.');

  const supabase = await createServerSupabase();

  const { error } = await supabase.from(TABLES.books).update({ status }).eq('id', id);

  if (error) {
    console.error('[livros] Não foi possível mudar a situação:', error.message);
    return failure(GENERIC_ERROR_MESSAGE);
  }

  revalidatePublicSite();
  return success(status === 'published' ? 'Livro publicado.' : 'Livro voltou para rascunho.');
}

/** Marcar ou desmarcar um livro como destaque da página inicial. */
export async function setBookFeaturedAction(id: string, isFeatured: boolean): Promise<ActionResult> {
  const admin = await getAdminForAction();
  if (!admin) return failure(SESSION_EXPIRED_MESSAGE);
  if (!isUuid(id)) return failure('Livro inválido.');

  const supabase = await createServerSupabase();

  const { error } = await supabase
    .from(TABLES.books)
    .update({ is_featured: isFeatured === true })
    .eq('id', id);

  if (error) {
    console.error('[livros] Não foi possível mudar o destaque:', error.message);
    return failure(GENERIC_ERROR_MESSAGE);
  }

  revalidatePublicSite();
  return success(isFeatured ? 'Livro em destaque.' : 'Livro saiu dos destaques.');
}

/**
 * Mudar a posição de um livro no catálogo.
 * up/down: troca de lugar com o vizinho. top/bottom: vai para a ponta da lista.
 */
export async function moveBookAction(
  id: string,
  direction: 'up' | 'down' | 'top' | 'bottom',
): Promise<ActionResult> {
  const admin = await getAdminForAction();
  if (!admin) return failure(SESSION_EXPIRED_MESSAGE);
  if (!isUuid(id)) return failure('Livro inválido.');

  const supabase = await createServerSupabase();

  try {
    const { data: currentData, error: currentError } = await supabase
      .from(TABLES.books)
      .select('id, display_order')
      .eq('id', id)
      .maybeSingle();

    if (currentError) throw new Error(currentError.message);

    const current = (currentData ?? null) as unknown as OrderRow | null;
    if (!current) return failure(BOOK_NOT_FOUND);

    if (direction === 'top' || direction === 'bottom') {
      const toTop = direction === 'top';

      const { data: edgeData, error: edgeError } = await supabase
        .from(TABLES.books)
        .select('id, display_order')
        .order('display_order', { ascending: toTop })
        .limit(1);

      if (edgeError) throw new Error(edgeError.message);

      const edge = ((edgeData ?? []) as unknown as OrderRow[])[0];

      if (edge && edge.id !== current.id) {
        await setPosition(
          supabase,
          current.id,
          toTop ? edge.display_order - 1 : edge.display_order + 1,
        );
      }
    } else {
      const goingUp = direction === 'up';
      const base = supabase.from(TABLES.books).select('id, display_order');

      const filtered = goingUp
        ? base.lt('display_order', current.display_order)
        : base.gt('display_order', current.display_order);

      const { data: neighborData, error: neighborError } = await filtered
        .order('display_order', { ascending: !goingUp })
        .limit(1);

      if (neighborError) throw new Error(neighborError.message);

      const neighbor = ((neighborData ?? []) as unknown as OrderRow[])[0];

      // Troca de lugar com o vizinho. Sem vizinho, já está na ponta.
      if (neighbor) {
        await setPosition(supabase, current.id, neighbor.display_order);
        await setPosition(supabase, neighbor.id, current.display_order);
      }
    }

    revalidatePublicSite();
    return success();
  } catch (error) {
    console.error('[livros] Não foi possível reordenar:', error);
    return failure(GENERIC_ERROR_MESSAGE);
  }
}
