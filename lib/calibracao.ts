/**
 * Regras de calibração dos equipamentos.
 *
 * A próxima calibração é calculada no banco (visão `equipamentos_calibracao`)
 * como a última data realizada mais a periodicidade em meses. Aqui ficam
 * apenas as regras de exibição: a janela de aviso de 60 dias e a classificação
 * da situação. Calibração vencida gera aviso, mas não bloqueia o uso do
 * equipamento.
 */

export const JANELA_AVISO_DIAS = 60;

export type SituacaoCalibracao =
  | "vencida"
  | "aviso"
  | "em_dia"
  | "sem_registro";

export type EquipamentoCalibracao = {
  item_id: string;
  nome: string;
  marca: string;
  codigo: string | null;
  localizacao: string | null;
  ultima_calibracao: string | null;
  periodicidade_meses: number | null;
  proxima_calibracao: string | null;
};

export const rotuloSituacaoCalibracao: Record<SituacaoCalibracao, string> = {
  vencida: "Vencida",
  aviso: "A vencer",
  em_dia: "Em dia",
  sem_registro: "Sem registro",
};

export function formatarData(data: string | null) {
  if (!data) return "—";
  const [ano, mes, dia] = data.split("-");
  return `${dia}/${mes}/${ano}`;
}

function inicioDoDia(data: Date) {
  return new Date(data.getFullYear(), data.getMonth(), data.getDate());
}

function converterDataISO(data: string) {
  const [ano, mes, dia] = data.split("-").map(Number);
  return new Date(ano, mes - 1, dia);
}

/**
 * Dias entre hoje e a próxima calibração. Negativo quando já venceu.
 */
export function diasAteProxima(proxima: string, hoje: Date = new Date()) {
  const diferenca =
    converterDataISO(proxima).getTime() - inicioDoDia(hoje).getTime();
  return Math.round(diferenca / 86_400_000);
}

export function situacaoCalibracao(
  proxima: string | null,
  hoje: Date = new Date(),
): SituacaoCalibracao {
  if (!proxima) return "sem_registro";

  const dias = diasAteProxima(proxima, hoje);
  if (dias < 0) return "vencida";
  if (dias <= JANELA_AVISO_DIAS) return "aviso";
  return "em_dia";
}
