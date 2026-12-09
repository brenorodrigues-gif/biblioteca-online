import { z } from 'zod';
import { isValidSlug } from '@/lib/utils/slug';
import { isSafeStoragePath, isUuid } from '@/modules/media/validation';
import { isCategoryIconKey } from './types';

/**
 * Regras de validação do formulário de categorias.
 * O nome de cada campo aqui é o mesmo nome usado no formulário do painel.
 */
export const categorySchema = z.object({
  /** Vazio ao criar; preenchido ao editar. */
  id: z
    .string()
    .trim()
    .refine((value) => value === '' || isUuid(value), 'Categoria inválida.'),
  name: z
    .string()
    .trim()
    .min(1, 'Informe o nome da categoria.')
    .max(120, 'Use no máximo 120 caracteres.'),
  /** Vazio = gerar a partir do nome. */
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .refine(
      (value) => value === '' || isValidSlug(value),
      'Use apenas letras minúsculas, números e hífens. Exemplo: ficcao-cientifica',
    ),
  description: z.string().trim().max(600, 'Use no máximo 600 caracteres.'),
  icon: z
    .string()
    .trim()
    .refine((value) => value === '' || isCategoryIconKey(value), 'Escolha um ícone da lista.'),
  imagePath: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || isSafeStoragePath(value),
      'Não foi possível usar esta imagem. Envie a imagem de novo.',
    ),
});

export type CategoryInput = z.infer<typeof categorySchema>;
