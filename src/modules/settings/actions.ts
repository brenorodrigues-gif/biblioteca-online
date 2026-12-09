'use server';

import {
  failure,
  fieldErrorsFromZod,
  GENERIC_ERROR_MESSAGE,
  SESSION_EXPIRED_MESSAGE,
  success,
  VALIDATION_ERROR_MESSAGE,
  type ActionResult,
} from '@/lib/action-result';
import { revalidatePublicSite } from '@/lib/cache/revalidate';
import { BUCKETS } from '@/lib/constants';
import { emptyToNull, getBoolean, getJson, getString } from '@/lib/form-data';
import { createServerSupabase } from '@/lib/supabase/server';
import { getAdminForAction } from '@/modules/auth/session';
import { removeStoredFiles } from '@/modules/media/storage';
import { TABLES } from '@/types/database';
import { settingsSchema } from './schema';

type StoredImagePaths = {
  logo_path?: string | null;
  favicon_path?: string | null;
  hero_image_path?: string | null;
  hero_extra_images?: unknown;
};

/** Salvar as configurações do site. */
export async function saveSiteSettingsAction(
  _previous: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const admin = await getAdminForAction();
  if (!admin) return failure(SESSION_EXPIRED_MESSAGE);

  const parsed = settingsSchema.safeParse({
    siteName: getString(formData, 'siteName'),
    tagline: getString(formData, 'tagline'),
    description: getString(formData, 'description'),
    logoPath: getString(formData, 'logoPath'),
    faviconPath: getString(formData, 'faviconPath'),

    heroEyebrow: getString(formData, 'heroEyebrow'),
    heroTitle: getString(formData, 'heroTitle'),
    heroSubtitle: getString(formData, 'heroSubtitle'),
    heroImagePaths: getJson(formData, 'heroImagePaths') ?? [],
    heroButtonLabel: getString(formData, 'heroButtonLabel'),
    heroButtonUrl: getString(formData, 'heroButtonUrl'),

    aboutTitle: getString(formData, 'aboutTitle'),
    aboutText: getString(formData, 'aboutText'),

    colorBrand: getString(formData, 'colorBrand'),
    colorAccent: getString(formData, 'colorAccent'),
    colorPaper: getString(formData, 'colorPaper'),

    contactEmail: getString(formData, 'contactEmail'),
    contactPhone: getString(formData, 'contactPhone'),
    contactWhatsapp: getString(formData, 'contactWhatsapp'),
    contactAddress: getString(formData, 'contactAddress'),

    socialLinks: {
      instagram: getString(formData, 'socialLinks.instagram'),
      facebook: getString(formData, 'socialLinks.facebook'),
      youtube: getString(formData, 'socialLinks.youtube'),
      tiktok: getString(formData, 'socialLinks.tiktok'),
      x: getString(formData, 'socialLinks.x'),
      linkedin: getString(formData, 'socialLinks.linkedin'),
    },

    footerText: getString(formData, 'footerText'),
    footerLinks: getJson(formData, 'footerLinks') ?? [],

    showPopularSection: getBoolean(formData, 'showPopularSection'),
  });

  if (!parsed.success) {
    return failure(VALIDATION_ERROR_MESSAGE, fieldErrorsFromZod(parsed.error));
  }

  const input = parsed.data;
  const supabase = await createServerSupabase();

  // Guarda os caminhos das imagens atuais, para apagar as que forem trocadas.
  const { data: currentData } = await supabase
    .from(TABLES.siteSettings)
    .select('*')
    .eq('id', 1)
    .maybeSingle();

  const current = ((currentData ?? {}) as unknown) as StoredImagePaths;

  const logoPath = emptyToNull(input.logoPath);
  const faviconPath = emptyToNull(input.faviconPath);

  // Banner: a primeira imagem fica em um campo; as demais, em uma lista.
  const heroPaths = Array.from(new Set(input.heroImagePaths));
  const heroImagePath = heroPaths[0] ?? null;
  const heroExtraImages = heroPaths.slice(1);

  // Só as redes sociais preenchidas são guardadas.
  const socialLinks = Object.fromEntries(
    Object.entries(input.socialLinks).filter(([, url]) => url !== ''),
  );

  const { error } = await supabase.from(TABLES.siteSettings).upsert({
    id: 1,
    site_name: input.siteName,
    tagline: emptyToNull(input.tagline),
    description: emptyToNull(input.description),
    logo_path: logoPath,
    favicon_path: faviconPath,
    hero_eyebrow: emptyToNull(input.heroEyebrow),
    hero_title: emptyToNull(input.heroTitle),
    hero_subtitle: emptyToNull(input.heroSubtitle),
    hero_image_path: heroImagePath,
    hero_extra_images: heroExtraImages,
    hero_button_label: emptyToNull(input.heroButtonLabel),
    hero_button_url: emptyToNull(input.heroButtonUrl),
    about_title: emptyToNull(input.aboutTitle),
    about_text: emptyToNull(input.aboutText),
    color_brand: input.colorBrand,
    color_accent: input.colorAccent,
    color_paper: input.colorPaper,
    contact_email: emptyToNull(input.contactEmail),
    contact_phone: emptyToNull(input.contactPhone),
    contact_whatsapp: emptyToNull(input.contactWhatsapp),
    contact_address: emptyToNull(input.contactAddress),
    social_links: socialLinks,
    footer_text: emptyToNull(input.footerText),
    footer_links: input.footerLinks,
    show_popular_section: input.showPopularSection,
  });

  if (error) {
    console.error('[configurações] Não foi possível salvar:', error.message);

    // Sem o script 6, o banco ainda não tem os campos novos do banner.
    if (error.message.includes('hero_eyebrow') || error.message.includes('hero_extra_images')) {
      return failure(
        'O banco de dados precisa de uma atualização. Rode o script 06-identidade-visual.sql no Supabase e salve de novo.',
      );
    }

    return failure(GENERIC_ERROR_MESSAGE);
  }

  // Apaga do armazenamento as imagens que deixaram de ser usadas.
  const previousHeroPaths: string[] = [];
  if (typeof current.hero_image_path === 'string') previousHeroPaths.push(current.hero_image_path);
  if (Array.isArray(current.hero_extra_images)) {
    for (const item of current.hero_extra_images) {
      if (typeof item === 'string') previousHeroPaths.push(item);
    }
  }

  await removeStoredFiles(supabase, BUCKETS.site, [
    current.logo_path && current.logo_path !== logoPath ? current.logo_path : null,
    current.favicon_path && current.favicon_path !== faviconPath ? current.favicon_path : null,
    ...previousHeroPaths.filter((path) => !heroPaths.includes(path)),
  ]);

  revalidatePublicSite();
  return success('Configurações salvas.');
}
