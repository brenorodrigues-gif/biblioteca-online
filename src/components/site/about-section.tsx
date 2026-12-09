import { ButtonLink } from '@/components/ui/button';
import { Icon } from '@/components/ui/icons';
import type { SiteSettings } from '@/modules/settings/types';
import { SectionHeading } from './section-heading';

/**
 * Apresentação da biblioteca na página inicial.
 * O título e o texto vêm do painel (Configurações). Sem texto, a seção não aparece.
 */
export function AboutSection({ settings }: { settings: SiteSettings }) {
  const { title, text } = settings.about;
  if (!text) return null;

  const paragraphs = text
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return (
    <section aria-labelledby="apresentacao">
      <SectionHeading id="apresentacao" title={title || 'Sobre a biblioteca'} />

      <div className="mt-8 max-w-3xl xl:pl-10">
        <div className="space-y-4 text-[1.3125rem] leading-relaxed font-medium text-ink/90">
          {paragraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>

        <ButtonLink href="/sobre" variant="outline" className="mt-8">
          Conhecer a biblioteca
          <Icon name="chevron-right" size={17} />
        </ButtonLink>
      </div>
    </section>
  );
}
