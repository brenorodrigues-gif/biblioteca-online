/**
 * Valores fixos usados em várias partes do sistema.
 * Alterar algo aqui muda o comportamento do site inteiro.
 */

export const DEFAULT_SITE_NAME = 'Biblioteca Eterna';

export const ADMIN_HOME_PATH = '/admin';
export const ADMIN_LOGIN_PATH = '/admin/login';

/** Nomes dos buckets (pastas de arquivos) no armazenamento do Supabase. */
export const BUCKETS = {
  books: 'book-images',
  site: 'site-assets',
  pdfs: 'book-pdfs',
} as const;

export type BucketName = (typeof BUCKETS)[keyof typeof BUCKETS];

/** Limite dos PDFs enviados para leitura online. */
export const BOOK_PDF_MAX_BYTES = 50 * 1024 * 1024;
export const BOOK_PDF_MAX_MEGABYTES = 50;

/**
 * Regras para envio de imagens.
 * As mesmas regras existem no banco (supabase/sql/03-armazenamento.sql).
 */
export const IMAGE_RULES = {
  maxBytes: 5 * 1024 * 1024,
  maxMegabytes: 5,
  acceptedTypes: ['image/jpeg', 'image/png', 'image/webp'] as readonly string[],
  acceptAttribute: 'image/jpeg,image/png,image/webp',
  /** Lado maior da imagem, em pixels, depois da redução feita no navegador. */
  maxDimension: 2000,
  outputType: 'image/webp',
  outputQuality: 0.86,
} as const;

/** Quantas imagens o banner da página inicial aceita. Elas se alternam. */
export const HERO_MAX_IMAGES = 3;

/** Tipos de imagem de um livro. */
export const BOOK_IMAGE_KINDS = [
  'front_cover',
  'back_cover',
  'spine',
  'front_flap',
  'back_flap',
  'gallery',
] as const;

export type BookImageKind = (typeof BOOK_IMAGE_KINDS)[number];

export const BOOK_IMAGE_KIND_LABELS: Record<BookImageKind, string> = {
  front_cover: 'Capa frontal',
  back_cover: 'Contracapa',
  spine: 'Lombada',
  front_flap: 'Orelha frontal',
  back_flap: 'Orelha traseira',
  gallery: 'Galeria',
};

/** Tipos que aceitam uma única imagem por livro. A galeria aceita várias. */
export const SINGLE_IMAGE_KINDS = [
  'front_cover',
  'back_cover',
  'spine',
  'front_flap',
  'back_flap',
] as const satisfies readonly BookImageKind[];

export const GALLERY_MAX_IMAGES = 12;

/** Situação de um livro. */
export const BOOK_STATUSES = ['draft', 'published'] as const;

export type BookStatus = (typeof BOOK_STATUSES)[number];

export const BOOK_STATUS_LABELS: Record<BookStatus, string> = {
  draft: 'Rascunho',
  published: 'Publicado',
};

/** Quantidade de itens por página. */
export const CATALOG_PAGE_SIZE = 24;
export const ADMIN_PAGE_SIZE = 20;

/** Opções de ordenação do catálogo. O valor aparece no endereço da página. */
export const CATALOG_SORT_OPTIONS = [
  { value: 'ordem', label: 'Seleção da biblioteca' },
  { value: 'recentes', label: 'Adicionados recentemente' },
  { value: 'titulo', label: 'Título, de A a Z' },
  { value: 'titulo-desc', label: 'Título, de Z a A' },
  { value: 'ano', label: 'Ano de publicação, do mais novo' },
] as const;

export type CatalogSort = (typeof CATALOG_SORT_OPTIONS)[number]['value'];

export const DEFAULT_CATALOG_SORT: CatalogSort = 'ordem';

/** Quantos itens cada seção mostra. */
export const SECTION_LIMITS = {
  featured: 10,
  releases: 10,
  popular: 10,
  categories: 12,
  related: 5,
  latestInDashboard: 5,
} as const;

/** Páginas institucionais. São fixas: o painel edita o texto, não a lista. */
export const INSTITUTIONAL_PAGES = [
  { slug: 'sobre', path: '/sobre', label: 'Sobre a biblioteca' },
  { slug: 'contato', path: '/contato', label: 'Contato' },
  { slug: 'privacidade', path: '/privacidade', label: 'Política de privacidade' },
  { slug: 'termos', path: '/termos', label: 'Termos de uso' },
] as const;

export type InstitutionalPageSlug = (typeof INSTITUTIONAL_PAGES)[number]['slug'];

/** Redes sociais que o painel permite preencher. */
export const SOCIAL_NETWORKS = [
  { key: 'instagram', label: 'Instagram' },
  { key: 'facebook', label: 'Facebook' },
  { key: 'youtube', label: 'YouTube' },
  { key: 'tiktok', label: 'TikTok' },
  { key: 'x', label: 'X (Twitter)' },
  { key: 'linkedin', label: 'LinkedIn' },
] as const;

export type SocialNetworkKey = (typeof SOCIAL_NETWORKS)[number]['key'];

/**
 * Cores iniciais do site: tema escuro com dourado.
 * São as mesmas de src/app/globals.css e de supabase/sql/06-identidade-visual.sql.
 */
export const DEFAULT_COLORS = {
  brand: '#c9a66b',
  accent: '#7d62a8',
  paper: '#0b0a11',
  ink: '#f1eadf',
} as const;
