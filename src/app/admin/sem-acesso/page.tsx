import { redirect } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icons';
import { ADMIN_HOME_PATH, ADMIN_LOGIN_PATH } from '@/lib/constants';
import { signOutAction } from '@/modules/auth/actions';
import { getSessionCheck } from '@/modules/auth/session';

export const metadata = {
  title: 'Acesso não autorizado',
  robots: { index: false, follow: false },
};

/** Explica por que uma conta autenticada não pode abrir o painel. */
export default async function AdminNoAccessPage() {
  const check = await getSessionCheck();

  if (check.status === 'admin') redirect(ADMIN_HOME_PATH);
  if (check.status !== 'not-admin') redirect(ADMIN_LOGIN_PATH);

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <section className="w-full max-w-lg rounded-lg border border-line bg-surface p-7 text-center shadow-2xl shadow-black/25 sm:p-9">
        <div className="mx-auto grid size-14 place-items-center rounded-full bg-danger-soft text-danger">
          <Icon name="alert" size={27} />
        </div>
        <p className="mt-6 text-xs font-semibold tracking-[0.2em] text-brand uppercase">
          Área restrita
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-ink">
          Esta conta não tem acesso
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted">
          O login foi reconhecido, mas este e-mail não está cadastrado como administrador da
          biblioteca.
        </p>
        {check.email ? (
          <p className="mt-4 break-all rounded-md border border-line bg-paper px-3 py-2 text-sm text-ink">
            {check.email}
          </p>
        ) : null}
        <form action={signOutAction} className="mt-7">
          <Button type="submit" className="w-full sm:w-auto">
            <Icon name="logout" size={17} /> Sair e voltar ao login
          </Button>
        </form>
      </section>
    </main>
  );
}
