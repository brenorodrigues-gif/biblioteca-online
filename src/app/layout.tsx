import type { Metadata } from 'next';
import { Cormorant_Garamond, Schibsted_Grotesk } from 'next/font/google';
import type { CSSProperties, ReactNode } from 'react';
import { getSiteUrl } from '@/lib/env';
import { getSiteSettings } from '@/modules/settings/queries';
import { themeVariables } from '@/modules/settings/types';
import './globals.css';

/**
 * Moldura geral: vale para o site inteiro, área pública e painel.
 * Carrega as fontes, aplica as cores escolhidas no painel e define
 * as informações que buscadores e redes sociais leem.
 */

// Letra serifada do site: títulos, menus e textos.
const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
});

// Letra sem serifa, usada só nos formulários e tabelas do painel.
const schibsted = Schibsted_Grotesk({
  subsets: ['latin'],
  variable: '--font-schibsted',
  display: 'swap',
});

// As páginas públicas ficam guardadas em cache por até 1 hora.
// Qualquer alteração feita no painel renova o cache na hora.
export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const description = settings.description || settings.tagline || undefined;
  const banner = settings.hero.images[0]?.url;

  return {
    metadataBase: new URL(getSiteUrl()),

    verification: {
      google: '<meta name="google-site-verification" content="1lZ9mGKaUacLwBbMJlr8c_LyKBgi0tgiApFSDQSKJY4" />',
    },

    title: {
      default: settings.siteName,
      template: `%s | ${settings.siteName}`,
    },
    description,
    applicationName: settings.siteName,
    icons: {
      icon: settings.faviconUrl ?? '/favicon-padrao.svg',
    },
    openGraph: {
      type: 'website',
      locale: 'pt_BR',
      siteName: settings.siteName,
      title: settings.siteName,
      description,
      images: banner ? [{ url: banner }] : undefined,
    },
    twitter: {
      card: banner ? 'summary_large_image' : 'summary',
    },
  };
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const settings = await getSiteSettings();

  const style = {
    ...themeVariables(settings),
    colorScheme: settings.colors.scheme,
  } as CSSProperties;

  return (
    <html lang="pt-BR" className={`${cormorant.variable} ${schibsted.variable}`} style={style}>
      <body className="bg-paper font-serif text-ink">{children}</body>
    </html>
  );
}
