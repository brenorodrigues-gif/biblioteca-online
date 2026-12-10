import { ButtonLink } from '@/components/ui/button';
import { Icon } from '@/components/ui/icons';
import type { SiteSettings } from '@/modules/settings/types';
import { HeroBackdrop } from './hero-backdrop';
import { HeroParallax } from './hero-parallax';
import { HeroSlides } from './hero-slides';
import { splitName } from './site-logo';

/**
 * Banner da página inicial.
 *
 * Tudo aqui vem do painel (Configurações > Banner):
 *  - o texto de abertura ("Bem-vindo à"), seguido de um fio dourado;
 *  - o título (vazio = nome da biblioteca), com a última palavra em dourado;
 *  - a frase de apoio ("Descubra. Leia. Sonhe.");
 *  - o botão;
 *  - até 3 imagens de fundo, que se alternam.
 *
 * As medidas seguem a identidade visual e acompanham a largura da tela.
 */
export function HeroBanner({ settings }: { settings: SiteSettings }) {
  const { hero } = settings;
  const { first, last } = splitName(hero.title || settings.siteName);
  const imageUrls = hero.images.map((image) => image.url);
  const hasButton = Boolean(hero.buttonLabel && hero.buttonUrl);

  return (
    <section
      aria-label="Apresentação"
      className="relative isolate overflow-hidden pt-[clamp(7.5rem,9.6vw,10rem)] pb-[clamp(3.25rem,3.3vw,3.75rem)]"
    >
      {/* Fundo: as imagens enviadas ou, sem elas, a cena desenhada. */}
      {imageUrls.length > 0 ? (
        <HeroSlides images={imageUrls} />
      ) : (
        <HeroParallax>
          <HeroBackdrop />
        </HeroParallax>
      )}

      {/* Véus escuros: garantem a leitura do texto e do menu, e a passagem para a página. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-y-0 left-0 w-full bg-linear-to-r from-paper via-paper/70 to-transparent sm:w-[62%]" />
        <div className="absolute inset-x-0 top-0 h-32 bg-linear-to-b from-paper/80 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-paper to-transparent" />
      </div>

      <div className="pagina">
        <div className="max-w-3xl lg:pl-[3.5vw]">
          {hero.eyebrow ? (
            <p className="sobrescrito anima-surgir flex items-center gap-4">
              <span>{hero.eyebrow}</span>
              <span aria-hidden="true" className="fio w-[clamp(5rem,7.9vw,8.25rem)]" />
            </p>
          ) : null}

          <h1
            className="anima-surgir mt-1 text-[clamp(3.25rem,6.5vw,7rem)] leading-[0.74] font-semibold"
            style={{ animationDelay: '90ms' }}
          >
            <span className="block">{first}</span>
            {last ? <span className="dourado block">{last}</span> : null}
          </h1>

          {hero.subtitle ? (
            <p
              className="espacado anima-surgir mt-3 text-[1.0625rem] text-brand"
              style={{ animationDelay: '180ms' }}
            >
              {hero.subtitle}
            </p>
          ) : null}

          {hasButton ? (
            <ButtonLink
              href={hero.buttonUrl}
              variant="outline"
              className="seta-desliza anima-surgir mt-7 h-[2.875rem] gap-3.5 px-9 text-[1.0625rem]"
              style={{ animationDelay: '270ms' }}
            >
              {hero.buttonLabel}
              <Icon name="chevron-right" size={17} />
            </ButtonLink>
          ) : null}
        </div>
      </div>
    </section>
  );
}
