-- =====================================================================
-- BIBLIOTECA ONLINE | SCRIPT 1 DE 5 | ESTRUTURA
-- ---------------------------------------------------------------------
-- O que faz: cria as tabelas onde a biblioteca guarda livros, autores,
--            categorias, imagens, páginas e configurações.
-- Onde rodar: painel do Supabase > SQL Editor > colar tudo > Run.
-- Pode rodar mais de uma vez: ele não apaga nada que já existe.
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. FUNÇÕES DE APOIO
-- ---------------------------------------------------------------------

-- Atualiza a data de alteração sempre que um registro muda.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- Tira acentos e maiúsculas de um texto.
-- É o que faz a busca encontrar "José" quando alguém digita "jose".
create or replace function public.normalize_text(input_text text)
returns text
language sql
immutable
set search_path = ''
as $$
  select translate(
    lower(coalesce(input_text, '')),
    'áàâãäåéèêëíìîïóòôõöúùûüçñýÿÁÀÂÃÄÅÉÈÊËÍÌÎÏÓÒÔÕÖÚÙÛÜÇÑÝ',
    'aaaaaaeeeeiiiiooooouuuucnyyaaaaaaeeeeiiiiooooouuuucny'
  );
$$;


-- ---------------------------------------------------------------------
-- 2. TABELAS
-- ---------------------------------------------------------------------

-- Categorias: as seções do catálogo (Romance, Poesia, Infantil...).
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text,
  image_path text,
  icon text,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint categories_slug_format check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  constraint categories_name_length check (char_length(name) between 1 and 120)
);

-- Autores.
create table if not exists public.authors (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  bio text,
  photo_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint authors_slug_format check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  constraint authors_name_length check (char_length(name) between 1 and 160)
);

-- Livros.
create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  subtitle text,
  synopsis text,
  description jsonb not null default '{"type":"doc","content":[]}'::jsonb,
  category_id uuid references public.categories (id) on delete set null,
  genre text,
  publisher text,
  publication_year integer,
  page_count integer,
  language text,
  format text,
  isbn text,
  edition text,
  dimensions text,
  extra_info jsonb not null default '[]'::jsonb,
  status text not null default 'draft',
  published_at timestamptz,
  is_featured boolean not null default false,
  is_new_release boolean not null default false,
  display_order integer not null default 0,
  view_count bigint not null default 0,
  seo_title text,
  seo_description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint books_slug_format check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  constraint books_title_length check (char_length(title) between 1 and 300),
  constraint books_status_valid check (status in ('draft', 'published')),
  constraint books_year_range check (publication_year is null or publication_year between 1000 and 2200),
  constraint books_page_count_positive check (page_count is null or page_count > 0)
);

-- Ligação entre livros e autores: um livro pode ter vários autores.
create table if not exists public.book_authors (
  book_id uuid not null references public.books (id) on delete cascade,
  author_id uuid not null references public.authors (id) on delete cascade,
  sort_order integer not null default 0,
  primary key (book_id, author_id)
);

-- Imagens dos livros: capa, contracapa, lombada, orelhas e galeria.
create table if not exists public.book_images (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books (id) on delete cascade,
  kind text not null,
  storage_path text not null unique,
  alt_text text,
  width integer,
  height integer,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  constraint book_images_kind_valid check (
    kind in ('front_cover', 'back_cover', 'spine', 'front_flap', 'back_flap', 'gallery')
  )
);

-- Configurações do site: uma única linha com nome, cores, banner e contatos.
create table if not exists public.site_settings (
  id smallint primary key default 1,
  site_name text not null default 'Biblioteca Online',
  tagline text,
  description text,
  logo_path text,
  favicon_path text,
  hero_title text,
  hero_subtitle text,
  hero_image_path text,
  hero_button_label text,
  hero_button_url text,
  about_title text,
  about_text text,
  color_brand text not null default '#14523f',
  color_accent text not null default '#d9a21b',
  color_paper text not null default '#f7f8f5',
  contact_email text,
  contact_phone text,
  contact_whatsapp text,
  contact_address text,
  social_links jsonb not null default '{}'::jsonb,
  footer_text text,
  footer_links jsonb not null default '[]'::jsonb,
  show_popular_section boolean not null default false,
  updated_at timestamptz not null default now(),
  constraint site_settings_single_row check (id = 1)
);

-- Páginas institucionais: Sobre, Contato, Privacidade e Termos.
create table if not exists public.pages (
  slug text primary key,
  title text not null,
  content jsonb not null default '{"type":"doc","content":[]}'::jsonb,
  seo_description text,
  updated_at timestamptz not null default now(),
  constraint pages_slug_valid check (slug in ('sobre', 'contato', 'privacidade', 'termos'))
);

-- Administradores: quem pode entrar no painel.
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  created_at timestamptz not null default now()
);

comment on table public.categories is 'Categorias do catálogo.';
comment on table public.authors is 'Autores dos livros.';
comment on table public.books is 'Livros do catálogo.';
comment on table public.book_authors is 'Qual autor assina qual livro.';
comment on table public.book_images is 'Imagens de cada livro.';
comment on table public.site_settings is 'Configurações do site (uma única linha).';
comment on table public.pages is 'Textos das páginas institucionais.';
comment on table public.admin_users is 'Quem pode entrar no painel administrativo.';


-- ---------------------------------------------------------------------
-- 3. ÍNDICES (deixam as consultas rápidas)
-- ---------------------------------------------------------------------

create index if not exists books_status_order_idx
  on public.books (status, display_order, published_at desc);

create index if not exists books_category_idx
  on public.books (category_id);

create index if not exists book_authors_author_idx
  on public.book_authors (author_id);

create index if not exists book_images_book_idx
  on public.book_images (book_id, kind, sort_order);

-- Cada livro tem no máximo uma capa, uma contracapa, uma lombada e uma de
-- cada orelha. A galeria pode ter várias imagens.
create unique index if not exists book_images_one_per_kind_idx
  on public.book_images (book_id, kind)
  where kind <> 'gallery';


-- ---------------------------------------------------------------------
-- 4. AUTOMATISMOS
-- ---------------------------------------------------------------------

-- Ao publicar um livro pela primeira vez, registra a data de publicação.
create or replace function public.books_set_published_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status = 'published' and new.published_at is null then
    new.published_at := now();
  end if;
  return new;
end;
$$;

drop trigger if exists books_set_published_at on public.books;
create trigger books_set_published_at
  before insert or update on public.books
  for each row execute function public.books_set_published_at();

-- A data de alteração do livro não muda quando só o contador de visitas sobe.
drop trigger if exists books_set_updated_at on public.books;
create trigger books_set_updated_at
  before update on public.books
  for each row
  when (old.view_count is not distinct from new.view_count)
  execute function public.set_updated_at();

drop trigger if exists categories_set_updated_at on public.categories;
create trigger categories_set_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

drop trigger if exists authors_set_updated_at on public.authors;
create trigger authors_set_updated_at
  before update on public.authors
  for each row execute function public.set_updated_at();

drop trigger if exists site_settings_set_updated_at on public.site_settings;
create trigger site_settings_set_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

drop trigger if exists pages_set_updated_at on public.pages;
create trigger pages_set_updated_at
  before update on public.pages
  for each row execute function public.set_updated_at();


-- ---------------------------------------------------------------------
-- 5. BUSCA DO CATÁLOGO
-- ---------------------------------------------------------------------
-- Procura livros por título, subtítulo ou autor, sem diferenciar acentos.
-- Também filtra por categoria e por autor, ordena e divide em páginas.
-- Devolve os identificadores dos livros da página e o total encontrado.
--
-- p_status: 'published' (padrão), 'draft' ou 'all'.
--           As regras de segurança continuam valendo: visitantes nunca
--           recebem rascunhos, mesmo pedindo 'all'.
-- p_sort:   'ordem' (padrão), 'recentes', 'criados', 'titulo',
--           'titulo-desc' ou 'ano'.

create or replace function public.search_books(
  p_search text default null,
  p_category text default null,
  p_author text default null,
  p_status text default 'published',
  p_sort text default 'ordem',
  p_limit integer default 24,
  p_offset integer default 0
)
returns table (book_id uuid, total_count bigint)
language sql
stable
set search_path = ''
as $$
  with needle as (
    select public.normalize_text(btrim(coalesce(p_search, ''))) as term
  ),
  filtered as (
    select
      b.id,
      b.title,
      b.display_order,
      b.published_at,
      b.created_at,
      b.publication_year
    from public.books b
    cross join needle n
    where (
        coalesce(p_status, 'published') = 'all'
        or b.status = coalesce(p_status, 'published')
      )
      and (
        n.term = ''
        or strpos(public.normalize_text(b.title || ' ' || coalesce(b.subtitle, '')), n.term) > 0
        or exists (
          select 1
          from public.book_authors ba
          join public.authors a on a.id = ba.author_id
          where ba.book_id = b.id
            and strpos(public.normalize_text(a.name), n.term) > 0
        )
      )
      and (
        coalesce(p_category, '') = ''
        or exists (
          select 1
          from public.categories c
          where c.id = b.category_id
            and c.slug = p_category
        )
      )
      and (
        coalesce(p_author, '') = ''
        or exists (
          select 1
          from public.book_authors ba
          join public.authors a on a.id = ba.author_id
          where ba.book_id = b.id
            and a.slug = p_author
        )
      )
  )
  select
    f.id as book_id,
    count(*) over () as total_count
  from filtered f
  order by
    case when p_sort = 'titulo' then public.normalize_text(f.title) end asc,
    case when p_sort = 'titulo-desc' then public.normalize_text(f.title) end desc,
    case when p_sort = 'recentes' then f.published_at end desc nulls last,
    case when p_sort = 'criados' then f.created_at end desc nulls last,
    case when p_sort = 'ano' then f.publication_year end desc nulls last,
    f.display_order asc,
    f.created_at desc,
    f.id asc
  limit greatest(1, least(coalesce(p_limit, 24), 100))
  offset greatest(0, coalesce(p_offset, 0));
$$;


-- ---------------------------------------------------------------------
-- 6. CONTADOR DE VISITAS
-- ---------------------------------------------------------------------
-- Soma 1 visita a um livro publicado. Não guarda quem visitou.
-- É a única alteração que um visitante consegue fazer no banco.

create or replace function public.increment_book_view(p_slug text)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.books
     set view_count = view_count + 1
   where slug = p_slug
     and status = 'published';
$$;


select 'Script 1 concluído: tabelas criadas.' as resultado;
