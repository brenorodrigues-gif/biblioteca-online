import {
  DEFAULT_COLORS,
  DEFAULT_SITE_NAME,
  HERO_MAX_IMAGES,
  SOCIAL_NETWORKS,
  type SocialNetworkKey,
} from '@/lib/constants';
import { safeLinkHref } from '@/lib/rich-text';
import { siteAssetUrl } from '@/lib/storage-url';
import { hexOrDefault, isDarkColor, readableTextColor } from '@/lib/utils/color';
import { isSafeStoragePath } from '@/modules/media/validation';
import type { SiteSettingsRow } from '@/types/database';

/**
 * Configurações do site: formato dos dados e conversão da linha do banco
 * para esse formato.
 */

export const MAX_FOOTER_LINKS = 8;

export type FooterLink = {
  label: string;
  url: string;
};

export type SocialLinks = Partial<Record<SocialNetworkKey, string>>;

/** Uma imagem do banner: o caminho guardado e o endereço para exibir. */
export type HeroImage = {
  path: string;
  url: string;
};

export type SiteSettings = {
  siteName: string;
  tagline: string;
  description: string;
  logoPath: string | null;
  logoUrl: string | null;
  faviconPath: string | null;
  faviconUrl: string | null;
  hero: {
    /** Texto pequeno acima do título. Exemplo: "Bem-vindo à". */
    eyebrow: string;
    /** Vazio = o banner mostra o nome da biblioteca. */
    title: string;
    subtitle: string;
    /** Até 3 imagens, que se alternam. */
    images: HeroImage[];
    buttonLabel: string;
    buttonUrl: string;
  };
  about: {
    title: string;
    text: string;
  };
  colors: {
    brand: string;
    brandFg: string;
    accent: string;
    accentFg: string;
    paper: string;
    ink: string;
    /** Tema escuro ou claro, conforme a cor de fundo. */
    scheme: 'dark' | 'light';
  };
  contact: {
    email: string;
    phone: string;
    whatsapp: string;
    address: string;
  };
  socialLinks: SocialLinks;
  footerText: string;
  footerLinks: FooterLink[];
  showPopularSection: boolean;
  updatedAt: string | null;
};

function clean(value: string | null | undefined): string {
  return (value ?? '').trim();
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Confere se o texto é um endereço completo, com http:// ou https://. */
export function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

/** Lê as redes sociais guardadas no banco, descartando o que não for um endereço válido. */
export function parseSocialLinks(value: unknown): SocialLinks {
  const links: SocialLinks = {};
  if (!isRecord(value)) return links;

  for (const network of SOCIAL_NETWORKS) {
    const url = value[network.key];
    if (typeof url === 'string' && isHttpUrl(url.trim())) {
      links[network.key] = url.trim();
    }
  }

  return links;
}

/** Lê os links do rodapé guardados no banco, descartando os inválidos. */
export function parseFooterLinks(value: unknown): FooterLink[] {
  if (!Array.isArray(value)) return [];
  const links: FooterLink[] = [];

  for (const item of value) {
    if (links.length >= MAX_FOOTER_LINKS) break;
    if (!isRecord(item)) continue;

    const label = typeof item.label === 'string' ? item.label.trim() : '';
    const url = typeof item.url === 'string' ? safeLinkHref(item.url) : null;

    if (label.length > 0 && url) links.push({ label: label.slice(0, 60), url });
  }

  return links;
}

/** Junta a primeira imagem do banner com as demais, sem repetir e sem passar do limite. */
function parseHeroImages(first: string | null | undefined, extra: unknown): HeroImage[] {
  const paths: string[] = [];

  const add = (value: unknown): void => {
    if (isSafeStoragePath(value) && !paths.includes(value)) paths.push(value);
  };

  add(clean(first));
  if (Array.isArray(extra)) extra.forEach(add);

  const images: HeroImage[] = [];
  for (const path of paths.slice(0, HERO_MAX_IMAGES)) {
    const url = siteAssetUrl(path);
    if (url) images.push({ path, url });
  }

  return images;
}

/**
 * Monta o link de conversa do WhatsApp a partir do número digitado.
 * Aceita o número com ou sem o código do Brasil (55).
 */
export function whatsappUrl(value: string): string | null {
  const digits = value.replace(/\D/g, '');
  if (digits.length < 10) return null;
  const withCountry = digits.length <= 11 ? `55${digits}` : digits;
  return `https://wa.me/${withCountry}`;
}

/** Converte a linha do banco no formato usado pelo site. Sem linha, usa os valores iniciais. */
export function mapSettingsRow(row: SiteSettingsRow | null | undefined): SiteSettings {
  const brand = hexOrDefault(row?.color_brand, DEFAULT_COLORS.brand);
  const accent = hexOrDefault(row?.color_accent, DEFAULT_COLORS.accent);
  const paper = hexOrDefault(row?.color_paper, DEFAULT_COLORS.paper);

  const logoPath = clean(row?.logo_path) || null;
  const faviconPath = clean(row?.favicon_path) || null;

  return {
    siteName: clean(row?.site_name) || DEFAULT_SITE_NAME,
    tagline: clean(row?.tagline),
    description: clean(row?.description),
    logoPath,
    logoUrl: siteAssetUrl(logoPath),
    faviconPath,
    faviconUrl: siteAssetUrl(faviconPath),
    hero: {
      eyebrow: row ? clean(row.hero_eyebrow) : 'Bem-vindo à',
      title: clean(row?.hero_title),
      subtitle: row ? clean(row.hero_subtitle) : 'Descubra. Leia. Sonhe.',
      images: parseHeroImages(row?.hero_image_path, row?.hero_extra_images),
      buttonLabel: row ? clean(row.hero_button_label) : 'Explorar o Catálogo',
      buttonUrl: row ? (safeLinkHref(row.hero_button_url) ?? '') : '/livros',
    },
    about: {
      title: clean(row?.about_title),
      text: clean(row?.about_text),
    },
    colors: {
      brand,
      brandFg: readableTextColor(brand),
      accent,
      accentFg: readableTextColor(accent),
      paper,
      ink: readableTextColor(paper),
      scheme: isDarkColor(paper) ? 'dark' : 'light',
    },
    contact: {
      email: clean(row?.contact_email),
      phone: clean(row?.contact_phone),
      whatsapp: clean(row?.contact_whatsapp),
      address: clean(row?.contact_address),
    },
    socialLinks: parseSocialLinks(row?.social_links),
    footerText: clean(row?.footer_text),
    footerLinks: parseFooterLinks(row?.footer_links),
    showPopularSection: row?.show_popular_section === true,
    updatedAt: row?.updated_at ?? null,
  };
}

/**
 * Cores escolhidas no painel, no formato que o CSS entende.
 * O layout do site aplica estes valores por cima dos de globals.css.
 */
export function themeVariables(settings: SiteSettings): Record<string, string> {
  return {
    '--brand': settings.colors.brand,
    '--brand-fg': settings.colors.brandFg,
    '--accent': settings.colors.accent,
    '--accent-fg': settings.colors.accentFg,
    '--paper': settings.colors.paper,
    '--ink': settings.colors.ink,
  };
}
