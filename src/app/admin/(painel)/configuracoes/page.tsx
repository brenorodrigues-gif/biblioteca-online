import { SettingsForm } from '@/components/admin/settings-form';
import { getSiteSettingsForAdmin } from '@/modules/settings/queries';

export const metadata = {
  title: 'Configurações | Administração',
  robots: { index: false, follow: false },
};

/** Configurações do site: identidade, banner, cores, contato e rodapé. */
export default async function AdminSettingsPage() {
  const settings = await getSiteSettingsForAdmin();

  return (
    <div className="mx-auto w-full max-w-5xl space-y-7">
      <header>
        <p className="text-xs font-semibold tracking-[0.2em] text-brand uppercase">Site</p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-ink sm:text-4xl">Configurações</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Tudo o que muda a aparência e as informações do site. Depois de salvar, as mudanças
          aparecem em instantes, sem precisar publicar nada de novo.
        </p>
      </header>

      <SettingsForm settings={settings} />
    </div>
  );
}
