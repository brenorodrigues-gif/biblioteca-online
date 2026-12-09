-- =====================================================================
-- BIBLIOTECA ONLINE | SCRIPT 5 DE 5 | PRIMEIRO ADMINISTRADOR
-- ---------------------------------------------------------------------
-- O que faz: transforma um usuário em administrador da biblioteca.
--
-- ANTES de rodar:
--   1. No painel do Supabase, abra Authentication > Users.
--   2. Crie um usuário com o seu e-mail e uma senha.
--   3. Na linha marcada com "TROQUE AQUI", logo abaixo, escreva esse
--      mesmo e-mail entre as aspas simples.
--
-- Para dar acesso a outra pessoa no futuro, repita os mesmos passos
-- com o e-mail dela.
-- =====================================================================

do $$
declare
  v_email text := 'SEU-EMAIL@EXEMPLO.COM';  -- TROQUE AQUI pelo seu e-mail
  v_user_id uuid;
begin
  select u.id
    into v_user_id
    from auth.users u
   where lower(u.email) = lower(btrim(v_email));

  if v_user_id is null then
    raise exception
      'Não encontrei nenhum usuário com o e-mail %. Crie o usuário em Authentication > Users e rode este script de novo.',
      v_email;
  end if;

  insert into public.admin_users (user_id)
  values (v_user_id)
  on conflict (user_id) do nothing;
end;
$$;

-- Conferência: a lista abaixo mostra quem é administrador.
select
  u.email as administrador,
  a.created_at as desde
from public.admin_users a
join auth.users u on u.id = a.user_id
order by a.created_at;
