import type { MetadataRoute } from 'next';
import { getSiteUrl } from '@/lib/env';

/** Regras para os buscadores: o painel e o leitor de PDF não devem aparecer no Google. */
export default function robots(): MetadataRoute.Robots {
  const base = getSiteUrl();

  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/ler/'] }],
    sitemap: `${base}/sitemap.xml`,
  };
}
