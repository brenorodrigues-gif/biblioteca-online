-- =====================================================================
-- BIBLIOTECA ONLINE | SCRIPT 4 DE 5 | DADOS INICIAIS
-- ---------------------------------------------------------------------
-- O que faz: preenche o básico para o site abrir com cara de pronto:
--            nome da biblioteca, cores, banner e os textos iniciais das
--            quatro páginas institucionais.
-- Tudo isto pode ser trocado depois pelo painel, sem mexer em código.
-- Rode depois do script 3. Rodar de novo não apaga o que você já editou.
-- =====================================================================

insert into public.site_settings (
  id,
  site_name,
  tagline,
  description,
  hero_title,
  hero_subtitle,
  hero_button_label,
  hero_button_url,
  about_title,
  about_text,
  footer_text
)
values (
  1,
  'Biblioteca Online',
  'Catálogo de livros',
  'Um catálogo digital para conhecer livros: capas, sinopses e informações editoriais de cada obra.',
  'Conheça o acervo da biblioteca',
  'Capas, sinopses e informações editoriais de cada obra, reunidas em um só lugar.',
  'Ver o catálogo',
  '/livros',
  'Sobre a biblioteca',
  'Este espaço apresenta a biblioteca a quem chega. Troque este texto no painel, em Configurações.',
  'Catálogo digital de livros.'
)
on conflict (id) do nothing;


insert into public.pages (slug, title, seo_description, content)
values
(
  'sobre',
  'Sobre a biblioteca',
  'Conheça a história e a proposta da biblioteca.',
  $json$
  {"type":"doc","content":[
    {"type":"paragraph","content":[{"type":"text","text":"Esta é a página de apresentação da biblioteca. Conte aqui a história do projeto, o tipo de obra que o visitante encontra e quem cuida do acervo."}]},
    {"type":"paragraph","content":[{"type":"text","text":"Para trocar este texto, entre no painel, abra Páginas e escolha Sobre a biblioteca."}]}
  ]}
  $json$::jsonb
),
(
  'contato',
  'Contato',
  'Canais de contato da biblioteca.',
  $json$
  {"type":"doc","content":[
    {"type":"paragraph","content":[{"type":"text","text":"Fale com a biblioteca pelos canais abaixo."}]},
    {"type":"paragraph","content":[{"type":"text","text":"Os dados de contato são preenchidos no painel, em Configurações."}]}
  ]}
  $json$::jsonb
),
(
  'privacidade',
  'Política de privacidade',
  'Como a biblioteca trata os dados de quem visita o site.',
  $json$
  {"type":"doc","content":[
    {"type":"paragraph","content":[{"type":"text","marks":[{"type":"italic"}],"text":"Este é um texto inicial. Revise e adapte antes de divulgar o site, de preferência com orientação jurídica."}]},
    {"type":"heading","attrs":{"level":2},"content":[{"type":"text","text":"Quais dados este site coleta"}]},
    {"type":"paragraph","content":[{"type":"text","text":"Este site funciona como um catálogo de livros. Para navegar, não é preciso criar conta nem informar dados pessoais."}]},
    {"type":"paragraph","content":[{"type":"text","text":"Cada visita à página de um livro soma um número ao contador de visitas daquela obra. O contador não guarda quem visitou."}]},
    {"type":"heading","attrs":{"level":2},"content":[{"type":"text","text":"Serviços que mantêm o site no ar"}]},
    {"type":"paragraph","content":[{"type":"text","text":"O site é hospedado pela Vercel e usa o Supabase para guardar o catálogo. Como é comum em serviços de hospedagem, eles podem registrar dados técnicos de acesso, como endereço IP e tipo de navegador, por motivos de segurança."}]},
    {"type":"heading","attrs":{"level":2},"content":[{"type":"text","text":"Cookies"}]},
    {"type":"paragraph","content":[{"type":"text","text":"A área pública não usa cookies de rastreamento nem de publicidade. O painel administrativo usa um cookie de sessão, apenas para manter o administrador conectado."}]},
    {"type":"heading","attrs":{"level":2},"content":[{"type":"text","text":"Contato"}]},
    {"type":"paragraph","content":[{"type":"text","text":"Dúvidas sobre esta política podem ser enviadas pelos canais da página de contato."}]}
  ]}
  $json$::jsonb
),
(
  'termos',
  'Termos de uso',
  'Condições de uso do site da biblioteca.',
  $json$
  {"type":"doc","content":[
    {"type":"paragraph","content":[{"type":"text","marks":[{"type":"italic"}],"text":"Este é um texto inicial. Revise e adapte antes de divulgar o site, de preferência com orientação jurídica."}]},
    {"type":"heading","attrs":{"level":2},"content":[{"type":"text","text":"Sobre o site"}]},
    {"type":"paragraph","content":[{"type":"text","text":"Este site apresenta um catálogo de livros, com capas, sinopses e informações editoriais. Nesta versão, o site não vende livros nem pede cadastro."}]},
    {"type":"heading","attrs":{"level":2},"content":[{"type":"text","text":"Conteúdo"}]},
    {"type":"paragraph","content":[{"type":"text","text":"As capas, as sinopses e os demais textos pertencem aos seus autores e editoras e são exibidos para divulgar as obras. A reprodução para outros fins depende de autorização de quem detém os direitos."}]},
    {"type":"heading","attrs":{"level":2},"content":[{"type":"text","text":"Informações"}]},
    {"type":"paragraph","content":[{"type":"text","text":"A biblioteca procura manter as informações corretas e atualizadas, mas elas podem mudar sem aviso."}]},
    {"type":"heading","attrs":{"level":2},"content":[{"type":"text","text":"Mudanças nestes termos"}]},
    {"type":"paragraph","content":[{"type":"text","text":"Estes termos podem ser atualizados. A versão em vigor é sempre a publicada nesta página."}]}
  ]}
  $json$::jsonb
)
on conflict (slug) do nothing;


select 'Script 4 concluído: dados iniciais gravados.' as resultado;
