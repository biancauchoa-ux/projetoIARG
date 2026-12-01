export type ItemTipo = 'insumo' | 'vidraria' | 'equipamento';

export interface Item {
  id: string;
  nome: string;
  tipo: ItemTipo;
  marca: string;
  unidade: string;
  estoque_minimo: number;
  validade?: string | null;
  localizacao: string;
  valor_unitario: number;
  codigo_patrimonio?: string | null;
  ativo: boolean;
  saldo_atual?: number;
}

export type MovimentoTipo = 'entrada' | 'saida';
export type MovimentoMotivo = 'compra' | 'abertura' | 'consumo' | 'perda/descarte';

export interface Movimentacao {
  id: string;
  item_id: string;
  tipo: MovimentoTipo;
  motivo: MovimentoMotivo;
  quantidade: number;
  data_movimento: string;
  usuario_id: string;
  cancelado: boolean;
}

export type PapelUsuario = 'admin' | 'usuario';

export interface UsuarioAutenticado {
  id: string;
  email: string;
  nome: string;
  papel: PapelUsuario;
}
