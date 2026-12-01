export type ItemTipo = "insumo" | "vidraria" | "equipamento";

export type SituacaoEstoque = "ok" | "baixo" | "esgotado";

export const rotuloTipo: Record<ItemTipo, string> = {
  insumo: "Insumo",
  vidraria: "Vidraria",
  equipamento: "Equipamento",
};

export const rotuloSituacao: Record<SituacaoEstoque, string> = {
  ok: "Em dia",
  baixo: "Estoque baixo",
  esgotado: "Esgotado",
};

export function normalizar(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function formatarData(data: string | null | undefined) {
  if (!data) return "—";
  const [ano, mes, dia] = data.split("-");
  return `${dia}/${mes}/${ano}`;
}

export function formatarDataHora(data: string | null | undefined) {
  if (!data) return "—";
  const valor = new Date(data);
  if (Number.isNaN(valor.getTime())) return "—";
  return valor.toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

export function dataLocalHoje() {
  const agora = new Date();
  const ano = agora.getFullYear();
  const mes = String(agora.getMonth() + 1).padStart(2, "0");
  const dia = String(agora.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

export function formatarQuantidade(valor: number | string) {
  const numero = Number(valor);
  if (!Number.isFinite(numero)) return "—";
  return new Intl.NumberFormat("pt-BR", {
    maximumFractionDigits: 2,
  }).format(numero);
}

export function situacaoEstoque(item: {
  saldo: number | string;
  estoque_minimo: number | string;
  tipo: ItemTipo | string;
}): SituacaoEstoque {
  const saldo = Number(item.saldo);
  const minimo = Number(item.estoque_minimo);
  if (saldo <= 0) return "esgotado";
  // Equipamentos não entram no alerta de reposição: o mínimo deles
  // representa a disponibilidade necessária em uso, não um ponto de compra.
  if (item.tipo !== "equipamento" && saldo <= minimo) return "baixo";
  return "ok";
}
