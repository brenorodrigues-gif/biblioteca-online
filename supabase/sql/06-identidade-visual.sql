-- =====================================================================
-- BIBLIOTECA ONLINE | SCRIPT 6 | IDENTIDADE VISUAL
-- ---------------------------------------------------------------------
-- O que faz:
--   1. Prepara o banner para ter um texto de abertura ("Bem-vindo à")
--      e até 3 imagens que se alternam.
--   2. Aplica as cores do tema escuro com dourado.
--   3. Ajusta os textos iniciais do banner, se ainda forem os de fábrica.
-- Rode depois dos scripts 1 a 5. Pode rodar mais de uma vez.
-- =====================================================================

-- 1. Novos campos do banner.
alter table public.site_settings
  add column if not exists hero_eyebrow text;

alter table public.site_settings
  add column if not exists hero_extra_images jsonb not null default '[]'::jsonb;

-- 2. Cores de fábrica do tema escuro.
alter table public.site_settings alter column color_brand set default '#c9a66b';
alter table public.site_settings alter column color_accent set default '#7d62a8';
alter table public.site_settings alter column color_paper set default '#0b0a11';
alter table public.site_settings alter column site_name set default 'Biblioteca Eterna';

-- 3. Aplica as cores e ajusta os textos que ainda não foram personalizados.
update public.site_settings
set
  color_brand = '#c9a66b',
  color_accent = '#7d62a8',
  color_paper = '#0b0a11',
  site_name = case
    when site_name = 'Biblioteca Online' then 'Biblioteca Eterna'
    else site_name
  end,
  tagline = case
    when tagline is null or tagline = 'Catálogo de livros' then 'Descubra. Leia. Sonhe.'
    else tagline
  end,
  hero_eyebrow = coalesce(hero_eyebrow, 'Bem-vindo à'),
  -- Título vazio = o banner mostra o nome da biblioteca.
  hero_title = case
    when hero_title = 'Conheça o acervo da biblioteca' then null
    else hero_title
  end,
  hero_subtitle = case
    when hero_subtitle is null
      or hero_subtitle = 'Capas, sinopses e informações editoriais de cada obra, reunidas em um só lugar.'
      then 'Descubra. Leia. Sonhe.'
    else hero_subtitle
  end,
  hero_button_label = case
    when hero_button_label is null or hero_button_label = 'Ver o catálogo' then 'Explorar o Catálogo'
    else hero_button_label
  end,
  hero_button_url = coalesce(hero_button_url, '/livros'),
  footer_text = case
    when footer_text = 'Catálogo digital de livros.' then null
    else footer_text
  end
where id = 1;

select 'Script 6 concluído: identidade visual aplicada.' as resultado;
