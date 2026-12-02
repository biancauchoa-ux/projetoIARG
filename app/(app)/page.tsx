"use client";

import { useEffect, useMemo, useState } from "react";
import { getSupabase } from "@/lib/supabase/client";
import {
  diasAteProxima,
  formatarData,
  rotuloSituacaoCalibracao,
  situacaoCalibracao,
  type EquipamentoCalibracao,
} from "@/lib/calibracao";
import PainelCalibracoes from "./painel-calibracoes";

type Tipo = "insumo" | "vidraria" | "equipamento";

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

const rotuloTipo: Record<Tipo, string> = {
  insumo: "Insumo",
  vidraria: "Vidraria",
  equipamento: "Equipamento",
};

function normalizar(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

type SituacaoEstoque = "ok" | "baixo" | "esgotado";

function situacaoEstoque(item: Item): SituacaoEstoque {
  const saldo = Number(item.saldo);
  const minimo = Number(item.estoque_minimo);
  if (saldo <= 0) return "esgotado";
  // Equipamentos não entram no alerta de reposição: o mínimo deles
  // representa a disponibilidade necessária em uso, não um ponto de compra.
  if (item.tipo !== "equipamento" && saldo <= minimo) return "baixo";
  return "ok";
}

const rotuloSituacao: Record<SituacaoEstoque, string> = {
  ok: "Em dia",
  baixo: "Estoque baixo",
  esgotado: "Esgotado",
};

function contar(valor: number, singular: string, plural: string) {
  return `${valor} ${valor === 1 ? singular : plural}`;
}

function CelulaCalibracao({
  equipamento,
  indisponivel,
}: {
  equipamento: EquipamentoCalibracao | undefined;
  indisponivel: boolean;
}) {
  if (indisponivel) return <span className="muted">—</span>;

  if (!equipamento?.proxima_calibracao) {
    return <span className="muted">Sem registro</span>;
  }

  const situacao = situacaoCalibracao(equipamento.proxima_calibracao);
  const dias = diasAteProxima(equipamento.proxima_calibracao);
  const descricao =
    dias < 0
      ? `Vencida há ${Math.abs(dias)} dias`
      : dias === 0
        ? "Vence hoje"
        : `Vence em ${dias} dias`;

  return (
    <div className="calib-cell">
      <span>{formatarData(equipamento.proxima_calibracao)}</span>
      {situacao === "vencida" || situacao === "aviso" ? (
        <span className={`status status-${situacao}`} title={descricao}>
          {rotuloSituacaoCalibracao[situacao]}
        </span>
      ) : null}
    </div>
  );
}

export default function ItensPage() {
  const [itens, setItens] = useState<Item[]>([]);
  const [calibracoes, setCalibracoes] = useState<EquipamentoCalibracao[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [erroCalibracoes, setErroCalibracoes] = useState("");
  const [busca, setBusca] = useState("");
  const [tipo, setTipo] = useState<"todos" | Tipo>("todos");

  useEffect(() => {
    let ativo = true;

    async function carregar() {
      try {
        const supabase = getSupabase();
        const [resultadoItens, resultadoCalibracoes] = await Promise.all([
          supabase
            .from("itens_com_saldo")
            .select("*")
            .eq("ativo", true)
            .order("nome", { ascending: true }),
          supabase
            .from("equipamentos_calibracao")
            .select("*")
            .eq("ativo", true)
            .order("nome", { ascending: true }),
        ]);

        if (!ativo) return;

        if (resultadoItens.error) {
          setErro(
            resultadoItens.error.code === "PGRST205" ||
              resultadoItens.error.code === "42P01"
              ? "Banco ainda não configurado. Rode o schema e os dados fictícios no SQL Editor do Supabase."
              : `Não foi possível carregar os itens: ${resultadoItens.error.message}`,
          );
        } else {
          setItens((resultadoItens.data ?? []) as Item[]);
        }

        if (resultadoCalibracoes.error) {
          const codigo = resultadoCalibracoes.error.code;
          setErroCalibracoes(
            codigo === "PGRST205" || codigo === "42P01"
              ? "Rode novamente o schema atualizado no SQL Editor do Supabase para criar a visão de calibrações."
              : `Não foi possível carregar as calibrações: ${resultadoCalibracoes.error.message}`,
          );
        } else {
          setCalibracoes(
            (resultadoCalibracoes.data ?? []) as EquipamentoCalibracao[],
          );
        }
      } catch (error) {
        if (ativo) {
          setErro(
            error instanceof Error
              ? error.message
              : "Falha ao carregar os itens.",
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

  const calibracoesPorItem = useMemo(
    () =>
      new Map(
        calibracoes.map((equipamento) => [equipamento.item_id, equipamento]),
      ),
    [calibracoes],
  );

  const resumo = useMemo(() => {
    const baixos = itens.filter(
      (item) => situacaoEstoque(item) !== "ok",
    ).length;
    const equipamentos = itens.filter(
      (item) => item.tipo === "equipamento",
    ).length;

    const hoje = new Date();
    let vencidas = 0;
    let emAviso = 0;
    calibracoes.forEach((equipamento) => {
      const situacao = situacaoCalibracao(
        equipamento.proxima_calibracao,
        hoje,
      );
      if (situacao === "vencida") vencidas += 1;
      if (situacao === "aviso") emAviso += 1;
    });

    return {
      total: itens.length,
      baixos,
      equipamentos,
      vencidas,
      emAviso,
      pendentes: vencidas + emAviso,
    };
  }, [itens, calibracoes]);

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

  return (
    <div className="page-content">
      <section className="page-heading">
        <div>
          <p className="eyebrow">Visão geral</p>
          <h1>Itens do laboratório</h1>
          <p className="muted">
            Consulte o saldo atual, o estoque mínimo e a localização de cada
            item. O saldo é calculado pelas entradas e saídas.
          </p>
        </div>
        <span className="chip chip-ficticio">Dados fictícios</span>
      </section>

      {erro ? (
        <div className="alert alert-error" role="alert">
          <strong>Não foi possível abrir a lista.</strong>
          <span>{erro}</span>
        </div>
      ) : null}

      <section className="stats-grid" aria-label="Resumo do estoque">
        <article className="stat-card">
          <span className="stat-label">Itens ativos</span>
          <strong className="stat-value">{carregando ? "—" : resumo.total}</strong>
          <span className="stat-hint">insumos, vidrarias e equipamentos</span>
        </article>
        <article className="stat-card stat-warn">
          <span className="stat-label">Estoque baixo</span>
          <strong className="stat-value">{carregando ? "—" : resumo.baixos}</strong>
          <span className="stat-hint">no mínimo ou esgotados</span>
        </article>
        <article className="stat-card">
          <span className="stat-label">Equipamentos</span>
          <strong className="stat-value">
            {carregando ? "—" : resumo.equipamentos}
          </strong>
          <span className="stat-hint">com calibração controlada</span>
        </article>
        <article
          className={`stat-card${
            !erroCalibracoes && resumo.pendentes > 0 ? " stat-warn" : ""
          }`}
        >
          <span className="stat-label">Calibrações pendentes</span>
          <strong className="stat-value">
            {carregando || erroCalibracoes ? "—" : resumo.pendentes}
          </strong>
          <span className="stat-hint">
            {carregando
              ? "vencidas e em aviso de 60 dias"
              : erroCalibracoes
                ? "indisponível agora"
                : `${contar(resumo.vencidas, "vencida", "vencidas")} · ${contar(
                    resumo.emAviso,
                    "em aviso",
                    "em aviso",
                  )}`}
          </span>
        </article>
      </section>

      <PainelCalibracoes
        equipamentos={calibracoes}
        carregando={carregando}
        erro={erroCalibracoes}
      />

      <section className="panel">
        <div className="toolbar">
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

        {carregando ? (
          <div className="table-loading">
            <div className="spinner" aria-hidden="true" />
            <p>Carregando itens…</p>
          </div>
        ) : filtrados.length === 0 ? (
          <div className="empty-state">
            <strong>Nenhum item encontrado.</strong>
            <p>
              {itens.length === 0
                ? "O banco ainda está vazio. Rode os dados fictícios no Supabase."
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
                  <th>Calibração</th>
                  <th>Situação</th>
                </tr>
              </thead>
              <tbody>
                {filtrados.map((item) => {
                  const saldo = Number(item.saldo);
                  const minimo = Number(item.estoque_minimo);
                  const situacao = situacaoEstoque(item);
                  const calibracao = calibracoesPorItem.get(item.id);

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
                        <strong>{saldo}</strong>{" "}
                        <span className="unit">{item.unidade}</span>
                      </td>
                      <td className="num muted">{minimo}</td>
                      <td className="muted">{item.localizacao ?? "—"}</td>
                      <td className="muted">{formatarData(item.validade)}</td>
                      <td>
                        {item.tipo === "equipamento" ? (
                          <CelulaCalibracao
                            equipamento={calibracao}
                            indisponivel={Boolean(erroCalibracoes)}
                          />
                        ) : (
                          <span className="muted">—</span>
                        )}
                      </td>
                      <td>
                        <span className={`status status-${situacao}`}>
                          {rotuloSituacao[situacao]}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <footer className="panel-footer">
          <span>
            {filtrados.length} de {itens.length} itens exibidos
          </span>
          <span>Somente dados fictícios · não é ferramenta clínica validada</span>
        </footer>
      </section>
    </div>
  );
}
