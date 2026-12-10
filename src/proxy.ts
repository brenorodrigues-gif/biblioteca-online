import type { NextRequest } from 'next/server';
import { updateSession } from '@/lib/supabase/proxy';

/**
 * Porteiro do painel.
 * O Next.js executa esta função antes de cada acesso aos endereços listados
 * em "matcher", ou seja, tudo o que começa com /admin.
 * A área pública não passa por aqui: ela não usa login nem cookies.
 */
export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: ['/admin/:path*'],
};
