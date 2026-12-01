"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { getSupabase } from "@/lib/supabase/client";

type Tipo = "insumo" | "vidraria" | "equipamento";
type Situacao = "ok" | "baixo" | "esgotado";
type Relatorio = "estoque" | "baixo" | "consumo" | "calibracao";

type Item = {
  id: string;
  nome: string;
  tipo: Tipo;
  marca: string;
  unidade: string;
  estoque_minimo: number | string;
  validade: string | null;
  localizacao: string | null;
  codigo: string | null;
  ativo: boolean;
  saldo: number | string;
};

type ItemRelacionado = { nome: string; unidade?: string; tipo?: Tipo };

type Movimento = {
  id: string;
  item_id: string;
  tipo: "entrada" | "saida";
  motivo: string;
  quantidade: number | string;
  data: string;
  cancelado: boolean;
  itens: ItemRelacionado | ItemRelacionado[] | null;
};

type Manutencao = {
  id: string;
  item_id: string;
  tipo: string;
  data_realizada: string;
  periodicidade_meses: number | null;
  observacao: string | null;
  itens: ItemRelacionado | ItemRelacionado[] | null;
};

const rotuloTipo: Record<Tipo, string> = {
  insumo: "Insumo",
  vidraria: "Vidraria",
  equipamento: "Equipamento",
};

const rotuloSituacao: Record<Situacao, string> = {
  ok: "Em dia",
  baixo: "Estoque baixo",
  esgotado: "Esgotado",
};

function normalizar(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function formatarData(data: string | null) {
  if (!data) return "—";
  const [ano, mes, dia] = data.split("-");
  return `${dia}/${mes}/${ano}`;
}

function formatarMoeda(valor: number) {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function paraData(iso: string) {
  const [ano, mes, dia] = iso.split("-").map(Number);
  return new Date(ano, mes - 1, dia);
}

function isoDe(data: Date) {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

function somarMeses(iso: string, meses: number) {
  const data = paraData(iso);
  const diaOriginal = data.getDate();
  data.setMonth(data.getMonth() + meses);
  if (data.getDate() < diaOriginal) data.setDate(0);
  return isoDe(data);
}

function hoje() {
  return isoDe(new Date());
}

function diasAte(iso: string) {
  const alvo = paraData(iso).getTime();
  const agora = paraData(hoje()).getTime();
  return Math.round((alvo - agora) / 86400000);
}

function inicioDoMes() {
  const agora = new Date();
  return isoDe(new Date(agora.getFullYear(), agora.getMonth(), 1));
}

function situacaoEstoque(item: Item): Situacao {
  const saldo = Number(item.saldo);
  const minimo = Number(item.estoque_minimo);
  if (saldo <= 0) return "esgotado";
  // Equipamentos não entram no alerta de reposição: o mínimo deles
  // representa a disponibilidade necessária em uso, não um ponto de compra.
  if (item.tipo !== "equipamento" && minimo > 0 && saldo <= minimo) {
    return "baixo";
  }
  return "ok";
}

function relacao(rel: ItemRelacionado | ItemRelacionado[] | null) {
  if (!rel) return null;
  return Array.isArray(rel) ? rel[0] ?? null : rel;
}

type LinhaConsumo = {
  itemId: string;
  nome: string;
  unidade: string;
  quantidade: number;
  valorUnitario: number | null;
};

type LinhaCalibracao = {
  itemId: string;
  nome: string;
  ultima: string | null;
  periodicidade: number | null;
  proxima: string | null;
  dias: number | null;
  situacao: "vencida" | "aviso" | "ok" | "sem";
  observacao: string | null;
};

const rotuloCalibracao: Record<LinhaCalibracao["situacao"], string> = {
  vencida: "Vencida",
  aviso: "Vence em até 60 dias",
  ok: "Em dia",
  sem: "Sem calibração",
};

export default function RelatoriosPage() {
  const [relatorio, setRelatorio] = useState<Relatorio>("estoque");
  const [itens, setItens] = useState<Item[]>([]);
  const [movimentos, setMovimentos] = useState<Movimento[]>([]);
  const [manutencoes, setManutencoes] = useState<Manutencao[]>([]);
  const [valores, setValores] = useState<Record<string, number>>({});
  const [admin, setAdmin] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const [busca, setBusca] = useState("");
  const [tipo, setTipo] = useState<"todos" | Tipo>("todos");
  const [de, setDe] = useState(inicioDoMes());
  const [ate, setAte] = useState(hoje());

  useEffect(() => {
    let ativo = true;

    async function carregar() {
      try {
        const supabase = getSupabase();

        const [resItens, resMovimentos, resManutencoes, resSessao] =
          await Promise.all([
            supabase
              .from("itens_com_saldo")
              .select("*")
              .eq("ativo", true)
              .order("nome", { ascending: true }),
            supabase
              .from("movimentacoes")
              .select(
                "id, item_id, tipo, motivo, quantidade, data, cancelado, itens(nome, unidade)",
              )
              .order("data", { ascending: false }),
            supabase
              .from("manutencoes")
              .select(
                "id, item_id, tipo, data_realizada, periodicidade_meses, observacao, itens(nome, tipo)",
              ),
            supabase.auth.getUser(),
          ]);

        if (!ativo) return;

        const primeiroErro = resItens.error ?? resMovimentos.error ?? resManutencoes.error;
        if (primeiroErro) {
          setErro(
            primeiroErro.code === "PGRST205" || primeiroErro.code === "42P01"
              ? "Banco ainda não configurado. Rode o schema e os dados fictícios no SQL Editor do Supabase."
              : `Não foi possível carregar os relatórios: ${primeiroErro.message}`,
          );
          return;
        }

        setItens((resItens.data ?? []) as Item[]);
        setMovimentos((resMovimentos.data ?? []) as Movimento[]);
        setManutencoes((resManutencoes.data ?? []) as Manutencao[]);

        const usuario = resSessao.data?.user;
        if (!usuario) return;

        const { data: perfil } = await supabase
          .from("perfis")
          .select("papel")
          .eq("id", usuario.id)
          .maybeSingle();

        if (!ativo) return;
        const eAdmin = perfil?.papel === "admin";
        setAdmin(eAdmin);

        if (eAdmin) {
          const { data: linhas } = await supabase
            .from("itens_valores")
            .select("item_id, valor_unitario");

          if (!ativo) return;
          const mapa: Record<string, number> = {};
          for (const linha of linhas ?? []) {
            mapa[linha.item_id as string] = Number(linha.valor_unitario);
          }
          setValores(mapa);
        }
      } catch (error) {
        if (ativo) {
          setErro(
            error instanceof Error
              ? error.message
              : "Falha ao carregar os relatórios.",
          );
        }
      } finally {
        if (ativo) setCarregando(false);
      }
    }

    carregar();
    return () => {
      ativo = false;
    };
  }, []);

  const filtrados = useMemo(() => {
    const termo = normalizar(busca.trim());
    return itens.filter((item) => {
      const combinaTipo = tipo === "todos" || item.tipo === tipo;
      if (!combinaTipo) return false;
      if (!termo) return true;
      return [item.nome, item.marca, item.localizacao ?? "", item.codigo ?? ""]
        .map(normalizar)
        .some((campo) => campo.includes(termo));
    });
  }, [itens, busca, tipo]);

  const baixos = useMemo(
    () => filtrados.filter((item) => situacaoEstoque(item) !== "ok"),
    [filtrados],
  );

  const valorEmEstoque = useMemo(() => {
    if (!admin) return null;
    let total = 0;
    let semValor = 0;
    for (const item of itens) {
      const unitario = valores[item.id];
      if (unitario === undefined) {
        semValor += 1;
        continue;
      }
      total += Number(item.saldo) * unitario;
    }
    return { total, semValor };
  }, [admin, itens, valores]);

  const consumo = useMemo(() => {
    const consumoMapa = new Map<string, LinhaConsumo>();
    const perdasMapa = new Map<string, LinhaConsumo>();

    function registrar(mapa: Map<string, LinhaConsumo>, mov: Movimento) {
      const rel = relacao(mov.itens);
      const chave = mov.item_id;
      const atual = mapa.get(chave) ?? {
        itemId: chave,
        nome: rel?.nome ?? "Item",
        unidade: rel?.unidade ?? "",
        quantidade: 0,
        valorUnitario: valores[chave] ?? null,
      };
      atual.quantidade += Number(mov.quantidade);
      mapa.set(chave, atual);
    }

    for (const mov of movimentos) {
      if (mov.tipo !== "saida" || mov.cancelado) continue;
      if (mov.data < de || mov.data > ate) continue;
      if (mov.motivo === "consumo") registrar(consumoMapa, mov);
      else registrar(perdasMapa, mov);
    }

    const ordenar = (mapa: Map<string, LinhaConsumo>) =>
      Array.from(mapa.values()).sort((a, b) => a.nome.localeCompare(b.nome));

    const listaConsumo = ordenar(consumoMapa);
    const listaPerdas = ordenar(perdasMapa);

    const custo = (linhas: LinhaConsumo[]) =>
      linhas.reduce(
        (soma, linha) =>
          soma +
          (linha.valorUnitario === null
            ? 0
            : linha.quantidade * linha.valorUnitario),
        0,
      );

    return {
      consumo: listaConsumo,
      perdas: listaPerdas,
      custoConsumo: custo(listaConsumo),
      custoPerdas: custo(listaPerdas),
      temItemSemValor: [...listaConsumo, ...listaPerdas].some(
        (linha) => linha.valorUnitario === null,
      ),
    };
  }, [movimentos, valores, de, ate]);

  const calibracoes = useMemo<LinhaCalibracao[]>(() => {
    const ultimaPorItem = new Map<string, Manutencao>();
    for (const manutencao of manutencoes) {
      if (manutencao.tipo !== "calibracao") continue;
      const atual = ultimaPorItem.get(manutencao.item_id);
      if (!atual || manutencao.data_realizada > atual.data_realizada) {
        ultimaPorItem.set(manutencao.item_id, manutencao);
      }
    }

    const linhas = itens
      .filter((item) => item.tipo === "equipamento")
      .map<LinhaCalibracao>((item) => {
        const ultima = ultimaPorItem.get(item.id) ?? null;
        const periodicidade = ultima?.periodicidade_meses ?? null;
        const proxima =
          ultima && periodicidade
            ? somarMeses(ultima.data_realizada, periodicidade)
            : null;
        const dias = proxima ? diasAte(proxima) : null;

        let situacao: LinhaCalibracao["situacao"] = "sem";
        if (proxima && dias !== null) {
          if (dias < 0) situacao = "vencida";
          else if (dias <= 60) situacao = "aviso";
          else situacao = "ok";
        }

        return {
          itemId: item.id,
          nome: item.nome,
          ultima: ultima?.data_realizada ?? null,
          periodicidade,
          proxima,
          dias,
          situacao,
          observacao: ultima?.observacao ?? null,
        };
      });

    const ordem: Record<LinhaCalibracao["situacao"], number> = {
      vencida: 0,
      aviso: 1,
      sem: 2,
      ok: 3,
    };
    return linhas.sort(
      (a, b) => ordem[a.situacao] - ordem[b.situacao] || a.nome.localeCompare(b.nome),
    );
  }, [itens, manutencoes]);

  const tituloRelatorio: Record<Relatorio, string> = {
    estoque: "Estoque atual",
    baixo: "Estoque baixo",
    consumo: "Consumo do período",
    calibracao: "Calibrações",
  };

  const periodoInvalido = de > ate;

  return (
    <div className="page-content">
      <section className="page-heading">
        <div>
          <p className="eyebrow">Relatórios</p>
          <h1>Relatórios do laboratório</h1>
          <p className="muted">
            Estoque, consumo e calibrações em uma tela. O consumo soma apenas as
            saídas por consumo; perdas aparecem separadas.
          </p>
        </div>
        <div className="report-actions no-print">
          <span className="chip chip-ficticio">Dados fictícios</span>
          <button
            type="button"
            className="button-primary"
            onClick={() => window.print()}
          >
            Imprimir
          </button>
        </div>
      </section>

      {erro ? (
        <div className="alert alert-error" role="alert">
          <strong>Não foi possível abrir os relatórios.</strong>
          <span>{erro}</span>
        </div>
      ) : null}

      <section className="panel">
        <div className="report-tabs no-print" role="tablist" aria-label="Tipo de relatório">
          {(Object.keys(tituloRelatorio) as Relatorio[]).map((chave) => (
            <button
              key={chave}
              type="button"
              role="tab"
              aria-selected={relatorio === chave}
              className={`report-tab ${relatorio === chave ? "is-active" : ""}`}
              onClick={() => setRelatorio(chave)}
            >
              {tituloRelatorio[chave]}
            </button>
          ))}
        </div>

        <div className="report-print-header">
          <strong>{tituloRelatorio[relatorio]}</strong>
          <span>
            Inventário do Laboratório de Ensino · dados fictícios ·{" "}
            {formatarData(hoje())}
          </span>
        </div>

        {(relatorio === "estoque" || relatorio === "baixo") && (
          <>
            <div className="toolbar no-print">
              <div className="field field-grow">
                <label htmlFor="busca">Buscar item</label>
                <input
                  id="busca"
                  type="search"
                  value={busca}
                  onChange={(event) => setBusca(event.target.value)}
                  placeholder="Nome, marca, local ou patrimônio"
                />
              </div>
              <div className="field">
                <label htmlFor="tipo">Tipo</label>
                <select
                  id="tipo"
                  value={tipo}
                  onChange={(event) =>
                    setTipo(event.target.value as "todos" | Tipo)
                  }
                >
                  <option value="todos">Todos</option>
                  <option value="insumo">Insumos</option>
                  <option value="vidraria">Vidrarias</option>
                  <option value="equipamento">Equipamentos</option>
                </select>
              </div>
            </div>

            {admin && relatorio === "estoque" && valorEmEstoque ? (
              <div className="report-summary">
                <span>
                  Valor total em estoque:{" "}
                  <strong>{formatarMoeda(valorEmEstoque.total)}</strong>
                </span>
                {valorEmEstoque.semValor > 0 ? (
                  <span className="muted">
                    {valorEmEstoque.semValor} item(ns) sem valor unitário
                  </span>
                ) : null}
              </div>
            ) : null}

            {relatorio === "baixo" ? (
              <p className="report-note">
                {baixos.length} item(ns) com saldo no mínimo ou abaixo, incluindo
                os zerados. Equipamentos não entram no alerta de reposição, e
                item sem estoque mínimo só entra quando o saldo chega a zero.
              </p>
            ) : null}

            {carregando ? (
              <div className="table-loading">
                <div className="spinner" aria-hidden="true" />
                <p>Carregando itens…</p>
              </div>
            ) : (relatorio === "baixo" ? baixos : filtrados).length === 0 ? (
              <div className="empty-state">
                <strong>Nenhum item para mostrar.</strong>
                <p>
                  {relatorio === "baixo"
                    ? "Nenhum item está no estoque mínimo ou abaixo dele."
                    : "Tente outro termo de busca ou outro tipo."}
                </p>
              </div>
            ) : (
              <div className="table-wrap">
                <table className="items-table">
                  <thead>
                    <tr>
                      <th>Item</th>
                      <th>Tipo</th>
                      <th className="num">Saldo</th>
                      <th className="num">Mínimo</th>
                      <th>Localização</th>
                      <th>Validade</th>
                      <th>Situação</th>
                      {admin ? <th className="num">Valor un.</th> : null}
                      {admin ? <th className="num">Total</th> : null}
                    </tr>
                  </thead>
                  <tbody>
                    {(relatorio === "baixo" ? baixos : filtrados).map((item) => {
                      const situacao = situacaoEstoque(item);
                      const unitario = admin ? valores[item.id] : undefined;
                      return (
                        <tr key={item.id}>
                          <td>
                            <div className="item-name">{item.nome}</div>
                            <div className="item-meta">
                              {item.marca}
                              {item.codigo ? ` · ${item.codigo}` : ""}
                            </div>
                          </td>
                          <td>
                            <span className={`tipo tipo-${item.tipo}`}>
                              {rotuloTipo[item.tipo]}
                            </span>
                          </td>
                          <td className="num">
                            <strong>{Number(item.saldo)}</strong>{" "}
                            <span className="unit">{item.unidade}</span>
                          </td>
                          <td className="num muted">
                            {Number(item.estoque_minimo)}
                          </td>
                          <td className="muted">{item.localizacao ?? "—"}</td>
                          <td className="muted">{formatarData(item.validade)}</td>
                          <td>
                            <span className={`status status-${situacao}`}>
                              {rotuloSituacao[situacao]}
                            </span>
                          </td>
                          {admin ? (
                            <td className="num muted">
                              {unitario === undefined
                                ? "—"
                                : formatarMoeda(unitario)}
                            </td>
                          ) : null}
                          {admin ? (
                            <td className="num">
                              {unitario === undefined
                                ? "—"
                                : formatarMoeda(Number(item.saldo) * unitario)}
                            </td>
                          ) : null}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        {relatorio === "consumo" && (
          <>
            <div className="toolbar no-print">
              <div className="field">
                <label htmlFor="de">De</label>
                <input
                  id="de"
                  type="date"
                  value={de}
                  onChange={(event) => setDe(event.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="ate">Até</label>
                <input
                  id="ate"
                  type="date"
                  value={ate}
                  onChange={(event) => setAte(event.target.value)}
                />
              </div>
            </div>

            {periodoInvalido ? (
              <div className="alert alert-error" role="alert">
                <strong>Período inválido.</strong>
                <span>A data inicial precisa ser menor ou igual à final.</span>
              </div>
            ) : (
              <>
                <p className="report-note">
                  Período de {formatarData(de)} a {formatarData(ate)}. Somente
                  saídas por consumo entram no total abaixo.
                </p>

                {carregando ? (
                  <div className="table-loading">
                    <div className="spinner" aria-hidden="true" />
                    <p>Calculando o consumo…</p>
                  </div>
                ) : consumo.consumo.length === 0 ? (
                  <div className="empty-state">
                    <strong>Nenhum consumo no período.</strong>
                    <p>Escolha outro intervalo de datas.</p>
                  </div>
                ) : (
                  <div className="table-wrap">
                    <table className="items-table">
                      <thead>
                        <tr>
                          <th>Item</th>
                          <th className="num">Qtd consumida</th>
                          {admin ? <th className="num">Custo</th> : null}
                        </tr>
                      </thead>
                      <tbody>
                        {consumo.consumo.map((linha) => (
                          <tr key={linha.itemId}>
                            <td>
                              <div className="item-name">{linha.nome}</div>
                              <div className="item-meta">{linha.unidade}</div>
                            </td>
                            <td className="num">{linha.quantidade}</td>
                            {admin ? (
                              <td className="num">
                                {linha.valorUnitario === null
                                  ? "—"
                                  : formatarMoeda(
                                      linha.quantidade * linha.valorUnitario,
                                    )}
                              </td>
                            ) : null}
                          </tr>
                        ))}
                      </tbody>
                      {admin ? (
                        <tfoot>
                          <tr>
                            <td colSpan={2}>
                              <strong>Custo total do consumo</strong>
                            </td>
                            <td className="num">
                              <strong>{formatarMoeda(consumo.custoConsumo)}</strong>
                            </td>
                          </tr>
                        </tfoot>
                      ) : null}
                    </table>
                  </div>
                )}

                <h2 className="report-subtitle">
                  Perdas e descartes (não entram no consumo)
                </h2>
                {carregando ? null : consumo.perdas.length === 0 ? (
                  <p className="report-note">
                    Nenhuma perda ou descarte no período.
                  </p>
                ) : (
                  <div className="table-wrap">
                    <table className="items-table">
                      <thead>
                        <tr>
                          <th>Item</th>
                          <th className="num">Qtd</th>
                          {admin ? <th className="num">Custo</th> : null}
                        </tr>
                      </thead>
                      <tbody>
                        {consumo.perdas.map((linha) => (
                          <tr key={linha.itemId}>
                            <td>
                              <div className="item-name">{linha.nome}</div>
                              <div className="item-meta">{linha.unidade}</div>
                            </td>
                            <td className="num">{linha.quantidade}</td>
                            {admin ? (
                              <td className="num">
                                {linha.valorUnitario === null
                                  ? "—"
                                  : formatarMoeda(
                                      linha.quantidade * linha.valorUnitario,
                                    )}
                              </td>
                            ) : null}
                          </tr>
                        ))}
                      </tbody>
                      {admin ? (
                        <tfoot>
                          <tr>
                            <td colSpan={2}>
                              <strong>Custo das perdas</strong>
                            </td>
                            <td className="num">
                              <strong>{formatarMoeda(consumo.custoPerdas)}</strong>
                            </td>
                          </tr>
                        </tfoot>
                      ) : null}
                    </table>
                  </div>
                )}

                {admin && consumo.temItemSemValor ? (
                  <p className="report-note">
                    Itens sem valor unitário cadastrado aparecem com “—”. O
                    total não inclui esses itens; a especificação registra que
                    não há histórico de preço no MVP.
                  </p>
                ) : null}
              </>
            )}
          </>
        )}

        {relatorio === "calibracao" && (
          <>
            <p className="report-note">
              Só equipamentos entram aqui. A próxima data é calculada pela última
              calibração mais a periodicidade. O aviso aparece 60 dias antes e
              equipamento vencido apenas avisa — não bloqueia o uso.
            </p>

            {carregando ? (
              <div className="table-loading">
                <div className="spinner" aria-hidden="true" />
                <p>Verificando calibrações…</p>
              </div>
            ) : calibracoes.length === 0 ? (
              <div className="empty-state">
                <strong>Nenhum equipamento cadastrado.</strong>
                <p>Cadastre um item do tipo equipamento para controlar a calibração.</p>
              </div>
            ) : (
              <div className="table-wrap">
                <table className="items-table">
                  <thead>
                    <tr>
                      <th>Equipamento</th>
                      <th>Última</th>
                      <th className="num">Periodicidade</th>
                      <th>Próxima</th>
                      <th>Situação</th>
                    </tr>
                  </thead>
                  <tbody>
                    {calibracoes.map((linha) => (
                      <tr key={linha.itemId}>
                        <td>
                          <div className="item-name">{linha.nome}</div>
                          {linha.observacao ? (
                            <div className="item-meta">{linha.observacao}</div>
                          ) : null}
                        </td>
                        <td className="muted">{formatarData(linha.ultima)}</td>
                        <td className="num muted">
                          {linha.periodicidade
                            ? `${linha.periodicidade} meses`
                            : "—"}
                        </td>
                        <td className="muted">{formatarData(linha.proxima)}</td>
                        <td>
                          <span className={`status status-${linha.situacao}`}>
                            {rotuloCalibracao[linha.situacao]}
                          </span>
                          {linha.dias !== null ? (
                            <div className="item-meta">
                              {linha.dias < 0
                                ? `${Math.abs(linha.dias)} dia(s) atrás`
                                : `em ${linha.dias} dia(s)`}
                            </div>
                          ) : null}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        <footer className="panel-footer">
          <span>
            {admin
              ? "Valores visíveis: perfil administrador"
              : "Valores financeiros ocultos para o seu perfil"}
          </span>
          <span>
            Somente dados fictícios · não é ferramenta clínica validada
          </span>
        </footer>
      </section>

      <p className="report-back no-print">
        <Link href="/">Voltar para a lista de itens</Link>
      </p>
    </div>
  );
}
