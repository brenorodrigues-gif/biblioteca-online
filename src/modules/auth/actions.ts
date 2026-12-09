'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';
import {
  failure,
  fieldErrorsFromZod,
  GENERIC_ERROR_MESSAGE,
  SESSION_EXPIRED_MESSAGE,
  success,
  VALIDATION_ERROR_MESSAGE,
  type ActionResult,
} from '@/lib/action-result';
import { ADMIN_HOME_PATH, ADMIN_LOGIN_PATH } from '@/lib/constants';
import { isSupabaseConfigured } from '@/lib/env';
import { getRawString, getString } from '@/lib/form-data';
import { createServerSupabase } from '@/lib/supabase/server';
import { DB_FUNCTIONS } from '@/types/database';
import { getAdminForAction } from './session';

const loginSchema = z.object({
  email: z.string().min(1, 'Informe o e-mail.').email('Digite um e-mail válido.'),
  password: z.string().min(1, 'Informe a senha.'),
});

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Informe a senha atual.'),
    newPassword: z
      .string()
      .min(8, 'A nova senha precisa ter pelo menos 8 caracteres.')
      .max(72, 'A nova senha pode ter no máximo 72 caracteres.'),
    confirmPassword: z.string(),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'As duas senhas não são iguais.',
  });

/** Entrar no painel. */
export async function signInAction(
  _previous: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  if (!isSupabaseConfigured()) {
    return failure(
      'O site ainda não está ligado ao banco de dados. Confira o arquivo .env.local.',
    );
  }

  const parsed = loginSchema.safeParse({
    email: getString(formData, 'email'),
    password: getRawString(formData, 'password'),
  });

  if (!parsed.success) {
    return failure(VALIDATION_ERROR_MESSAGE, fieldErrorsFromZod(parsed.error));
  }

  const supabase = await createServerSupabase();

  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return failure('E-mail ou senha incorretos.');

  // Ter login não basta: a conta precisa estar na lista de administradores.
  const { data: isAdmin } = await supabase.rpc(DB_FUNCTIONS.isAdmin);
  if (isAdmin !== true) {
    await supabase.auth.signOut();
    return failure('Esta conta não tem acesso ao painel da biblioteca.');
  }

  redirect(ADMIN_HOME_PATH);
}

/** Sair do painel. */
export async function signOutAction(): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabase();
    await supabase.auth.signOut();
  }

  redirect(ADMIN_LOGIN_PATH);
}

/** Trocar a senha do administrador logado. */
export async function changePasswordAction(
  _previous: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const admin = await getAdminForAction();
  if (!admin) return failure(SESSION_EXPIRED_MESSAGE);
  if (!admin.email) return failure(GENERIC_ERROR_MESSAGE);

  const parsed = passwordSchema.safeParse({
    currentPassword: getRawString(formData, 'currentPassword'),
    newPassword: getRawString(formData, 'newPassword'),
    confirmPassword: getRawString(formData, 'confirmPassword'),
  });

  if (!parsed.success) {
    return failure(VALIDATION_ERROR_MESSAGE, fieldErrorsFromZod(parsed.error));
  }

  const supabase = await createServerSupabase();

  // Confere a senha atual antes de aceitar a nova.
  const { error: currentError } = await supabase.auth.signInWithPassword({
    email: admin.email,
    password: parsed.data.currentPassword,
  });

  if (currentError) {
    return failure(VALIDATION_ERROR_MESSAGE, {
      currentPassword: 'A senha atual não confere.',
    });
  }

  const { error } = await supabase.auth.updateUser({ password: parsed.data.newPassword });

  if (error) {
    return failure('Não foi possível trocar a senha. Tente uma senha diferente.');
  }

  return success('Senha alterada.');
}
