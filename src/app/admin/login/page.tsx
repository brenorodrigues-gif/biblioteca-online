import Link from 'next/link';
import { Icon } from '@/components/ui/icons';
import { Card, CardBody, CardHeader } from '@/components/ui/card';
import { isSupabaseConfigured } from '@/lib/env';
import { DEFAULT_SITE_NAME } from '@/lib/constants';
import { AdminLoginForm } from '@/components/admin/admin-login-form';

export const metadata = {
  title: 'Entrar no painel',
  robots: { index: false, follow: false },
};

/** Entrada administrativa. Não existe cadastro público de administradores. */
export default function AdminLoginPage() {
  const supabaseConfigured = isSupabaseConfigured();

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="mb-8 flex items-center justify-center gap-3 text-center transition-opacity hover:opacity-80"
        >
          <Icon name="library" size={30} className="text-brand" />
          <span className="font-serif text-2xl font-semibold text-ink">{DEFAULT_SITE_NAME}</span>
        </Link>

        <Card className="overflow-hidden border-line-strong shadow-2xl shadow-black/25">
          <CardHeader
            title="Entrar no painel"
            description="Acesso exclusivo para administradores autorizados."
          />
          <CardBody>
            {supabaseConfigured ? (
              <AdminLoginForm />
            ) : (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-md border border-warning/40 bg-warning-soft p-4 text-sm text-warning"
              >
                <Icon name="alert" size={19} className="mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold">Banco de dados ainda não conectado</p>
                  <p className="mt-1 leading-relaxed">
                    Configure as variáveis do Supabase no arquivo <code>.env.local</code> e
                    reinicie o servidor para liberar o acesso ao painel.
                  </p>
                </div>
              </div>
            )}
          </CardBody>
        </Card>

        <p className="mt-6 text-center text-sm text-muted">
          <Link href="/" className="inline-flex items-center gap-2 transition-colors hover:text-brand">
            <Icon name="chevron-left" size={15} /> Voltar para a biblioteca
          </Link>
        </p>
      </div>
    </main>
  );
}
