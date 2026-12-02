import {
  JANELA_AVISO_DIAS,
  diasAteProxima,
  formatarData,
  rotuloSituacaoCalibracao,
  situacaoCalibracao,
  type EquipamentoCalibracao,
  type SituacaoCalibracao,
} from "@/lib/calibracao";

type EquipamentoComSituacao = EquipamentoCalibracao & {
  situacao: SituacaoCalibracao;
  dias: number | null;
};

function textoPrazo(situacao: SituacaoCalibracao, dias: number | null) {
  if (situacao === "vencida" && dias !== null) {
    const atraso = Math.abs(dias);
    return `Vencida há ${atraso} ${atraso === 1 ? "dia" : "dias"}`;
  }
  if (situacao === "aviso" && dias !== null) {
    if (dias === 0) return "Vence hoje";
    return `Vence em ${dias} ${dias === 1 ? "dia" : "dias"}`;
  }
  return rotuloSituacaoCalibracao[situacao];
}

function GrupoCalibracoes({
  titulo,
  variante,
  equipamentos,
}: {
  titulo: string;
  variante: "vencida" | "aviso";
  equipamentos: EquipamentoComSituacao[];
}) {
  return (
    <section className={`calib-grupo calib-grupo-${variante}`}>
      <header>
        <h3>{titulo}</h3>
        <span>{equipamentos.length}</span>
      </header>

      {equipamentos.length === 0 ? (
        <p className="calib-vazio">Nenhum equipamento nesta situação.</p>
      ) : (
        <ul className="calib-lista">
          {equipamentos.map((equipamento) => {
            const identificacao = [equipamento.codigo, equipamento.localizacao]
              .filter(Boolean)
              .join(" · ");

            return (
              <li key={equipamento.item_id} className="calib-item">
                <div className="calib-ident">
                  <span className="calib-nome">{equipamento.nome}</span>
                  <span className={`status status-${variante}`}>
                    {textoPrazo(equipamento.situacao, equipamento.dias)}
                  </span>
                </div>
                <span className="calib-meta">
                  {identificacao || "Sem patrimônio informado"}
                </span>
                <span className="calib-datas">
                  Última: {formatarData(equipamento.ultima_calibracao)} · Próxima:{" "}
                  {formatarData(equipamento.proxima_calibracao)} · Periodicidade:{" "}
                  {equipamento.periodicidade_meses ?? "—"} meses
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default function PainelCalibracoes({
  equipamentos,
  carregando,
  erro,
}: {
  equipamentos: EquipamentoCalibracao[];
  carregando: boolean;
  erro: string;
}) {
  const hoje = new Date();

  const comSituacao: EquipamentoComSituacao[] = equipamentos.map(
    (equipamento) => ({
      ...equipamento,
      situacao: situacaoCalibracao(equipamento.proxima_calibracao, hoje),
      dias: equipamento.proxima_calibracao
        ? diasAteProxima(equipamento.proxima_calibracao, hoje)
        : null,
    }),
  );

  const porPrazo = (a: EquipamentoComSituacao, b: EquipamentoComSituacao) =>
    (a.dias ?? 0) - (b.dias ?? 0);

  const vencidas = comSituacao
    .filter((equipamento) => equipamento.situacao === "vencida")
    .sort(porPrazo);
  const avisos = comSituacao
    .filter((equipamento) => equipamento.situacao === "aviso")
    .sort(porPrazo);
  const semRegistro = comSituacao.filter(
    (equipamento) => equipamento.situacao === "sem_registro",
  );

  const semPendencias = vencidas.length === 0 && avisos.length === 0;

  return (
    <section className="panel" aria-labelledby="calibracoes-titulo">
      <div className="panel-head">
        <div>
          <p className="eyebrow">Pendências</p>
          <h2 id="calibracoes-titulo">Calibração dos equipamentos</h2>
          <p className="muted">
            A próxima calibração é calculada pela última data realizada mais a
            periodicidade. O aviso começa {JANELA_AVISO_DIAS} dias antes do
            vencimento e o equipamento vencido continua liberado para uso.
          </p>
        </div>
      </div>

      {erro ? (
        <div className="alert alert-error" role="alert">
          <strong>Painel de calibrações indisponível.</strong>
          <span>{erro}</span>
        </div>
      ) : null}

      {carregando ? (
        <div className="table-loading">
          <div className="spinner" aria-hidden="true" />
          <p>Carregando calibrações…</p>
        </div>
      ) : erro ? null : (
        <div className="calib-grupos">
          {semPendencias ? (
            <div className="empty-state calib-tudo-em-dia">
              <strong>Nenhuma calibração vencida ou em aviso.</strong>
              <p>
                {semRegistro.length > 0
                  ? "Confira abaixo os equipamentos sem calibração registrada."
                  : "Todos os equipamentos estão com a calibração em dia."}
              </p>
            </div>
          ) : (
            <>
              <GrupoCalibracoes
                titulo="Vencidas"
                variante="vencida"
                equipamentos={vencidas}
              />
              <GrupoCalibracoes
                titulo={`A vencer em até ${JANELA_AVISO_DIAS} dias`}
                variante="aviso"
                equipamentos={avisos}
              />
            </>
          )}

          {semRegistro.length > 0 ? (
            <p className="calib-sem-registro">
              Sem calibração registrada:{" "}
              {semRegistro.map((equipamento) => equipamento.nome).join(", ")}.
            </p>
          ) : null}
        </div>
      )}

      <footer className="panel-footer">
        <span>
          O aviso não bloqueia o uso do equipamento; avalie com o responsável
          técnico.
        </span>
        <span>Somente dados fictícios</span>
      </footer>
    </section>
  );
}
