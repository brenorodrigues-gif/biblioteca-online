import { Icon, type IconName } from '@/components/ui/icons';
import { cn } from '@/lib/utils/cn';
import { whatsappUrl, type SiteSettings } from '@/modules/settings/types';

type ContactItem = {
  key: string;
  icon: IconName;
  label: string;
  value: string;
  href?: string;
  /** Abre em outra aba (WhatsApp). */
  external?: boolean;
};

function buildItems(settings: SiteSettings): ContactItem[] {
  const { contact } = settings;
  const items: ContactItem[] = [];

  if (contact.email) {
    items.push({
      key: 'email',
      icon: 'mail',
      label: 'E-mail',
      value: contact.email,
      href: `mailto:${contact.email}`,
    });
  }

  if (contact.phone) {
    items.push({
      key: 'phone',
      icon: 'phone',
      label: 'Telefone',
      value: contact.phone,
      href: `tel:${contact.phone.replace(/[^\d+]/g, '')}`,
    });
  }

  if (contact.whatsapp) {
    const url = whatsappUrl(contact.whatsapp);
    if (url) {
      items.push({
        key: 'whatsapp',
        icon: 'chat',
        label: 'WhatsApp',
        value: contact.whatsapp,
        href: url,
        external: true,
      });
    }
  }

  if (contact.address) {
    items.push({
      key: 'address',
      icon: 'pin',
      label: 'Endereço',
      value: contact.address,
    });
  }

  return items;
}

const CARD_CLASSES =
  'group flex h-full flex-col rounded-[4px] border border-line bg-surface/40 p-6 transition-colors hover:border-brand';

/**
 * Canais de contato preenchidos no painel (Configurações > Contato).
 * Cada canal vira um cartão; o que estiver vazio não aparece.
 */
export function ContactCards({
  settings,
  className,
}: {
  settings: SiteSettings;
  className?: string;
}) {
  const items = buildItems(settings);
  if (items.length === 0) return null;

  return (
    <ul className={cn('grid gap-4 sm:grid-cols-2 xl:grid-cols-4', className)}>
      {items.map((item) => {
        const content = (
          <>
            <span className="grid size-11 place-items-center rounded-full border border-hairline text-brand">
              <Icon name={item.icon} size={19} strokeWidth={1.4} />
            </span>

            <span className="mt-5 block text-[0.6875rem] font-medium tracking-[0.24em] text-muted uppercase">
              {item.label}
            </span>

            <span className="mt-1.5 block text-[1.0625rem] leading-snug text-ink transition-colors group-hover:text-brand">
              {item.value}
            </span>
          </>
        );

        return (
          <li key={item.key}>
            {item.href ? (
              <a
                href={item.href}
                target={item.external ? '_blank' : undefined}
                rel={item.external ? 'noopener noreferrer' : undefined}
                className={CARD_CLASSES}
              >
                {content}
              </a>
            ) : (
              <div className={CARD_CLASSES}>{content}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
