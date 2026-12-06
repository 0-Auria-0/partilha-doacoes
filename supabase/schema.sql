-- =====================================================================
--  Plataforma de Campanhas e Doações de Alimentos
--  Script do banco (Supabase / PostgreSQL)
--
--  Como usar: Supabase → SQL Editor → New query → cole tudo → Run.
--  Pode rodar de novo sem problema: ele apaga e recria as tabelas.
-- =====================================================================

-- Schema privado: funções auxiliares que NÃO ficam expostas na API.
create schema if not exists private;

drop table if exists public.itens_doacoes cascade;
drop table if exists public.doacoes      cascade;
drop table if exists public.campanhas    cascade;
drop table if exists public.instituicoes cascade;
drop table if exists public.perfis       cascade;

-- ---------------------------------------------------------------------
-- 1. TABELAS
-- ---------------------------------------------------------------------

-- PERFIS: liga cada usuário do Supabase Auth ao seu papel no sistema.
create table public.perfis (
  id_perfil   bigint generated always as identity primary key,
  user_id     uuid not null unique references auth.users (id) on delete cascade,
  nome        text not null,
  perfil      text not null default 'usuario' check (perfil in ('admin', 'usuario')),
  created_at  timestamptz not null default now()
);

-- INSTITUICOES: quem recebe os alimentos (ONGs, paróquias, abrigos...).
create table public.instituicoes (
  id_instituicao bigint generated always as identity primary key,
  nome           text not null,
  documento      text not null unique,          -- CNPJ
  telefone       text,
  endereco       text,
  ativo          boolean not null default true
);

-- CAMPANHAS: uma instituição pode ter várias campanhas (1:N).
create table public.campanhas (
  id_campanha    bigint generated always as identity primary key,
  id_instituicao bigint not null references public.instituicoes (id_instituicao) on delete restrict,
  titulo         text not null,
  descricao      text,
  data_inicio    date not null,
  data_fim       date not null,
  status         text not null default 'ativa' check (status in ('planejada', 'ativa', 'encerrada')),
  constraint campanha_datas_validas check (data_fim >= data_inicio)
);

-- DOACOES: um usuário doa para uma campanha (cabeçalho da doação).
-- user_id aponta para PERFIS, assim a API consegue trazer o nome de quem doou.
create table public.doacoes (
  id_doacao   bigint generated always as identity primary key,
  id_campanha bigint not null references public.campanhas (id_campanha) on delete restrict,
  user_id     uuid not null default auth.uid() references public.perfis (user_id) on delete cascade,
  data_doacao timestamptz not null default now(),
  status      text not null default 'pendente' check (status in ('pendente', 'recebida', 'cancelada'))
);

-- ITENS_DOACOES: os alimentos de cada doação (1:N).
create table public.itens_doacoes (
  id_item_doacao bigint generated always as identity primary key,
  id_doacao      bigint not null references public.doacoes (id_doacao) on delete cascade,
  descricao      text not null,
  quantidade     numeric(10, 2) not null check (quantidade > 0),
  validade       date
);

-- Índices nas chaves estrangeiras (deixam as consultas e o RLS mais rápidos)
create index on public.campanhas (id_instituicao);
create index on public.doacoes (id_campanha);
create index on public.doacoes (user_id);
create index on public.itens_doacoes (id_doacao);

-- ---------------------------------------------------------------------
-- 2. FUNÇÕES AUXILIARES (schema privado)
-- ---------------------------------------------------------------------

-- Diz se o usuário logado é administrador.
-- SECURITY DEFINER para conseguir ler "perfis" sem cair em loop de RLS;
-- fica no schema privado, então não vira um endpoint público.
create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.perfis
    where user_id = (select auth.uid()) and perfil = 'admin'
  );
$$;

-- Diz se a doação pertence ao usuário logado e ainda está pendente
-- (usado nas regras dos itens).
create or replace function private.doacao_editavel(p_id_doacao bigint)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.doacoes
    where id_doacao = p_id_doacao
      and user_id = (select auth.uid())
      and status = 'pendente'
  );
$$;

revoke all on function private.is_admin() from public;
revoke all on function private.doacao_editavel(bigint) from public;
grant usage on schema private to authenticated;
grant execute on function private.is_admin() to authenticated;
grant execute on function private.doacao_editavel(bigint) to authenticated;

-- Cria o perfil automaticamente quando alguém se cadastra.
-- Todo cadastro novo nasce como 'usuario' (ninguém vira admin sozinho).
create or replace function private.criar_perfil_novo_usuario()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.perfis (user_id, nome, perfil)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data ->> 'nome', ''), split_part(new.email, '@', 1)),
    'usuario'
  );
  return new;
end;
$$;

drop trigger if exists ao_criar_usuario on auth.users;
create trigger ao_criar_usuario
  after insert on auth.users
  for each row execute function private.criar_perfil_novo_usuario();

-- Impede que um usuário comum troque o próprio perfil para 'admin'.
create or replace function private.proteger_campo_perfil()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  -- Comandos rodados no SQL Editor (fora da API) não passam por esta regra.
  if current_user not in ('authenticated', 'anon') then
    return new;
  end if;
  if new.perfil is distinct from old.perfil and not private.is_admin() then
    raise exception 'Somente administradores podem alterar o perfil.';
  end if;
  if new.user_id is distinct from old.user_id then
    raise exception 'O usuário do perfil não pode ser alterado.';
  end if;
  return new;
end;
$$;

create trigger proteger_perfil
  before update on public.perfis
  for each row execute function private.proteger_campo_perfil();

-- Regras de negócio da doação para quem NÃO é admin:
--  * só pode doar para campanha ATIVA;
--  * a doação nasce 'pendente' e com o próprio user_id;
--  * depois, só pode passar de 'pendente' para 'cancelada'.
create or replace function private.regras_doacao()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user not in ('authenticated', 'anon') or private.is_admin() then
    return new;
  end if;

  if tg_op = 'INSERT' then
    if not exists (select 1 from public.campanhas
                   where id_campanha = new.id_campanha
                     and status = 'ativa'
                     and current_date between data_inicio and data_fim) then
      raise exception 'Só é possível doar para campanhas ativas e dentro do período.';
    end if;
    new.status := 'pendente';
    new.user_id := auth.uid();
    new.data_doacao := now();
  elsif tg_op = 'UPDATE' then
    if new.id_campanha is distinct from old.id_campanha
       or new.user_id is distinct from old.user_id
       or new.data_doacao is distinct from old.data_doacao then
      raise exception 'Você só pode cancelar a doação.';
    end if;
    if not (old.status = 'pendente' and new.status = 'cancelada') then
      raise exception 'Você só pode cancelar doações pendentes.';
    end if;
  end if;
  return new;
end;
$$;

create trigger regras_doacao
  before insert or update on public.doacoes
  for each row execute function private.regras_doacao();

-- Regra dos itens para quem NÃO é admin: não aceita alimento já vencido.
create or replace function private.regras_item()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user not in ('authenticated', 'anon') or private.is_admin() then
    return new;
  end if;
  if new.validade is not null and new.validade < current_date then
    raise exception 'Não é possível doar alimento vencido.';
  end if;
  return new;
end;
$$;

create trigger regras_item
  before insert or update on public.itens_doacoes
  for each row execute function private.regras_item();

-- ---------------------------------------------------------------------
-- 3. PERMISSÕES DE ACESSO À API
-- ---------------------------------------------------------------------
-- Visitante não logado (anon) não acessa nada.
revoke all on public.perfis, public.instituicoes, public.campanhas,
              public.doacoes, public.itens_doacoes from anon;

grant select, update                 on public.perfis        to authenticated;
grant select, insert, update, delete on public.instituicoes  to authenticated;
grant select, insert, update, delete on public.campanhas     to authenticated;
grant select, insert, update, delete on public.doacoes       to authenticated;
grant select, insert, update, delete on public.itens_doacoes to authenticated;

-- ---------------------------------------------------------------------
-- 4. RLS — o que cada perfil pode fazer de verdade
-- ---------------------------------------------------------------------
alter table public.perfis        enable row level security;
alter table public.instituicoes  enable row level security;
alter table public.campanhas     enable row level security;
alter table public.doacoes       enable row level security;
alter table public.itens_doacoes enable row level security;

-- PERFIS ---------------------------------------------------------------
create policy "perfis: ver o próprio ou admin vê todos"
  on public.perfis for select to authenticated
  using ( user_id = (select auth.uid()) or (select private.is_admin()) );

create policy "perfis: editar o próprio ou admin edita todos"
  on public.perfis for update to authenticated
  using      ( user_id = (select auth.uid()) or (select private.is_admin()) )
  with check ( user_id = (select auth.uid()) or (select private.is_admin()) );

-- INSTITUICOES -----------------------------------------------------------
create policy "instituicoes: usuário vê as ativas, admin vê todas"
  on public.instituicoes for select to authenticated
  using ( ativo or (select private.is_admin()) );

create policy "instituicoes: só admin cadastra"
  on public.instituicoes for insert to authenticated
  with check ( (select private.is_admin()) );

create policy "instituicoes: só admin edita"
  on public.instituicoes for update to authenticated
  using ( (select private.is_admin()) ) with check ( (select private.is_admin()) );

create policy "instituicoes: só admin exclui"
  on public.instituicoes for delete to authenticated
  using ( (select private.is_admin()) );

-- CAMPANHAS --------------------------------------------------------------
create policy "campanhas: usuário vê ativas/encerradas, admin vê todas"
  on public.campanhas for select to authenticated
  using ( status <> 'planejada' or (select private.is_admin()) );

create policy "campanhas: só admin cadastra"
  on public.campanhas for insert to authenticated
  with check ( (select private.is_admin()) );

create policy "campanhas: só admin edita"
  on public.campanhas for update to authenticated
  using ( (select private.is_admin()) ) with check ( (select private.is_admin()) );

create policy "campanhas: só admin exclui"
  on public.campanhas for delete to authenticated
  using ( (select private.is_admin()) );

-- DOACOES ----------------------------------------------------------------
create policy "doacoes: ver as próprias ou admin vê todas"
  on public.doacoes for select to authenticated
  using ( user_id = (select auth.uid()) or (select private.is_admin()) );

create policy "doacoes: registrar em nome próprio"
  on public.doacoes for insert to authenticated
  with check ( user_id = (select auth.uid()) or (select private.is_admin()) );

create policy "doacoes: dono cancela, admin atualiza status"
  on public.doacoes for update to authenticated
  using      ( user_id = (select auth.uid()) or (select private.is_admin()) )
  with check ( user_id = (select auth.uid()) or (select private.is_admin()) );

create policy "doacoes: dono exclui pendente, admin exclui qualquer"
  on public.doacoes for delete to authenticated
  using ( (user_id = (select auth.uid()) and status = 'pendente') or (select private.is_admin()) );

-- ITENS_DOACOES ----------------------------------------------------------
create policy "itens: ver itens das próprias doações ou admin"
  on public.itens_doacoes for select to authenticated
  using (
    (select private.is_admin())
    or exists (select 1 from public.doacoes d
               where d.id_doacao = itens_doacoes.id_doacao
                 and d.user_id = (select auth.uid()))
  );

create policy "itens: incluir em doação própria pendente"
  on public.itens_doacoes for insert to authenticated
  with check ( private.doacao_editavel(id_doacao) or (select private.is_admin()) );

create policy "itens: editar em doação própria pendente"
  on public.itens_doacoes for update to authenticated
  using      ( private.doacao_editavel(id_doacao) or (select private.is_admin()) )
  with check ( private.doacao_editavel(id_doacao) or (select private.is_admin()) );

create policy "itens: excluir de doação própria pendente"
  on public.itens_doacoes for delete to authenticated
  using ( private.doacao_editavel(id_doacao) or (select private.is_admin()) );

-- ---------------------------------------------------------------------
-- 5. DADOS DE EXEMPLO (opcional, ajuda na demonstração do vídeo)
-- ---------------------------------------------------------------------
insert into public.instituicoes (nome, documento, telefone, endereco) values
  ('Banco de Alimentos Vale do Rio Doce', '12.345.678/0001-90', '(33) 3271-0000', 'Rua Israel Pinheiro, 1200 - Centro, Governador Valadares/MG'),
  ('Casa de Acolhida São Vicente',        '23.456.789/0001-01', '(33) 3221-1111', 'Av. Minas Gerais, 450 - Centro, Governador Valadares/MG'),
  ('Projeto Mesa Solidária',              '34.567.890/0001-12', '(33) 99999-2222', 'Rua Prudente de Morais, 88 - Esplanadinha, Governador Valadares/MG');

insert into public.campanhas (id_instituicao, titulo, descricao, data_inicio, data_fim, status) values
  (1, 'Natal Sem Fome 2026',       'Arrecadação de cestas básicas para famílias cadastradas no Natal.', '2026-11-20', '2026-12-23', 'ativa'),
  (2, 'Café da Manhã Solidário',   'Leite, café, açúcar e pão para o café da manhã do abrigo.',         '2026-12-01', '2027-01-31', 'ativa'),
  (3, 'Volta às Aulas Nutritiva',  'Alimentos não perecíveis para lanches de crianças da comunidade.', '2027-01-15', '2027-02-28', 'planejada'),
  (1, 'Páscoa Partilhada',         'Campanha encerrada de arrecadação de alimentos na Páscoa.',          '2026-03-01', '2026-04-05', 'encerrada');

-- ---------------------------------------------------------------------
-- 6. TORNAR UM USUÁRIO ADMINISTRADOR
-- ---------------------------------------------------------------------
-- Depois de se cadastrar pelo site, rode (trocando o e-mail):
--
-- update public.perfis set perfil = 'admin'
-- where user_id = (select id from auth.users where email = 'seu-email@exemplo.com');
