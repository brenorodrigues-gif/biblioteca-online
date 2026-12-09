import { z } from 'zod';
import { isValidSlug } from '@/lib/utils/slug';
import { isSafeStoragePath, isUuid } from '@/modules/media/validation';

/**
 * Regras de validação do formulário de autores.
 * O nome de cada campo aqui é o mesmo nome usado no formulário do painel.
 */

export const authorNameSchema = z
  .string()
  .trim()
  .min(1, 'Informe o nome do autor.')
  .max(160, 'Use no máximo 160 caracteres.');

export const authorSchema = z.object({
  /** Vazio ao criar; preenchido ao editar. */
  id: z
    .string()
    .trim()
    .refine((value) => value === '' || isUuid(value), 'Autor inválido.'),
  name: authorNameSchema,
  /** Vazio = gerar a partir do nome. */
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .refine(
      (value) => value === '' || isValidSlug(value),
      'Use apenas letras minúsculas, números e hífens. Exemplo: machado-de-assis',
    ),
  bio: z.string().trim().max(2000, 'Use no máximo 2000 caracteres.'),
  photoPath: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || isSafeStoragePath(value),
      'Não foi possível usar esta imagem. Envie a imagem de novo.',
    ),
});

export type AuthorInput = z.infer<typeof authorSchema>;
