-- Dados fictícios do laboratório de ensino.
-- Execute depois de schema.sql. Nenhum dado real.

begin;

-- ---------- Itens ----------
insert into public.itens (nome, tipo, marca, unidade, estoque_minimo, validade, localizacao, codigo, observacao)
select v.nome, v.tipo::public.tipo_item, v.marca, v.unidade, v.estoque_minimo::numeric,
       nullif(v.validade, '')::date, nullif(v.localizacao, ''), nullif(v.codigo, ''), null
from (values
  ('Álcool etílico 70%', 'insumo', 'NovaLab', 'un (1 L)', 6, '2027-03-10', 'Armário 1, prat. A', null),
  ('Álcool etílico 96%', 'insumo', 'NovaLab', 'un (1 L)', 4, '2026-12-20', 'Armário 1, prat. A', null),
  ('Lugol', 'insumo', 'ReagLab', 'frasco 100 mL', 2, '2027-08-20', 'Armário 1, prat. B', null),
  ('Azul de metileno 1%', 'insumo', 'ReagLab', 'frasco 100 mL', 2, '2027-01-15', 'Armário 1, prat. B', null),
  ('Soro fisiológico 0,9% 500 mL', 'insumo', 'VidaFarma', 'un', 10, '2026-11-28', 'Armário 2, prat. A', null),
  ('Lâmina para microscopia', 'insumo', 'GlassLab', 'caixa 50 un', 3, null, 'Armário 2, gaveta 1', null),
  ('Lamínula 24x24', 'insumo', 'GlassLab', 'caixa 100 un', 2, null, 'Armário 2, gaveta 1', null),
  ('Hematoxilina', 'insumo', 'ReagLab', 'frasco 500 mL', 1, '2027-05-30', 'Armário 1, prat. C', null),
  ('Luvas de procedimento M', 'insumo', 'Protec', 'caixa 100 un', 5, '2028-02-01', 'Armário 3', null),
  ('Béquer 250 mL', 'vidraria', 'Pyrex', 'un', 4, null, 'Armário 4, prat. A', null),
  ('Proveta 100 mL', 'vidraria', 'Pyrex', 'un', 2, null, 'Armário 4, prat. A', null),
  ('Erlenmeyer 500 mL', 'vidraria', 'Kasvi', 'un', 2, null, 'Armário 4, prat. B', null),
  ('Pipeta volumétrica 10 mL', 'vidraria', 'Kasvi', 'un', 5, null, 'Armário 4, gaveta 2', null),
  ('Microscópio binocular', 'equipamento', 'OpticLab', 'un', 1, null, 'Bancada 1', 'PAT-0231'),
  ('Balança analítica', 'equipamento', 'PrecisionLab', 'un', 1, null, 'Bancada 2', 'PAT-0187'),
  ('Banho-maria', 'equipamento', 'ThermoLab', 'un', 1, null, 'Bancada 2', 'PAT-0094'),
  ('pHmetro de bancada', 'equipamento', 'PrecisionLab', 'un', 1, null, 'Bancada 3', 'PAT-0122')
) as v(nome, tipo, marca, unidade, estoque_minimo, validade, localizacao, codigo)
where not exists (select 1 from public.itens i where i.nome = v.nome);

-- ---------- Valores unitários (somente administrador vê) ----------
insert into public.itens_valores (item_id, valor_unitario)
select i.id, v.valor_unitario::numeric
from (values
  ('Álcool etílico 70%', 18.50),
  ('Álcool etílico 96%', 21.00),
  ('Lugol', 42.00),
  ('Azul de metileno 1%', 27.90),
  ('Soro fisiológico 0,9% 500 mL', 9.80),
  ('Lâmina para microscopia', 12.00),
  ('Lamínula 24x24', 24.00),
  ('Hematoxilina', 88.00),
  ('Luvas de procedimento M', 32.00),
  ('Béquer 250 mL', 22.00),
  ('Proveta 100 mL', 35.00),
  ('Erlenmeyer 500 mL', 48.00),
  ('Pipeta volumétrica 10 mL', 29.00),
  ('Microscópio binocular', 1850.00),
  ('Balança analítica', 3200.00),
  ('Banho-maria', 1100.00),
  ('pHmetro de bancada', 780.00)
) as v(nome, valor_unitario)
join public.itens i on i.nome = v.nome
on conflict (item_id) do nothing;

-- ---------- Ajuste de base já semeada ----------
-- Precisa vir antes do insert: em bases antigas a abertura da Hematoxilina
-- estava em 1, e o insert só reconhece a movimentação já existente com 2.
update public.movimentacoes m
set quantidade = 2
from public.itens i
where i.id = m.item_id
  and i.nome = 'Hematoxilina'
  and m.tipo = 'entrada'
  and m.motivo = 'abertura'
  and m.quantidade = 1;

-- ---------- Movimentações (abertura + 12 movimentos) ----------
-- A carga roda em um único bloco porque o SQL Editor do Supabase pode
-- executar cada comando em uma conexão diferente. Assim a tabela temporária
-- e o marcador de seed valem para toda a carga de movimentos.
do $$
begin
  -- O gatilho de saldo ignora a validação apenas quando este marcador está
  -- ativo na mesma transação. Mesmo nome usado em schema.sql.
  perform set_config('app.seed', 'true', true);

  -- Uma única lista alimenta o insert e o preenchimento de autores. O autor é
  -- resolvido pela conta de demonstração correspondente, não pelo motivo.
  create temporary table seed_movimentos (
    nome text,
    tipo text,
    motivo text,
    quantidade numeric,
    data date,
    quem text,
    autor uuid
  ) on commit drop;

  insert into seed_movimentos (nome, tipo, motivo, quantidade, data, quem)
  values
    ('Álcool etílico 70%', 'entrada', 'abertura', 8, '2026-10-01', 'admin.demo'),
    ('Álcool etílico 96%', 'entrada', 'abertura', 2, '2026-10-01', 'admin.demo'),
    ('Lugol', 'entrada', 'abertura', 5, '2026-10-01', 'admin.demo'),
    ('Azul de metileno 1%', 'entrada', 'abertura', 3, '2026-10-01', 'admin.demo'),
    ('Soro fisiológico 0,9% 500 mL', 'entrada', 'abertura', 4, '2026-10-01', 'admin.demo'),
    ('Lâmina para microscopia', 'entrada', 'abertura', 1, '2026-10-01', 'admin.demo'),
    ('Lamínula 24x24', 'entrada', 'abertura', 3, '2026-10-01', 'admin.demo'),
    ('Hematoxilina', 'entrada', 'abertura', 2, '2026-10-01', 'admin.demo'),
    ('Luvas de procedimento M', 'entrada', 'abertura', 7, '2026-10-01', 'admin.demo'),
    ('Béquer 250 mL', 'entrada', 'abertura', 3, '2026-10-01', 'admin.demo'),
    ('Proveta 100 mL', 'entrada', 'abertura', 3, '2026-10-01', 'admin.demo'),
    ('Erlenmeyer 500 mL', 'entrada', 'abertura', 3, '2026-10-01', 'admin.demo'),
    ('Pipeta volumétrica 10 mL', 'entrada', 'abertura', 6, '2026-10-01', 'admin.demo'),
    ('Microscópio binocular', 'entrada', 'abertura', 1, '2026-10-01', 'admin.demo'),
    ('Balança analítica', 'entrada', 'abertura', 1, '2026-10-01', 'admin.demo'),
    ('Banho-maria', 'entrada', 'abertura', 1, '2026-10-01', 'admin.demo'),
    ('pHmetro de bancada', 'entrada', 'abertura', 1, '2026-10-01', 'admin.demo'),
    ('Álcool etílico 70%', 'entrada', 'compra', 10, '2026-10-27', 'admin.demo'),
    ('Álcool etílico 70%', 'saida', 'consumo', 2, '2026-10-29', 'usuario.demo1'),
    ('Lâmina para microscopia', 'entrada', 'compra', 5, '2026-11-02', 'admin.demo'),
    ('Lâmina para microscopia', 'saida', 'consumo', 2, '2026-11-04', 'usuario.demo2'),
    ('Lugol', 'saida', 'consumo', 3, '2026-11-05', 'usuario.demo1'),
    ('Soro fisiológico 0,9% 500 mL', 'entrada', 'compra', 12, '2026-11-08', 'admin.demo'),
    ('Soro fisiológico 0,9% 500 mL', 'saida', 'consumo', 10, '2026-11-10', 'usuario.demo2'),
    ('Luvas de procedimento M', 'saida', 'consumo', 2, '2026-11-12', 'usuario.demo1'),
    ('Álcool etílico 96%', 'saida', 'perda/descarte', 1, '2026-11-14', 'usuario.demo2'),
    ('Azul de metileno 1%', 'saida', 'consumo', 1, '2026-11-18', 'usuario.demo1'),
    ('Béquer 250 mL', 'entrada', 'compra', 6, '2026-11-20', 'admin.demo'),
    ('Béquer 250 mL', 'saida', 'perda/descarte', 1, '2026-11-24', 'usuario.demo2');

  update seed_movimentos v
  set autor = u.id
  from auth.users u
  where u.email = case v.quem
    when 'admin.demo' then 'admin@example.com'
    when 'usuario.demo1' then 'usuario@example.com'
    when 'usuario.demo2' then 'usuario@example.com'
    else null
  end;

  insert into public.movimentacoes (item_id, tipo, motivo, quantidade, data, registrado_por)
  select i.id, v.tipo, v.motivo, v.quantidade, v.data, v.autor
  from seed_movimentos v
  join public.itens i on i.nome = v.nome
  where not exists (
    select 1 from public.movimentacoes m
    where m.item_id = i.id and m.tipo = v.tipo and m.motivo = v.motivo
      and m.quantidade = v.quantidade and m.data = v.data
  );

  -- Se as contas ainda não existiam na primeira carga, o insert gravou
  -- registrado_por nulo. Este update preenche o autor quando as contas
  -- passarem a existir, casando a linha do seed pelo mesmo conjunto de campos.
  update public.movimentacoes m
  set registrado_por = v.autor
  from seed_movimentos v
  join public.itens i on i.nome = v.nome
  where m.item_id = i.id
    and m.tipo = v.tipo
    and m.motivo = v.motivo
    and m.quantidade = v.quantidade
    and m.data = v.data
    and m.registrado_por is null
    and v.autor is not null;

  perform set_config('app.seed', 'false', true);
end $$;

-- ---------- Calibrações e manutenções ----------
insert into public.manutencoes (item_id, tipo, data_realizada, periodicidade_meses, observacao)
select i.id, v.tipo, v.data_realizada::date, nullif(v.periodicidade, '')::integer, nullif(v.observacao, '')
from (values
  ('Banho-maria', 'calibracao', '2024-11-15', '12', 'calibração anual vencida'),
  ('Balança analítica', 'calibracao', '2025-12-20', '12', 'dentro da janela de alerta preventivo'),
  ('pHmetro de bancada', 'calibracao', '2026-06-01', '12', 'equipamento com calibração regular'),
  ('Microscópio binocular', 'manutencao_preventiva', '2026-09-10', null, 'limpeza óptica e substituição da lâmpada')
) as v(nome, tipo, data_realizada, periodicidade, observacao)
join public.itens i on i.nome = v.nome
where not exists (
  select 1 from public.manutencoes m
  where m.item_id = i.id and m.tipo = v.tipo and m.data_realizada = v.data_realizada::date
);

commit;
