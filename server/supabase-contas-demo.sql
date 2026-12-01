update public.usuario set perfil = 'admin', nome = 'Administração GastroMatch'
where email = 'admin@gastromatch.com';

do $$
declare v_uid uuid;
begin
  select id into v_uid from public.usuario where email = 'chef@gastromatch.com';
  if v_uid is not null then
    delete from public.criador_conteudo where id_usuario = v_uid and chef_id <> 'torino';
    update public.criador_conteudo set id_usuario = v_uid where chef_id = 'torino';
    update public.usuario set perfil = 'criador', nome = 'Osteria Torino' where id = v_uid;
  end if;
end $$;

update public.usuario set nome = 'Chef Beatriz Lima' where email = 'beatriz@email.com';
update public.criador_conteudo set nome_publico = 'Chef Beatriz Lima'
where id_usuario = (select id from public.usuario where email = 'beatriz@email.com');

insert into public.post_comunidade (id_usuario, id_receita, chef_id, legenda, estrelas, resposta, respondido_por)
select u.id, 'tagliatelle-ragu', 'torino', 'Ficou idêntico ao do restaurante. Posso trocar o parmesão por pecorino?', 5,
       'Pode sim, Marina! Pecorino combina muito bem.', 'torino'
from public.usuario u
where u.email = 'marina@email.com'
  and not exists (select 1 from public.post_comunidade p where p.id_usuario = u.id and p.id_receita = 'tagliatelle-ragu');
