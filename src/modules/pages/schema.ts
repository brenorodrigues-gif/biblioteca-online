import { z } from 'zod';

/**
 * Regras de validação do formulário de páginas institucionais.
 * O texto principal (content) é conferido à parte, em src/lib/rich-text.ts.
 */

/** Tamanho máximo do texto principal, contado no formato em que o editor envia. */
export const MAX_PAGE_CONTENT_LENGTH = 300000;

export const pageSchema = z.object({
  slug: z.enum(['sobre', 'contato', 'privacidade', 'termos'], {
    errorMap: () => ({ message: 'Página desconhecida.' }),
  }),
  title: z
    .string()
    .trim()
    .min(1, 'Informe o título da página.')
    .max(120, 'Use no máximo 120 caracteres.'),
  seoDescription: z.string().trim().max(200, 'Use no máximo 200 caracteres.'),
});

export type PageInput = z.infer<typeof pageSchema>;
