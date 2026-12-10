/**
 * Formato das tabelas do banco, do jeito que o Supabase devolve os dados.
 * Espelha os scripts de supabase/sql: se uma tabela mudar lá, mude aqui.
 *
 * Campos guardados em JSON chegam como "unknown" (formato ainda não
 * conferido). Cada módulo confere e converte esses campos antes de usar.
 */

import type { BookImageKind, BookStatus, InstitutionalPageSlug } from '@/lib/constants';

export type CategoryRow = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  image_path: string | null;
  icon: string | null;
  display_order: number;
  created_at: string;
  updated_at: string;
};

export type AuthorRow = {
  id: string;
  slug: string;
  name: string;
  bio: string | null;
  photo_path: string | null;
  created_at: string;
  updated_at: string;
};

export type BookRow = {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  synopsis: string | null;
  /** Texto formatado (JSON). Veja src/lib/rich-text.ts. */
  description: unknown;
  category_id: string | null;
  genre: string | null;
  publisher: string | null;
  publication_year: number | null;
  page_count: number | null;
  language: string | null;
  format: string | null;
  isbn: string | null;
  edition: string | null;
  dimensions: string | null;
  /** Lista de pares { label, value } (JSON). */
  extra_info: unknown;
  status: BookStatus;
  published_at: string | null;
  is_featured: boolean;
  is_new_release: boolean;
  display_order: number;
  view_count: number;
  seo_title: string | null;
  seo_description: string | null;
  created_at: string;
  updated_at: string;
};

export type BookAuthorRow = {
  book_id: string;
  author_id: string;
  sort_order: number;
};

export type BookImageRow = {
  id: string;
  book_id: string;
  kind: BookImageKind;
  storage_path: string;
  alt_text: string | null;
  width: number | null;
  height: number | null;
  sort_order: number;
  created_at: string;
};

/** Arquivo PDF principal usado pelo leitor online de cada livro. */
export type BookDocumentRow = {
  book_id: string;
  storage_path: string;
  original_file_name: string;
  file_size: number;
  mime_type: 'application/pdf';
  uploaded_at: string;
};

export type SiteSettingsRow = {
  id: number;
  site_name: string;
  tagline: string | null;
  description: string | null;
  logo_path: string | null;
  favicon_path: string | null;
  /** Texto de abertura do banner. Exemplo: "Bem-vindo à". Criado pelo script 6. */
  hero_eyebrow?: string | null;
  hero_title: string | null;
  hero_subtitle: string | null;
  /** Primeira imagem do banner. */
  hero_image_path: string | null;
  /** Demais imagens do banner: lista de caminhos (JSON). Criado pelo script 6. */
  hero_extra_images?: unknown;
  hero_button_label: string | null;
  hero_button_url: string | null;
  about_title: string | null;
  about_text: string | null;
  color_brand: string;
  color_accent: string;
  color_paper: string;
  contact_email: string | null;
  contact_phone: string | null;
  contact_whatsapp: string | null;
  contact_address: string | null;
  /** Objeto { instagram: 'https://...', ... } (JSON). */
  social_links: unknown;
  footer_text: string | null;
  /** Lista de pares { label, url } (JSON). */
  footer_links: unknown;
  show_popular_section: boolean;
  updated_at: string;
};

export type PageRow = {
  slug: InstitutionalPageSlug;
  title: string;
  /** Texto formatado (JSON). Veja src/lib/rich-text.ts. */
  content: unknown;
  seo_description: string | null;
  updated_at: string;
};

export type AdminUserRow = {
  user_id: string;
  full_name: string | null;
  created_at: string;
};

/** Linha devolvida pela função de busca do catálogo (search_books). */
export type SearchBooksRow = {
  book_id: string;
  total_count: number;
};

/** Nomes das tabelas, para evitar erros de digitação no código. */
export const TABLES = {
  categories: 'categories',
  authors: 'authors',
  books: 'books',
  bookAuthors: 'book_authors',
  bookImages: 'book_images',
  bookDocuments: 'book_documents',
  siteSettings: 'site_settings',
  pages: 'pages',
  adminUsers: 'admin_users',
} as const;

/** Nomes das funções do banco que o site chama. */
export const DB_FUNCTIONS = {
  searchBooks: 'search_books',
  isAdmin: 'is_admin',
  incrementBookView: 'increment_book_view',
} as const;
