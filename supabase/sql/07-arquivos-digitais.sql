-- =====================================================================
-- BIBLIOTECA ONLINE | SCRIPT 7 | ARQUIVOS DIGITAIS (PDF)
-- ---------------------------------------------------------------------
-- Cria o armazenamento privado dos livros em PDF e a tabela que liga
-- cada livro ao seu arquivo digital.
-- Execute no Supabase > SQL Editor > New query > Run.
-- Pode executar mais de uma vez.
--
-- IMPORTANTE SOBRE ACESSO:
-- Visitantes leem PDFs publicados por meio de links temporarios assinados pelo
-- servidor. O bucket e privado e a chave secreta nunca vai ao navegador.
-- O envio e a remocao ficam restritos a administradores. Quando houver
-- assinaturas, o servidor devera validar a assinatura antes de assinar o link.
-- Um leitor no navegador nao oferece DRM nem impede capturas.
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- 1. REGISTRO DO ARQUIVO DIGITAL
-- ---------------------------------------------------------------------

create table if not exists public.book_documents (
  book_id uuid primary key references public.books (id) on delete cascade,
  storage_path text not null unique,
  original_file_name text not null,
  file_size bigint not null,
  mime_type text not null default 'application/pdf',
  uploaded_at timestamptz not null default now(),
  constraint book_documents_pdf_mime check (mime_type = 'application/pdf'),
  constraint book_documents_file_size check (file_size > 0 and file_size <= 52428800)
);

comment on table public.book_documents is
  'Arquivo PDF principal de cada livro, usado pelo leitor online.';

alter table public.book_documents enable row level security;

-- O visitante só encontra o PDF de um livro publicado.
drop policy if exists book_documents_select on public.book_documents;
create policy book_documents_select on public.book_documents
  for select to anon, authenticated
  using (
    (select public.is_admin())
    or exists (
      select 1
      from public.books b
      where b.id = book_documents.book_id
        and b.status = 'published'
    )
  );

drop policy if exists book_documents_insert on public.book_documents;
create policy book_documents_insert on public.book_documents
  for insert to authenticated
  with check ((select public.is_admin()));

drop policy if exists book_documents_update on public.book_documents;
create policy book_documents_update on public.book_documents
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists book_documents_delete on public.book_documents;
create policy book_documents_delete on public.book_documents
  for delete to authenticated
  using ((select public.is_admin()));

-- Permissoes SQL explicitas. As politicas RLS abaixo continuam sendo a
-- barreira de seguranca: visitantes so leem PDFs de livros publicados e
-- somente administradores podem inserir, atualizar ou apagar vinculos.
grant select on table public.book_documents to anon, authenticated;
grant insert, update, delete on table public.book_documents to authenticated;
grant all on table public.book_documents to service_role;

-- ---------------------------------------------------------------------
-- 2. BUCKET PRIVADO PARA PDFs
-- ---------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'book-pdfs',
  'book-pdfs',
  false,
  52428800,
  array['application/pdf']
)
on conflict (id) do update
set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- O bucket continua privado: somente administradores acessam pela chave
-- publica/autenticada. O servidor usa a chave secreta para assinar URLs curtas.
drop policy if exists book_pdfs_read_published on storage.objects;
create policy book_pdfs_read_published on storage.objects
  for select to authenticated
  using (
    bucket_id = 'book-pdfs'
    and (select public.is_admin())
  );

-- Somente administradores podem enviar PDFs.
drop policy if exists book_pdfs_admin_insert on storage.objects;
create policy book_pdfs_admin_insert on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'book-pdfs'
    and (select public.is_admin())
  );

-- Somente administradores podem substituir PDFs.
drop policy if exists book_pdfs_admin_update on storage.objects;
create policy book_pdfs_admin_update on storage.objects
  for update to authenticated
  using (
    bucket_id = 'book-pdfs'
    and (select public.is_admin())
  )
  with check (
    bucket_id = 'book-pdfs'
    and (select public.is_admin())
  );

-- Somente administradores podem apagar PDFs.
drop policy if exists book_pdfs_admin_delete on storage.objects;
create policy book_pdfs_admin_delete on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'book-pdfs'
    and (select public.is_admin())
  );

commit;

-- Atualiza imediatamente o catalogo da API REST do Supabase.
notify pgrst, 'reload schema';

select 'Script 7 concluido: arquivos PDF e leitor online preparados.' as resultado;
