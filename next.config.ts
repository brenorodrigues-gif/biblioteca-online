import type { NextConfig } from 'next';

/**
 * Configuração do Next.js.
 * Você não precisa editar este arquivo para usar a biblioteca.
 */

/** Descobre o endereço do Supabase para liberar as imagens guardadas lá. */
function supabaseHostname(): string | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) return null;
  try {
    return new URL(url).hostname;
  } catch {
    return null;
  }
}

const hostname = supabaseHostname();

const nextConfig: NextConfig = {
  poweredByHeader: false,

  images: {
    // Para desligar a otimização de imagens da Vercel, crie a variável de
    // ambiente DISABLE_IMAGE_OPTIMIZATION com o valor true.
    unoptimized: process.env.DISABLE_IMAGE_OPTIMIZATION === 'true',
    remotePatterns: [
      {
        protocol: 'https',
        hostname: hostname ?? '**.supabase.co',
        pathname: '/storage/v1/object/public/**',
      },
    ],
    // Poucos tamanhos padronizados: menos transformações de imagem na Vercel.
    deviceSizes: [640, 828, 1200, 1920],
    imageSizes: [96, 160, 256, 384],
    // Cada imagem enviada recebe um nome único, então pode ficar 31 dias em cache.
    minimumCacheTTL: 2678400,
  },

  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
      {
        // O painel nunca deve aparecer em buscadores.
        source: '/admin/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
    ];
  },
};

export default nextConfig;
