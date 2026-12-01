import { Item } from '../types';

/**
 * Indica se um item de consumo (insumo ou vidraria) está com estoque baixo.
 * Equipamentos não entram no alerta: o estoque mínimo deles representa a
 * quantidade necessária em uso, não um nível de reposição.
 */
export function estaEmEstoqueBaixo(item: Item): boolean {
  if (item.tipo === 'equipamento') return false;
  return (item.saldo_atual ?? 0) <= item.estoque_minimo;
}
