import { z } from 'zod';
import { HERO_MAX_IMAGES } from '@/lib/constants';
import { safeLinkHref } from '@/lib/rich-text';
import { isHexColor, normalizeHex } from '@/lib/utils/color';
import { isSafeStoragePath } from '@/modules/media/validation';
import { isHttpUrl, MAX_FOOTER_LINKS } from './types';

/**
 * Regras de validação do formulário de configurações.
 * O nome de cada campo aqui é o mesmo nome usado no formulário do painel.
 */

const IMAGE_MESSAGE = 'Não foi possível usar esta imagem. Envie a imagem de novo.';

const text = (max: number) =>
  z.string().trim().max(max, `Use no máximo ${max} caracteres.`);

const color = z
  .string()
  .trim()
  .refine((value) => isHexColor(value), 'Escolha uma cor válida.')
  .transform((value) => normalizeHex(value));

const imagePath = z
  .string()
  .trim()
  .refine((value) => value === '' || isSafeStoragePath(value), IMAGE_MESSAGE);

const link = z
  .string()
  .trim()
  .max(500, 'Use no máximo 500 caracteres.')
  .refine(
    (value) => value === '' || safeLinkHref(value) !== null,
    'Use um endereço completo, começando com https://, ou uma página do site, como /livros.',
  );

const httpUrl = z
  .string()
  .trim()
  .max(500, 'Use no máximo 500 caracteres.')
  .refine(
    (value) => value === '' || isHttpUrl(value),
    'Use o endereço completo, começando com https://',
  );

const email = z
  .string()
  .trim()
  .max(160, 'Use no máximo 160 caracteres.')
  .refine(
    (value) => value === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
    'Digite um e-mail válido.',
  );

const footerLink = z.object({
  label: z
    .string()
    .trim()
    .min(1, 'Dê um nome ao link.')
    .max(60, 'Use no máximo 60 caracteres.'),
  url: z
    .string()
    .trim()
    .refine(
      (value) => safeLinkHref(value) !== null,
      'Use um endereço completo, começando com https://, ou uma página do site, como /livros.',
    ),
});

export const settingsSchema = z.object({
  siteName: z
    .string()
    .trim()
    .min(1, 'Informe o nome da biblioteca.')
    .max(80, 'Use no máximo 80 caracteres.'),
  tagline: text(120),
  description: text(300),
  logoPath: imagePath,
  faviconPath: imagePath,

  heroEyebrow: text(60),
  heroTitle: text(120),
  heroSubtitle: text(300),
  heroImagePaths: z
    .array(z.string().refine((value) => isSafeStoragePath(value), IMAGE_MESSAGE))
    .max(HERO_MAX_IMAGES, `O banner aceita até ${HERO_MAX_IMAGES} imagens.`),
  heroButtonLabel: text(40),
  heroButtonUrl: link,

  aboutTitle: text(120),
  aboutText: text(3000),

  colorBrand: color,
  colorAccent: color,
  colorPaper: color,

  contactEmail: email,
  contactPhone: text(40),
  contactWhatsapp: text(40),
  contactAddress: text(300),

  socialLinks: z.object({
    instagram: httpUrl,
    facebook: httpUrl,
    youtube: httpUrl,
    tiktok: httpUrl,
    x: httpUrl,
    linkedin: httpUrl,
  }),

  footerText: text(300),
  footerLinks: z
    .array(footerLink)
    .max(MAX_FOOTER_LINKS, `O rodapé aceita até ${MAX_FOOTER_LINKS} links.`),

  showPopularSection: z.boolean(),
});

export type SettingsInput = z.infer<typeof settingsSchema>;
