-- Dados fictícios do laboratório de ensino.
-- Execute depois de schema.sql. Nenhum dado real.

begin;

-- Marca esta carga fictícia como confiável para a trava de saldo. O gatilho
-- ignora a validação apenas quando este marcador está ativo na transação.
select set_config('app.seed', 'true', true);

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
insert into public.movimentacoes (item_id, tipo, motivo, quantidade, data, registrado_por)
select i.id, v.tipo, v.motivo, v.quantidade::numeric, v.data::date,
       case v.quem
         when 'admin.demo' then (select id from auth.users where email = 'admin@example.com')
         when 'usuario.demo1' then (select id from auth.users where email = 'usuario@example.com')
         when 'usuario.demo2' then (select id from auth.users where email = 'usuario@example.com')
         else null
       end
from (values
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
  ('Béquer 250 mL', 'saida', 'perda/descarte', 1, '2026-11-24', 'usuario.demo2')
) as v(nome, tipo, motivo, quantidade, data, quem)
join public.itens i on i.nome = v.nome
where not exists (
  select 1 from public.movimentacoes m
  where m.item_id = i.id and m.tipo = v.tipo and m.motivo = v.motivo
    and m.quantidade = v.quantidade::numeric and m.data = v.data::date
);

-- Autores do cenário de demonstração.
-- Se as contas ainda não existiam quando os movimentos foram inseridos, o
-- bloco acima gravou registrado_por nulo. Estes updates preenchem o autor
-- quando as contas passarem a existir, sem duplicar movimentos.
-- No seed, toda abertura/compra é do administrador e toda saída é do
-- usuário comum.
update public.movimentacoes m
set registrado_por = u.id
from auth.users u
where u.email = 'admin@example.com'
  and m.registrado_por is null
  and m.motivo in ('abertura', 'compra')
  and m.data between '2026-10-01' and '2026-11-24';

update public.movimentacoes m
set registrado_por = u.id
from auth.users u
where u.email = 'usuario@example.com'
  and m.registrado_por is null
  and m.motivo in ('consumo', 'perda/descarte')
  and m.data between '2026-10-01' and '2026-11-24';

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
