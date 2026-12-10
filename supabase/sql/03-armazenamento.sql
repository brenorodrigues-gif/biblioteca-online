-- =====================================================================
-- BIBLIOTECA ONLINE | SCRIPT 3 DE 5 | ARMAZENAMENTO DE IMAGENS
-- ---------------------------------------------------------------------
-- O que faz: cria os dois lugares onde as imagens ficam guardadas.
--   - book-images: capas, contracapas, lombadas, orelhas e galeria.
--   - site-assets: logotipo, favicon, banner, categorias e autores.
-- Qualquer pessoa pode VER as imagens. Só o administrador envia e apaga.
-- Aceita JPG, PNG e WebP, com até 5 MB por arquivo.
-- Rode depois do script 2. Pode rodar mais de uma vez.
-- =====================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('book-images', 'book-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('site-assets', 'site-assets', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Administrador pode listar os arquivos.
drop policy if exists biblioteca_admin_select on storage.objects;
create policy biblioteca_admin_select on storage.objects
  for select to authenticated
  using (
    bucket_id in ('book-images', 'site-assets')
    and (select public.is_admin())
  );

-- Administrador pode enviar arquivos.
drop policy if exists biblioteca_admin_insert on storage.objects;
create policy biblioteca_admin_insert on storage.objects
  for insert to authenticated
  with check (
    bucket_id in ('book-images', 'site-assets')
    and (select public.is_admin())
  );

-- Administrador pode substituir arquivos.
drop policy if exists biblioteca_admin_update on storage.objects;
create policy biblioteca_admin_update on storage.objects
  for update to authenticated
  using (
    bucket_id in ('book-images', 'site-assets')
    and (select public.is_admin())
  )
  with check (
    bucket_id in ('book-images', 'site-assets')
    and (select public.is_admin())
  );

-- Administrador pode apagar arquivos.
drop policy if exists biblioteca_admin_delete on storage.objects;
create policy biblioteca_admin_delete on storage.objects
  for delete to authenticated
  using (
    bucket_id in ('book-images', 'site-assets')
    and (select public.is_admin())
  );


select 'Script 3 concluído: armazenamento de imagens criado.' as resultado;
