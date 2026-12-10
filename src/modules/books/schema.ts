import { z } from 'zod';
import { BOOK_IMAGE_KINDS, GALLERY_MAX_IMAGES } from '@/lib/constants';
import { isValidSlug } from '@/lib/utils/slug';
import { isUuid } from '@/modules/media/validation';

/**
 * Regras de validação do formulário de livros.
 * O nome de cada campo aqui é o mesmo nome usado no formulário do painel.
 * A descrição completa (description) é conferida à parte, em src/lib/rich-text.ts.
 */

/** Tamanho máximo da descrição completa, contado no formato em que o editor envia. */
export const MAX_BOOK_DESCRIPTION_LENGTH = 300000;

const text = (max: number) =>
  z.string().trim().max(max, `Use no máximo ${max} caracteres.`);

/** Campo numérico opcional: vazio vira "sem valor". */
const optionalInteger = (min: number, max: number) =>
  z
    .string()
    .trim()
    .refine((value) => value === '' || /^\d{1,7}$/.test(value), 'Use apenas números.')
    .transform((value) => (value === '' ? null : Number(value)))
    .refine(
      (value) => value === null || (value >= min && value <= max),
      `Use um número entre ${min} e ${max}.`,
    );

const imageSchema = z.object({
  kind: z.enum(BOOK_IMAGE_KINDS),
  storagePath: z.string().max(200),
  altText: z.string().trim().max(200, 'Use no máximo 200 caracteres.'),
  width: z.number().int().positive().max(20000).nullable(),
  height: z.number().int().positive().max(20000).nullable(),
});

const extraInfoSchema = z.object({
  label: z
    .string()
    .trim()
    .min(1, 'Preencha o nome da informação.')
    .max(80, 'Use no máximo 80 caracteres.'),
  value: z
    .string()
    .trim()
    .min(1, 'Preencha o valor da informação.')
    .max(300, 'Use no máximo 300 caracteres.'),
});

export const bookSchema = z.object({
  /** Identificador do livro. Em um livro novo, o formulário já cria um. */
  id: z.string().refine((value) => isUuid(value), 'Não foi possível identificar o livro.'),

  title: z
    .string()
    .trim()
    .min(1, 'Informe o título do livro.')
    .max(300, 'Use no máximo 300 caracteres.'),
  subtitle: text(300),
  synopsis: text(5000),

  /** Vazio = gerar a partir do título (livro novo) ou manter o atual. */
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .refine(
      (value) => value === '' || isValidSlug(value),
      'Use apenas letras minúsculas, números e hífens. Exemplo: dom-casmurro',
    ),

  categoryId: z
    .string()
    .trim()
    .refine((value) => value === '' || isUuid(value), 'Escolha uma categoria da lista.'),

  genre: text(120),
  publisher: text(160),
  publicationYear: optionalInteger(1000, 2200),
  pageCount: optionalInteger(1, 100000),
  language: text(80),
  format: text(120),
  isbn: text(40),
  edition: text(80),
  dimensions: text(80),

  status: z.enum(['draft', 'published'], {
    errorMap: () => ({ message: 'Escolha entre rascunho e publicado.' }),
  }),
  isFeatured: z.boolean(),
  isNewRelease: z.boolean(),

  seoTitle: text(70),
  seoDescription: text(200),

  authorIds: z
    .array(z.string().refine((value) => isUuid(value), 'Autor inválido.'))
    .max(20, 'Um livro aceita até 20 autores.'),

  extraInfo: z.array(extraInfoSchema).max(20, 'Use até 20 informações extras.'),

  images: z.array(imageSchema).max(5 + GALLERY_MAX_IMAGES, 'Há imagens demais neste livro.'),
});

export type BookInput = z.infer<typeof bookSchema>;
