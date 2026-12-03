-- Esquema do MVP: inventário do laboratório de ensino
-- Execute este arquivo no SQL Editor do Supabase antes do seed.sql.
-- Somente dados fictícios. Nunca use dados reais de pacientes ou alunos.

-- ---------- Tipos ----------

do $$
begin
  create type public.tipo_item as enum ('insumo', 'vidraria', 'equipamento');
exception
  when duplicate_object then null;
end $$;

-- ---------- Perfis ----------

create table if not exists public.perfis (
  id uuid primary key references auth.users(id) on delete cascade,
  nome text,
  papel text not null default 'comum' check (papel in ('admin', 'comum')),
  criado_em timestamptz not null default now()
);

create or replace function public.criar_perfil()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Usa apenas o nome de exibição informado nos metadados. Nunca usa o
  -- e-mail como nome: ele seria exibido no histórico de outras pessoas.
  insert into public.perfis (id, nome, papel)
  values (
    new.id,
    nullif(trim(new.raw_user_meta_data ->> 'nome'), ''),
    'comum'
  )
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists ao_criar_usuario on auth.users;
create trigger ao_criar_usuario
after insert on auth.users
for each row execute function public.criar_perfil();

-- Cria perfil para usuários que já existiam antes do esquema.
insert into public.perfis (id, nome, papel)
select u.id, nullif(trim(u.raw_user_meta_data ->> 'nome'), ''), 'comum'
from auth.users u
on conflict (id) do nothing;

-- Bases antigas gravavam o e-mail como nome de exibição. Limpa esses
-- valores para o histórico não expor dado pessoal.
update public.perfis p
set nome = null
from auth.users u
where u.id = p.id and p.nome = u.email;

-- Preenche o nome de exibição a partir dos metadados para contas que já
-- existiam. Útil ao reaplicar o esquema depois de ajustar o perfil no painel.
update public.perfis p
set nome = nullif(trim(u.raw_user_meta_data ->> 'nome'), '')
from auth.users u
where u.id = p.id
  and p.nome is null
  and nullif(trim(u.raw_user_meta_data ->> 'nome'), '') is not null;

-- Promove a conta de demonstração do administrador.
-- Rode novamente depois de criar admin@example.com no painel Authentication > Users.
update public.perfis p
set papel = 'admin'
where p.id in (select id from auth.users where email = 'admin@example.com');

create or replace function public.e_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.perfis
    where id = auth.uid() and papel = 'admin'
  );
$$;

-- ---------- Itens ----------

create table if not exists public.itens (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  tipo public.tipo_item not null,
  marca text not null,
  unidade text not null,
  estoque_minimo numeric(12, 2) not null default 0 check (estoque_minimo >= 0),
  validade date,
  localizacao text,
  codigo text,
  observacao text,
  ativo boolean not null default true,
  criado_em timestamptz not null default now()
);

create index if not exists itens_nome_idx on public.itens (lower(nome));

-- ---------- Valores (privados ao administrador) ----------

create table if not exists public.itens_valores (
  item_id uuid primary key references public.itens(id) on delete cascade,
  valor_unitario numeric(12, 2) not null check (valor_unitario >= 0),
  atualizado_em timestamptz not null default now()
);

alter table public.itens_valores enable row level security;

drop policy if exists "valores: admin le" on public.itens_valores;
create policy "valores: admin le"
  on public.itens_valores for select to authenticated
  using (public.e_admin());

drop policy if exists "valores: admin insere" on public.itens_valores;
create policy "valores: admin insere"
  on public.itens_valores for insert to authenticated
  with check (public.e_admin());

drop policy if exists "valores: admin atualiza" on public.itens_valores;
create policy "valores: admin atualiza"
  on public.itens_valores for update to authenticated
  using (public.e_admin())
  with check (public.e_admin());

-- ---------- Movimentações ----------

create table if not exists public.movimentacoes (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.itens(id),
  tipo text not null check (tipo in ('entrada', 'saida')),
  motivo text not null,
  quantidade numeric(12, 2) not null check (quantidade > 0),
  data date not null default current_date,
  registrado_por uuid references auth.users(id),
  cancelado boolean not null default false,
  motivo_cancelamento text,
  criado_em timestamptz not null default now()
);

create index if not exists movimentacoes_item_idx
  on public.movimentacoes (item_id);
create index if not exists movimentacoes_data_idx
  on public.movimentacoes (data);

-- Motivo precisa combinar com o tipo do movimento.
do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'movimentacoes_motivo_check'
      and conrelid = 'public.movimentacoes'::regclass
  ) then
    alter table public.movimentacoes
      add constraint movimentacoes_motivo_check check (
        (tipo = 'entrada' and motivo in ('compra', 'abertura'))
        or (tipo = 'saida' and motivo in ('consumo', 'perda/descarte'))
      ) not valid;
  end if;
end $$;

-- Mantém a regra de ouro do projeto no banco: nenhum movimento pode deixar
-- o saldo de um item negativo. Vale para inclusão e para alteração
-- (cancelamento, reativação, correção de quantidade, troca de item ou tipo).
-- A função roda como dona do esquema para travar a linha do item e somar
-- todos os movimentos, sem depender das permissões de quem grava.
create or replace function public.validar_movimentacao()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_saldo numeric;
  v_item_id uuid;
  v_ignorar uuid;
begin
  -- A carga inicial (seed) marca a sessão explicitamente. Qualquer outra
  -- escrita, inclusive pela chave service_role, passa pela validação.
  -- O seed.sql ativa este mesmo marcador com
  -- set_config('app.seed', 'true', true) dentro da transação.
  if coalesce(current_setting('app.seed', true), '') = 'true' then
    return new;
  end if;

  -- O autor é imutável: cancelar ou corrigir não pode reescrever quem
  -- registrou o movimento.
  if tg_op = 'UPDATE' and new.registrado_por is distinct from old.registrado_por then
    raise exception
      'O autor do movimento não pode ser alterado.'
      using errcode = '23514';
  end if;

  -- A data do movimento e o carimbo de criação também são imutáveis.
  if tg_op = 'UPDATE'
     and (
       new.data is distinct from old.data
       or new.criado_em is distinct from old.criado_em
     ) then
    raise exception
      'A data do movimento não pode ser alterada.'
      using errcode = '23514';
  end if;

  -- No UPDATE, a versão antiga da linha é substituída pela nova e não pode
  -- entrar na soma.
  if tg_op = 'UPDATE' then
    v_ignorar := old.id;
  else
    v_ignorar := null;
  end if;

  -- Trava, em ordem fixa, os itens afetados (o novo e, se mudou, o antigo)
  -- para dois movimentos simultâneos não calcularem o saldo com dados
  -- defasados.
  if tg_op = 'UPDATE' then
    for v_item_id in
      select distinct candidato
      from unnest(array[old.item_id, new.item_id]) as candidato
      where candidato is not null
      order by candidato
    loop
      perform 1 from public.itens where id = v_item_id for update;
    end loop;
  else
    perform 1 from public.itens where id = new.item_id for update;
  end if;

  -- Saldo do item de destino sem a linha atual, já aplicando a nova versão.
  select coalesce(
    sum(
      case
        when m.tipo = 'entrada' then m.quantidade
        else -m.quantidade
      end
    ),
    0
  )
  into v_saldo
  from public.movimentacoes m
  where m.item_id = new.item_id
    and m.cancelado = false
    and (v_ignorar is null or m.id <> v_ignorar);

  if not new.cancelado then
    v_saldo := v_saldo + case
      when new.tipo = 'entrada' then new.quantidade
      else -new.quantidade
    end;
  end if;

  if v_saldo < 0 then
    raise exception
      'O movimento deixaria o saldo do item negativo (%).',
      v_saldo
      using errcode = '23514';
  end if;

  -- Se o movimento mudou de item, o item de origem também precisa continuar
  -- com saldo não negativo.
  if tg_op = 'UPDATE' and old.item_id <> new.item_id then
    select coalesce(
      sum(
        case
          when m.tipo = 'entrada' then m.quantidade
          else -m.quantidade
        end
      ),
      0
    )
    into v_saldo
    from public.movimentacoes m
    where m.item_id = old.item_id
      and m.cancelado = false
      and m.id <> old.id;

    if v_saldo < 0 then
      raise exception
        'A alteração deixaria o item anterior com saldo negativo (%).',
        v_saldo
        using errcode = '23514';
    end if;
  end if;

  return new;
end $$;

drop trigger if exists antes_de_registrar_saida on public.movimentacoes;
drop trigger if exists antes_de_registrar_movimentacao on public.movimentacoes;
create trigger antes_de_registrar_movimentacao
before insert or update on public.movimentacoes
for each row execute function public.validar_movimentacao();

-- Remove a função antiga, que só validava inclusões, ao reaplicar o esquema.
drop function if exists public.validar_saida();

-- Remove a versão antiga, que aceitava qualquer lista de UUIDs, ao
-- reaplicar o esquema.
drop function if exists public.nomes_usuarios(uuid[]);

-- Devolve apenas o nome de exibição de quem registrou movimentos do item.
-- O escopo é o próprio histórico que o usuário autenticado já pode ler, e o
-- e-mail nunca é usado como nome. Fica depois da tabela de movimentações
-- porque o corpo da função é validado na criação.
create or replace function public.nomes_usuarios(p_item_id uuid)
returns table (id uuid, nome text)
language sql
stable
security definer
set search_path = public
as $$
  select p.id, nullif(trim(p.nome), '')
  from public.perfis p
  where exists (
    select 1
    from public.movimentacoes m
    where m.registrado_por = p.id
      and m.item_id = p_item_id
  );
$$;

-- ---------- Calibração e manutenção ----------

-- A próxima data não é gravada: é calculada na visão equipamentos_calibracao.
create table if not exists public.manutencoes (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.itens(id),
  tipo text not null check (
    tipo in ('calibracao', 'manutencao_preventiva', 'manutencao_corretiva')
  ),
  data_realizada date not null,
  periodicidade_meses integer,
  observacao text,
  criado_em timestamptz not null default now()
);

create index if not exists manutencoes_item_idx
  on public.manutencoes (item_id);

-- Calibração e manutenção existem apenas para equipamentos (spec, seção 4).
create or replace function public.validar_manutencao_de_equipamento()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (
    select 1 from public.itens
    where id = new.item_id and tipo = 'equipamento'
  ) then
    raise exception 'Só equipamentos podem ter calibração ou manutenção registrada.';
  end if;
  return new;
end $$;

drop trigger if exists manutencoes_somente_equipamento on public.manutencoes;
create trigger manutencoes_somente_equipamento
before insert or update on public.manutencoes
for each row execute function public.validar_manutencao_de_equipamento();

-- ---------- Saldo calculado ----------

create or replace view public.itens_com_saldo
with (security_invoker = true)
as
select
  i.id,
  i.nome,
  i.tipo::text as tipo,
  i.marca,
  i.unidade,
  i.estoque_minimo,
  i.validade,
  i.localizacao,
  i.codigo,
  i.observacao,
  i.ativo,
  coalesce(
    sum(
      case
        when m.tipo = 'entrada' then m.quantidade
        when m.tipo = 'saida' then -m.quantidade
        else 0
      end
    ) filter (where m.cancelado = false),
    0
  ) as saldo
from public.itens i
left join public.movimentacoes m on m.item_id = i.id
group by i.id;

-- ---------- Calibração calculada ----------

-- Próxima calibração = última calibração realizada + periodicidade em meses.
-- A visão lista somente equipamentos; a situação (vencida, em aviso ou em dia)
-- é classificada no aplicativo, com a janela de aviso de 60 dias.
create or replace view public.equipamentos_calibracao
with (security_invoker = true)
as
select
  i.id as item_id,
  i.nome,
  i.marca,
  i.codigo,
  i.localizacao,
  i.ativo,
  c.data_realizada as ultima_calibracao,
  c.periodicidade_meses,
  (c.data_realizada + make_interval(months => c.periodicidade_meses))::date
    as proxima_calibracao
from public.itens i
left join lateral (
  select m.data_realizada, m.periodicidade_meses
  from public.manutencoes m
  where m.item_id = i.id
    and m.tipo = 'calibracao'
  order by m.data_realizada desc
  limit 1
) c on true
where i.tipo = 'equipamento';

-- ---------- Segurança (RLS) ----------

alter table public.perfis enable row level security;
alter table public.itens enable row level security;
alter table public.movimentacoes enable row level security;
alter table public.manutencoes enable row level security;

drop policy if exists "perfis: leitura propria" on public.perfis;
create policy "perfis: leitura propria"
  on public.perfis for select to authenticated
  using (id = auth.uid() or public.e_admin());

drop policy if exists "perfis: admin atualiza" on public.perfis;
create policy "perfis: admin atualiza"
  on public.perfis for update to authenticated
  using (public.e_admin())
  with check (public.e_admin());

drop policy if exists "itens: leitura autenticada" on public.itens;
create policy "itens: leitura autenticada"
  on public.itens for select to authenticated
  using (true);

-- Somente o administrador cadastra e edita itens (spec, seção 3).
drop policy if exists "itens: insercao autenticada" on public.itens;
drop policy if exists "itens: admin insere" on public.itens;
create policy "itens: admin insere"
  on public.itens for insert to authenticated
  with check (public.e_admin());

drop policy if exists "itens: atualizacao autenticada" on public.itens;
drop policy if exists "itens: admin atualiza" on public.itens;
create policy "itens: admin atualiza"
  on public.itens for update to authenticated
  using (public.e_admin())
  with check (public.e_admin());

drop policy if exists "movimentacoes: leitura autenticada" on public.movimentacoes;
create policy "movimentacoes: leitura autenticada"
  on public.movimentacoes for select to authenticated
  using (true);

-- Administrador registra entradas em seu próprio nome; o operador registra
-- apenas saídas em seu nome.
drop policy if exists "movimentacoes: insercao autenticada" on public.movimentacoes;
drop policy if exists "movimentacoes: admin insere" on public.movimentacoes;
create policy "movimentacoes: admin insere"
  on public.movimentacoes for insert to authenticated
  with check (public.e_admin() and registrado_por = auth.uid());

drop policy if exists "movimentacoes: operador registra saida" on public.movimentacoes;
create policy "movimentacoes: operador registra saida"
  on public.movimentacoes for insert to authenticated
  with check (tipo = 'saida' and registrado_por = auth.uid());

drop policy if exists "movimentacoes: admin cancela" on public.movimentacoes;
create policy "movimentacoes: admin cancela"
  on public.movimentacoes for update to authenticated
  using (public.e_admin())
  with check (public.e_admin());

drop policy if exists "manutencoes: leitura autenticada" on public.manutencoes;
create policy "manutencoes: leitura autenticada"
  on public.manutencoes for select to authenticated
  using (true);

drop policy if exists "manutencoes: insercao autenticada" on public.manutencoes;
drop policy if exists "manutencoes: admin insere" on public.manutencoes;
create policy "manutencoes: admin insere"
  on public.manutencoes for insert to authenticated
  with check (public.e_admin());

drop policy if exists "manutencoes: admin atualiza" on public.manutencoes;
create policy "manutencoes: admin atualiza"
  on public.manutencoes for update to authenticated
  using (public.e_admin())
  with check (public.e_admin());

-- ---------- Permissões ----------

grant usage on schema public to authenticated;
grant select, insert, update on public.itens to authenticated;
grant select, insert, update on public.itens_valores to authenticated;
grant select, insert, update on public.movimentacoes to authenticated;
grant select, insert, update on public.manutencoes to authenticated;
grant select, update on public.perfis to authenticated;
grant select on public.itens_com_saldo to authenticated;
grant select on public.equipamentos_calibracao to authenticated;
grant execute on function public.e_admin() to authenticated;
revoke all on function public.validar_movimentacao() from public;
revoke all on function public.nomes_usuarios(uuid) from public;
grant execute on function public.nomes_usuarios(uuid) to authenticated;
