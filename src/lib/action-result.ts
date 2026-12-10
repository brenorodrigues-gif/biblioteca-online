import type { ZodError } from 'zod';

/**
 * Formato único de resposta das ações do painel (salvar, excluir, publicar).
 * A tela usa "ok" para saber se deu certo e "message" para avisar a pessoa.
 */

/** Erros por campo do formulário: { titulo: 'Informe o título.' } */
export type FieldErrors = Record<string, string>;

export type ActionResult<T = undefined> =
  | { ok: true; message?: string; data?: T }
  | { ok: false; message: string; fieldErrors?: FieldErrors };

export function success<T = undefined>(message?: string, data?: T): ActionResult<T> {
  return { ok: true, message, data };
}

export function failure<T = undefined>(
  message: string,
  fieldErrors?: FieldErrors,
): ActionResult<T> {
  return { ok: false, message, fieldErrors };
}

/** Converte os erros de validação do Zod em uma mensagem por campo. */
export function fieldErrorsFromZod(error: ZodError): FieldErrors {
  const errors: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path.join('.') || '_form';
    if (!errors[key]) errors[key] = issue.message;
  }
  return errors;
}

export const GENERIC_ERROR_MESSAGE =
  'Não foi possível concluir a operação. Tente de novo em instantes.';

export const VALIDATION_ERROR_MESSAGE = 'Revise os campos destacados e salve de novo.';

export const SESSION_EXPIRED_MESSAGE = 'Sua sessão terminou. Entre de novo no painel.';
