import { cache } from 'react';
import { redirect } from 'next/navigation';
import { ADMIN_LOGIN_PATH } from '@/lib/constants';
import { isSupabaseConfigured } from '@/lib/env';
import { createServerSupabase } from '@/lib/supabase/server';
import { DB_FUNCTIONS } from '@/types/database';

/**
 * Sessão do painel: descobre quem está logado e se é administrador.
 *
 * A resposta final sobre "é administrador?" vem sempre do banco
 * (função is_admin). O site nunca decide isso sozinho.
 */

/** Tela mostrada a quem tem login, mas não é administrador. */
export const ADMIN_NO_ACCESS_PATH = '/admin/sem-acesso';

export type AdminSession = {
  userId: string;
  email: string | null;
};

export type SessionCheck =
  | { status: 'admin'; session: AdminSession }
  | { status: 'not-admin'; email: string | null }
  | { status: 'signed-out' }
  | { status: 'not-configured' };

async function readSession(): Promise<SessionCheck> {
  if (!isSupabaseConfigured()) return { status: 'not-configured' };

  // Fica fora do try de propósito: é esta chamada que avisa o Next.js
  // de que a página depende dos cookies de quem está acessando.
  const supabase = await createServerSupabase();

  try {
    const { data, error } = await supabase.auth.getClaims();
    const claims = data?.claims;

    if (error || !claims || typeof claims.sub !== 'string') {
      return { status: 'signed-out' };
    }

    const email = typeof claims.email === 'string' ? claims.email : null;

    const { data: isAdmin, error: adminError } = await supabase.rpc(DB_FUNCTIONS.isAdmin);

    if (adminError || isAdmin !== true) {
      return { status: 'not-admin', email };
    }

    return { status: 'admin', session: { userId: claims.sub, email } };
  } catch {
    return { status: 'signed-out' };
  }
}

/** Confere a sessão uma única vez por acesso, mesmo se for chamada várias vezes. */
export const getSessionCheck = cache(readSession);

/**
 * Para páginas e consultas do painel.
 * Devolve o administrador logado ou manda a pessoa para a tela certa.
 */
export async function requireAdmin(): Promise<AdminSession> {
  const check = await getSessionCheck();

  if (check.status === 'admin') return check.session;
  if (check.status === 'not-admin') redirect(ADMIN_NO_ACCESS_PATH);
  redirect(ADMIN_LOGIN_PATH);
}

/**
 * Para ações do painel (salvar, excluir, publicar).
 * Devolve o administrador logado, ou null quando a sessão não vale mais.
 */
export async function getAdminForAction(): Promise<AdminSession | null> {
  const check = await getSessionCheck();
  return check.status === 'admin' ? check.session : null;
}
