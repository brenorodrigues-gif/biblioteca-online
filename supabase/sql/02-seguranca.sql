-- =====================================================================
-- BIBLIOTECA ONLINE | SCRIPT 2 DE 5 | SEGURANÇA
-- ---------------------------------------------------------------------
-- O que faz: define quem pode ler e quem pode alterar cada tabela.
--   - Visitante: só lê o que está publicado. Não altera nada.
--   - Administrador: lê e altera tudo pelo painel.
-- Rode depois do script 1. Pode rodar mais de uma vez.
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. QUEM É ADMINISTRADOR
-- ---------------------------------------------------------------------
-- Responde "sim" quando a pessoa logada está na tabela admin_users.

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users au
    where au.user_id = (select auth.uid())
  );
$$;


-- ---------------------------------------------------------------------
-- 2. LIGA A PROTEÇÃO EM TODAS AS TABELAS
-- ---------------------------------------------------------------------
-- Com a proteção ligada, ninguém acessa nada sem uma regra que permita.

alter table public.categories enable row level security;
alter table public.authors enable row level security;
alter table public.books enable row level security;
alter table public.book_authors enable row level security;
alter table public.book_images enable row level security;
alter table public.site_settings enable row level security;
alter table public.pages enable row level security;
alter table public.admin_users enable row level security;


-- ---------------------------------------------------------------------
-- 3. REGRAS DE CADA TABELA
-- ---------------------------------------------------------------------

-- LIVROS: visitante vê só os publicados; administrador vê e altera tudo.
drop policy if exists books_select on public.books;
create policy books_select on public.books
  for select to anon, authenticated
  using (status = 'published' or (select public.is_admin()));

drop policy if exists books_insert on public.books;
create policy books_insert on public.books
  for insert to authenticated
  with check ((select public.is_admin()));

drop policy if exists books_update on public.books;
create policy books_update on public.books
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists books_delete on public.books;
create policy books_delete on public.books
  for delete to authenticated
  using ((select public.is_admin()));

-- IMAGENS DOS LIVROS: visíveis só quando o livro está publicado.
drop policy if exists book_images_select on public.book_images;
create policy book_images_select on public.book_images
  for select to anon, authenticated
  using (
    (select public.is_admin())
    or exists (
      select 1
      from public.books b
      where b.id = book_images.book_id
        and b.status = 'published'
    )
  );

drop policy if exists book_images_insert on public.book_images;
create policy book_images_insert on public.book_images
  for insert to authenticated
  with check ((select public.is_admin()));

drop policy if exists book_images_update on public.book_images;
create policy book_images_update on public.book_images
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists book_images_delete on public.book_images;
create policy book_images_delete on public.book_images
  for delete to authenticated
  using ((select public.is_admin()));

-- LIGAÇÃO LIVRO-AUTOR: visível só quando o livro está publicado.
drop policy if exists book_authors_select on public.book_authors;
create policy book_authors_select on public.book_authors
  for select to anon, authenticated
  using (
    (select public.is_admin())
    or exists (
      select 1
      from public.books b
      where b.id = book_authors.book_id
        and b.status = 'published'
    )
  );

drop policy if exists book_authors_insert on public.book_authors;
create policy book_authors_insert on public.book_authors
  for insert to authenticated
  with check ((select public.is_admin()));

drop policy if exists book_authors_update on public.book_authors;
create policy book_authors_update on public.book_authors
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists book_authors_delete on public.book_authors;
create policy book_authors_delete on public.book_authors
  for delete to authenticated
  using ((select public.is_admin()));

-- AUTORES: todos leem; só o administrador altera.
drop policy if exists authors_select on public.authors;
create policy authors_select on public.authors
  for select to anon, authenticated
  using (true);

drop policy if exists authors_insert on public.authors;
create policy authors_insert on public.authors
  for insert to authenticated
  with check ((select public.is_admin()));

drop policy if exists authors_update on public.authors;
create policy authors_update on public.authors
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists authors_delete on public.authors;
create policy authors_delete on public.authors
  for delete to authenticated
  using ((select public.is_admin()));

-- CATEGORIAS: todos leem; só o administrador altera.
drop policy if exists categories_select on public.categories;
create policy categories_select on public.categories
  for select to anon, authenticated
  using (true);

drop policy if exists categories_insert on public.categories;
create policy categories_insert on public.categories
  for insert to authenticated
  with check ((select public.is_admin()));

drop policy if exists categories_update on public.categories;
create policy categories_update on public.categories
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists categories_delete on public.categories;
create policy categories_delete on public.categories
  for delete to authenticated
  using ((select public.is_admin()));

-- CONFIGURAÇÕES DO SITE: todos leem; só o administrador altera.
drop policy if exists site_settings_select on public.site_settings;
create policy site_settings_select on public.site_settings
  for select to anon, authenticated
  using (true);

drop policy if exists site_settings_insert on public.site_settings;
create policy site_settings_insert on public.site_settings
  for insert to authenticated
  with check ((select public.is_admin()));

drop policy if exists site_settings_update on public.site_settings;
create policy site_settings_update on public.site_settings
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- PÁGINAS INSTITUCIONAIS: todos leem; só o administrador altera.
drop policy if exists pages_select on public.pages;
create policy pages_select on public.pages
  for select to anon, authenticated
  using (true);

drop policy if exists pages_insert on public.pages;
create policy pages_insert on public.pages
  for insert to authenticated
  with check ((select public.is_admin()));

drop policy if exists pages_update on public.pages;
create policy pages_update on public.pages
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- ADMINISTRADORES: cada um vê o próprio registro. Ninguém altera a lista
-- pelo site: isso só é feito aqui, no painel do Supabase (script 5).
drop policy if exists admin_users_select on public.admin_users;
create policy admin_users_select on public.admin_users
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));


-- ---------------------------------------------------------------------
-- 4. PERMISSÕES DE ACESSO
-- ---------------------------------------------------------------------
-- O Supabase só deixa o site enxergar uma tabela quando existe uma
-- permissão explícita. As regras acima continuam valendo por cima destas.

grant usage on schema public to anon, authenticated, service_role;

-- Visitantes e administradores podem ler.
grant select on table
  public.categories,
  public.authors,
  public.books,
  public.book_authors,
  public.book_images,
  public.site_settings,
  public.pages
to anon, authenticated;

-- Só quem está logado pode tentar alterar (e as regras exigem ser administrador).
grant insert, update, delete on table
  public.categories,
  public.authors,
  public.books,
  public.book_authors,
  public.book_images
to authenticated;

grant insert, update on table
  public.site_settings,
  public.pages
to authenticated;

-- Lista de administradores: visitante não tem acesso; logado só lê.
revoke all on table public.admin_users from anon;
revoke insert, update, delete on table public.admin_users from authenticated;
grant select on table public.admin_users to authenticated;

-- Acesso interno do Supabase (usado por integrações futuras no servidor).
grant all on table
  public.categories,
  public.authors,
  public.books,
  public.book_authors,
  public.book_images,
  public.site_settings,
  public.pages,
  public.admin_users
to service_role;

-- Funções que o site pode chamar.
grant execute on function public.normalize_text(text)
  to anon, authenticated, service_role;

grant execute on function public.search_books(text, text, text, text, text, integer, integer)
  to anon, authenticated, service_role;

grant execute on function public.is_admin()
  to anon, authenticated, service_role;

grant execute on function public.increment_book_view(text)
  to anon, authenticated, service_role;


select 'Script 2 concluído: regras de segurança aplicadas.' as resultado;
