import { Icon, type IconName } from '@/components/ui/icons';
import { whatsappUrl, type SiteSettings } from '@/modules/settings/types';
import { SocialLinks } from './social-links';

type ContactItem = {
  icon: IconName;
  label: string;
  value: string;
  href?: string;
  external?: boolean;
};

/**
 * Canais de contato cadastrados no painel (Configurações > Contato).
 * Só aparece o que estiver preenchido. Sem nenhum canal, a seção some.
 */
export function ContactInfo({ settings }: { settings: SiteSettings }) {
  const { email, phone, whatsapp, address } = settings.contact;
  const whatsappLink = whatsapp ? whatsappUrl(whatsapp) : null;
  const hasSocial = Object.keys(settings.socialLinks).length > 0;

  const items: ContactItem[] = [];

  if (email) items.push({ icon: 'mail', label: 'E-mail', value: email, href: `mailto:${email}` });
  if (phone) {
    items.push({
      icon: 'phone',
      label: 'Telefone',
      value: phone,
      href: `tel:${phone.replace(/[^\d+]/g, '')}`,
    });
  }
  if (whatsapp) {
    items.push({
      icon: 'chat',
      label: 'WhatsApp',
      value: whatsapp,
      href: whatsappLink ?? undefined,
      external: Boolean(whatsappLink),
    });
  }
  if (address) items.push({ icon: 'pin', label: 'Endereço', value: address });

  if (items.length === 0 && !hasSocial) return null;

  return (
    <section aria-labelledby="canais-de-contato" className="mt-14 max-w-3xl">
      <div className="flex items-end gap-5">
        <h2 id="canais-de-contato" className="text-[clamp(1.75rem,2.2vw,2.25rem)] leading-none font-medium">
          Canais de contato
        </h2>
        <span aria-hidden="true" className="fio mb-2 flex-1" />
      </div>

      {items.length > 0 ? (
        <ul className="mt-7 grid gap-4 sm:grid-cols-2">
          {items.map((item) => (
            <li key={item.label} className="rounded-[3px] border border-ink/15 p-5">
              <div className="flex items-center gap-3 text-brand">
                <Icon name={item.icon} size={22} strokeWidth={1.4} />
                <span className="sobrescrito text-[0.875rem] tracking-[0.2em]">{item.label}</span>
              </div>

              {item.href ? (
                <a
                  href={item.href}
                  {...(item.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="mt-3 block break-words text-[1.25rem] transition-colors hover:text-brand"
                >
                  {item.value}
                </a>
              ) : (
                <p className="mt-3 text-[1.25rem] break-words">{item.value}</p>
              )}
            </li>
          ))}
        </ul>
      ) : null}

      {hasSocial ? (
        <div className="mt-8">
          <p className="sobrescrito text-[0.875rem] tracking-[0.2em]">Redes sociais</p>
          <SocialLinks
            // O e-mail já aparece nos cartões acima.
            settings={{ socialLinks: settings.socialLinks, contact: { ...settings.contact, email: '' } }}
            className="mt-4"
          />
        </div>
      ) : null}
    </section>
  );
}
