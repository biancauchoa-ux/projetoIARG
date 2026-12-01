"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import { getSupabase } from "@/lib/supabase/client";
import {
  dataLocalHoje,
  formatarData,
  formatarDataHora,
  formatarQuantidade,
  rotuloSituacao,
  rotuloTipo,
  situacaoEstoque,
  type ItemTipo,
} from "@/lib/estoque";

type Item = {
  id: string;
  nome: string;
  tipo: ItemTipo;
  marca: string;
  unidade: string;
  estoque_minimo: number | string;
  validade: string | null;
  localizacao: string | null;
  codigo: string | null;
  observacao: string | null;
  ativo: boolean;
  saldo: number | string;
};

type Movimento = {
  id: string;
  tipo: "entrada" | "saida";
  motivo: string;
  quantidade: number | string;
  data: string;
  registrado_por: string | null;
  cancelado: boolean;
  motivo_cancelamento: string | null;
  criado_em: string;
};

type Papel = "admin" | "comum";

const rotuloMotivo: Record<string, string> = {
  compra: "Compra",
  abertura: "Abertura",
  consumo: "Consumo em aula",
  "perda/descarte": "Perda/descarte",
};

const motivosSaida = [
  { valor: "consumo", rotulo: "Consumo em aula" },
  { valor: "perda/descarte", rotulo: "Perda/descarte" },
] as const;

function mensagemDeErro(mensagem: string) {
  const texto = mensagem.toLowerCase();
  if (texto.includes("saldo")) return mensagem;
  if (texto.includes("row-level security")) {
    return "Seu perfil não tem permissão para registrar este movimento. Entradas são registradas pelo administrador.";
  }
  if (texto.includes("movimentacoes_motivo_check")) {
    return "O motivo escolhido não combina com o tipo de movimento.";
  }
  return `Não foi possível registrar o movimento: ${mensagem}`;
}

export default function ItemDetalhePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params.id;

  const [item, setItem] = useState<Item | null>(null);
  const [movimentos, setMovimentos] = useState<Movimento[]>([]);
  const [nomes, setNomes] = useState<Record<string, string>>({});
  const [papel, setPapel] = useState<Papel>("comum");
  const [usuarioId, setUsuarioId] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState("");

  const carregar = useCallback(async () => {
    setErro("");
    const supabase = getSupabase();
    const { data: sessao } = await supabase.auth.getSession();
    const usuario = sessao.session?.user;

    if (!usuario) {
      router.replace("/login");
      return;
    }

    setUsuarioId(usuario.id);

    const [itemRes, movimentosRes, perfilRes] = await Promise.all([
      supabase
        .from("itens_com_saldo")
        .select("*")
        .eq("id", id)
        .maybeSingle(),
      supabase
        .from("movimentacoes")
        .select(
          "id, tipo, motivo, quantidade, data, registrado_por, cancelado, motivo_cancelamento, criado_em",
        )
        .eq("item_id", id)
        .order("data", { ascending: false })
        .order("criado_em", { ascending: false }),
      supabase
        .from("perfis")
        .select("papel")
        .eq("id", usuario.id)
        .maybeSingle(),
    ]);

    if (itemRes.error) {
      setErro(
        itemRes.error.code === "PGRST205" || itemRes.error.code === "42P01"
          ? "Banco ainda não configurado. Rode o schema e os dados fictícios no SQL Editor do Supabase."
          : `Não foi possível carregar o item: ${itemRes.error.message}`,
      );
      return;
    }

    if (!itemRes.data) {
      setItem(null);
      setErro("Item não encontrado. Ele pode ter sido removido do catálogo.");
      return;
    }

    if (movimentosRes.error) {
      setErro(
        `Não foi possível carregar o histórico: ${movimentosRes.error.message}`,
      );
      return;
    }

    const movimentosCarregados = (movimentosRes.data ?? []) as Movimento[];
    setItem(itemRes.data as Item);
    setMovimentos(movimentosCarregados);
    setPapel(perfilRes.data?.papel === "admin" ? "admin" : "comum");

    const ids = Array.from(
      new Set(
        movimentosCarregados
          .map((movimento) => movimento.registrado_por)
          .filter((valor): valor is string => Boolean(valor)),
      ),
    );

    if (ids.length === 0) {
      setNomes({});
      return;
    }

    const { data: perfis, error: erroNomes } = await supabase.rpc(
      "nomes_usuarios",
      { p_ids: ids },
    );

    if (erroNomes || !perfis) {
      setNomes({});
      return;
    }

    const mapa: Record<string, string> = {};
    for (const perfil of perfis as { id: string; nome: string | null }[]) {
      mapa[perfil.id] = perfil.nome ?? "Usuário do sistema";
    }
    setNomes(mapa);
  }, [id, router]);

  useEffect(() => {
    let ativo = true;
    setCarregando(true);
    setErro("");

    carregar()
      .catch((error) => {
        if (ativo) {
          setErro(
            error instanceof Error
              ? error.message
              : "Falha ao carregar a ficha do item.",
          );
        }
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    return () => {
      ativo = false;
    };
  }, [carregar]);

  async function recarregar() {
    setAtualizando(true);
    try {
      await carregar();
    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : "Falha ao atualizar a ficha do item.",
      );
    } finally {
      setAtualizando(false);
    }
  }

  const saldo = item ? Number(item.saldo) : 0;
  const situacao = item ? situacaoEstoque(item) : "ok";

  const totais = useMemo(() => {
    return movimentos.reduce(
      (acumulado, movimento) => {
        if (movimento.cancelado) return acumulado;
        const quantidade = Number(movimento.quantidade);
        if (movimento.tipo === "entrada") {
          acumulado.entradas += quantidade;
        } else {
          acumulado.saidas += quantidade;
        }
        return acumulado;
      },
      { entradas: 0, saidas: 0 },
    );
  }, [movimentos]);

  if (carregando) {
    return (
      <div className="page-content">
        <div className="table-loading">
          <div className="spinner" aria-hidden="true" />
          <p>Carregando a ficha do item…</p>
        </div>
      </div>
    );
  }

  if (erro || !item) {
    return (
      <div className="page-content">
        <div className="breadcrumb">
          <Link href="/">← Voltar para a lista</Link>
        </div>
        <div className="alert alert-error" role="alert">
          <strong>Não foi possível abrir a ficha.</strong>
          <span>{erro || "Item não encontrado."}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="page-content">
      <div className="breadcrumb">
        <Link href="/">← Voltar para a lista</Link>
      </div>

      <section className="page-heading">
        <div>
          <p className="eyebrow">
            {rotuloTipo[item.tipo]} · Ficha do item
          </p>
          <h1>{item.nome}</h1>
          <p className="muted">
            {item.marca}
            {item.codigo ? ` · ${item.codigo}` : ""} ·{" "}
            {item.localizacao ?? "Local não informado"}
          </p>
        </div>
        <div className="heading-badges">
          <span className={`status status-${situacao}`}>
            {rotuloSituacao[situacao]}
          </span>
          {!item.ativo ? (
            <span className="status status-cancelado">Item inativo</span>
          ) : null}
          <span className="chip chip-ficticio">Dados fictícios</span>
        </div>
      </section>

      {atualizando ? (
        <p className="muted" role="status">
          Atualizando saldo e histórico…
        </p>
      ) : null}

      <section className="stats-grid saldo-grid" aria-label="Resumo do item">
        <article className="stat-card stat-saldo">
          <span className="stat-label">Saldo atual</span>
          <strong className="stat-value">
            {formatarQuantidade(item.saldo)}{" "}
            <span className="unit">{item.unidade}</span>
          </strong>
          <span className="stat-hint">
            calculado pelos movimentos, nunca digitado
          </span>
        </article>
        <article className="stat-card">
          <span className="stat-label">Entradas</span>
          <strong className="stat-value">
            {formatarQuantidade(totais.entradas)}
          </strong>
          <span className="stat-hint">soma das entradas válidas</span>
        </article>
        <article className="stat-card">
          <span className="stat-label">Saídas</span>
          <strong className="stat-value">
            {formatarQuantidade(totais.saidas)}
          </strong>
          <span className="stat-hint">consumo e perdas/descartes</span>
        </article>
        <article className={`stat-card ${situacao !== "ok" ? "stat-warn" : ""}`}>
          <span className="stat-label">Estoque mínimo</span>
          <strong className="stat-value">
            {formatarQuantidade(item.estoque_minimo)}
          </strong>
          <span className="stat-hint">
            {item.tipo === "equipamento"
              ? "disponibilidade necessária em uso"
              : "ponto de reposição"}
          </span>
        </article>
      </section>

      <div className="detail-grid">
        <section className="panel">
          <header className="panel-heading">
            <div>
              <h2>Dados do item</h2>
              <p className="muted">Informações do cadastro.</p>
            </div>
          </header>

          <dl className="detail-list">
            <div>
              <dt>Tipo</dt>
              <dd>
                <span className={`tipo tipo-${item.tipo}`}>
                  {rotuloTipo[item.tipo]}
                </span>
              </dd>
            </div>
            <div>
              <dt>Marca</dt>
              <dd>{item.marca}</dd>
            </div>
            <div>
              <dt>Unidade</dt>
              <dd>{item.unidade}</dd>
            </div>
            <div>
              <dt>Localização</dt>
              <dd>{item.localizacao ?? "—"}</dd>
            </div>
            <div>
              <dt>Validade</dt>
              <dd>{formatarData(item.validade)}</dd>
            </div>
            <div>
              <dt>Código patrimonial</dt>
              <dd>{item.codigo ?? "—"}</dd>
            </div>
            {item.observacao ? (
              <div className="detail-full">
                <dt>Observação</dt>
                <dd>{item.observacao}</dd>
              </div>
            ) : null}
          </dl>
        </section>

        <section className="panel">
          <header className="panel-heading">
            <div>
              <h2>Registrar movimento</h2>
              <p className="muted">
                O saldo é atualizado automaticamente. Ele não é digitado.
              </p>
            </div>
          </header>

          <div className="movement-forms">
            {papel === "admin" ? (
              <MovimentoForm
                key={`${item.id}-entrada`}
                tipo="entrada"
                item={item}
                saldo={saldo}
                usuarioId={usuarioId}
                onRegistrado={recarregar}
              />
            ) : (
              <div className="notice">
                <strong>Entradas são registradas pelo administrador.</strong>
                <p>
                  Seu perfil pode registrar apenas saídas de consumo ou
                  perda/descarte.
                </p>
              </div>
            )}

            <MovimentoForm
              key={`${item.id}-saida`}
              tipo="saida"
              item={item}
              saldo={saldo}
              usuarioId={usuarioId}
              onRegistrado={recarregar}
            />
          </div>
        </section>
      </div>

      <section className="panel">
        <header className="panel-heading">
          <div>
            <h2>Histórico de movimentos</h2>
            <p className="muted">
              Quem registrou, quando e o que mudou no saldo.
            </p>
          </div>
          <span className="muted">
            {movimentos.length} movimento{movimentos.length === 1 ? "" : "s"}
          </span>
        </header>

        {movimentos.length === 0 ? (
          <div className="empty-state">
            <strong>Ainda não há movimentos para este item.</strong>
            <p>Registre uma entrada ou saída para começar o histórico.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="items-table movements-table">
              <thead>
                <tr>
                  <th>Data</th>
                  <th>Tipo</th>
                  <th>Motivo</th>
                  <th className="num">Quantidade</th>
                  <th>Registrado por</th>
                  <th>Situação</th>
                </tr>
              </thead>
              <tbody>
                {movimentos.map((movimento) => {
                  const quantidade = Number(movimento.quantidade);
                  const cancelado = movimento.cancelado;

                  return (
                    <tr
                      key={movimento.id}
                      className={cancelado ? "movement-canceled" : undefined}
                    >
                      <td>
                        <strong>{formatarData(movimento.data)}</strong>
                        <div className="item-meta">
                          registrado em{" "}
                          {formatarDataHora(movimento.criado_em)}
                        </div>
                      </td>
                      <td>
                        <span
                          className={`movement-badge movement-${movimento.tipo}`}
                        >
                          {movimento.tipo === "entrada" ? "Entrada" : "Saída"}
                        </span>
                      </td>
                      <td>{rotuloMotivo[movimento.motivo] ?? movimento.motivo}</td>
                      <td className="num">
                        <strong>
                          {movimento.tipo === "entrada" ? "+" : "−"}
                          {formatarQuantidade(quantidade)}
                        </strong>{" "}
                        <span className="unit">{item.unidade}</span>
                      </td>
                      <td>
                        {movimento.registrado_por
                          ? nomes[movimento.registrado_por] ??
                            "Usuário do sistema"
                          : "Não identificado"}
                      </td>
                      <td>
                        {cancelado ? (
                          <span className="status status-cancelado">
                            Cancelado
                          </span>
                        ) : (
                          <span className="status status-ok">Válido</span>
                        )}
                        {cancelado && movimento.motivo_cancelamento ? (
                          <div className="item-meta">
                            {movimento.motivo_cancelamento}
                          </div>
                        ) : null}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <footer className="panel-footer">
          <span>Saldo = entradas − saídas (movimentos cancelados não contam)</span>
          <span>Somente dados fictícios · não é ferramenta clínica validada</span>
        </footer>
      </section>
    </div>
  );
}

type MovimentoFormProps = {
  tipo: "entrada" | "saida";
  item: Item;
  saldo: number;
  usuarioId: string;
  onRegistrado: () => Promise<void>;
};

function MovimentoForm({
  tipo,
  item,
  saldo,
  usuarioId,
  onRegistrado,
}: MovimentoFormProps) {
  const ehEntrada = tipo === "entrada";
  const [quantidade, setQuantidade] = useState("");
  const [motivo, setMotivo] = useState("consumo");
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function registrar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErro("");
    setSucesso("");

    const valor = Number(quantidade.replace(",", "."));

    if (!Number.isFinite(valor) || valor <= 0) {
      setErro("Informe uma quantidade maior que zero.");
      return;
    }

    if (!ehEntrada && valor > saldo) {
      setErro(
        `Saldo insuficiente: há ${formatarQuantidade(saldo)} ${item.unidade} disponível(is).`,
      );
      return;
    }

    setEnviando(true);

    try {
      const supabase = getSupabase();
      const { error } = await supabase.from("movimentacoes").insert({
        item_id: item.id,
        tipo,
        motivo: ehEntrada ? "compra" : motivo,
        quantidade: valor,
        data: dataLocalHoje(),
        registrado_por: usuarioId,
      });

      if (error) {
        setErro(mensagemDeErro(error.message));
        return;
      }

      setQuantidade("");
      setSucesso(
        ehEntrada
          ? "Entrada registrada. O saldo foi atualizado."
          : "Saída registrada. O saldo foi atualizado.",
      );
      await onRegistrado();
    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : "Falha ao registrar o movimento.",
      );
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form className="movement-card" onSubmit={registrar}>
      <div className="movement-card-heading">
        <span className={`movement-icon movement-icon-${tipo}`}>
          {ehEntrada ? "+" : "−"}
        </span>
        <div>
          <h3>{ehEntrada ? "Registrar entrada" : "Registrar saída"}</h3>
          <p className="muted">
            {ehEntrada
              ? "Compra ou reposição de estoque."
              : "Consumo em aula ou perda/descarte."}
          </p>
        </div>
      </div>

      {ehEntrada ? (
        <p className="movement-fixed">
          Motivo: <strong>Compra</strong>
        </p>
      ) : (
        <div className="form-stack">
          <label htmlFor={`motivo-${tipo}`}>Motivo</label>
          <select
            id={`motivo-${tipo}`}
            value={motivo}
            onChange={(event) => {
              setMotivo(event.target.value);
              setErro("");
              setSucesso("");
            }}
          >
            {motivosSaida.map((opcao) => (
              <option key={opcao.valor} value={opcao.valor}>
                {opcao.rotulo}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="form-stack">
        <label htmlFor={`quantidade-${tipo}`}>
          Quantidade ({item.unidade})
        </label>
        <input
          id={`quantidade-${tipo}`}
          type="number"
          inputMode="decimal"
          min="0.01"
          step="0.01"
          value={quantidade}
          onChange={(event) => {
            setQuantidade(event.target.value);
            setErro("");
            setSucesso("");
          }}
          placeholder="Ex.: 1"
          required
        />
      </div>

      {!ehEntrada ? (
        <p className="movement-hint">
          Disponível para saída:{" "}
          <strong>
            {formatarQuantidade(saldo)} {item.unidade}
          </strong>
        </p>
      ) : null}

      {erro ? (
        <p className="form-error" role="alert">
          {erro}
        </p>
      ) : null}

      {sucesso ? (
        <p className="form-success" role="status">
          {sucesso}
        </p>
      ) : null}

      <button type="submit" className="button-primary" disabled={enviando}>
        {enviando
          ? "Registrando…"
          : ehEntrada
            ? "Registrar entrada"
            : "Registrar saída"}
      </button>
    </form>
  );
}
