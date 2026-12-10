import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { ADMIN_HOME_PATH, ADMIN_LOGIN_PATH } from '@/lib/constants';
import { getSupabaseEnv, isSupabaseConfigured } from '@/lib/env';

/**
 * Roda antes de cada acesso a /admin (veja src/proxy.ts).
 *  1. Renova a sessão do administrador quando ela está perto de vencer.
 *  2. Manda para a tela de login quem não está logado.
 *
 * Isto é só a primeira barreira. Quem decide de fato o que cada pessoa pode
 * ler ou gravar são as regras do banco (RLS).
 */
export async function updateSession(request: NextRequest): Promise<NextResponse> {
  let supabaseResponse = NextResponse.next({ request });

  const { pathname } = request.nextUrl;
  const isLoginPage = pathname === ADMIN_LOGIN_PATH;

  // As ações do painel (salvar, excluir) conferem a sessão por conta própria
  // e devolvem uma mensagem clara. Por isso não são redirecionadas aqui.
  const isServerAction = request.method === 'POST' && request.headers.has('next-action');

  // Sem as variáveis do Supabase não há como conferir a sessão.
  // A tela de login mostra o aviso de configuração pendente.
  if (!isSupabaseConfigured()) {
    if (isLoginPage || isServerAction) return supabaseResponse;
    return redirectTo(request, ADMIN_LOGIN_PATH, supabaseResponse);
  }

  const { url, key } = getSupabaseEnv();

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          supabaseResponse.cookies.set(name, value, options);
        });
        // Cabeçalhos que impedem o cache de respostas com dados de sessão.
        Object.entries(headers ?? {}).forEach(([headerName, headerValue]) => {
          supabaseResponse.headers.set(headerName, headerValue);
        });
      },
    },
  });

  // Não coloque código entre a criação da conexão e a chamada abaixo:
  // é ela que confere e renova a sessão.
  let isLoggedIn = false;
  try {
    const { data } = await supabase.auth.getClaims();
    isLoggedIn = Boolean(data?.claims);
  } catch {
    isLoggedIn = false;
  }

  if (!isLoggedIn && !isLoginPage && !isServerAction) {
    return redirectTo(request, ADMIN_LOGIN_PATH, supabaseResponse);
  }

  if (isLoggedIn && isLoginPage && !isServerAction) {
    return redirectTo(request, ADMIN_HOME_PATH, supabaseResponse);
  }

  return supabaseResponse;
}

/** Redireciona mantendo os cookies de sessão já renovados. */
function redirectTo(
  request: NextRequest,
  pathname: string,
  sessionResponse: NextResponse,
): NextResponse {
  const target = request.nextUrl.clone();
  target.pathname = pathname;
  target.search = '';

  const response = NextResponse.redirect(target);

  sessionResponse.cookies.getAll().forEach((cookie) => {
    response.cookies.set(cookie);
  });

  for (const header of ['cache-control', 'expires', 'pragma']) {
    const value = sessionResponse.headers.get(header);
    if (value) response.headers.set(header, value);
  }

  return response;
}
