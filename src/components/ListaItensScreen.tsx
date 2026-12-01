'use client';

import React, { useState, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { ITENS_INICIAIS } from '../lib/dados-ficticios';
import { estaEmEstoqueBaixo } from '../lib/estoque';
import {
  Search,
  AlertTriangle,
  CheckCircle2,
  DollarSign,
  Layers,
  Tag,
  MapPin,
  Lock
} from 'lucide-react';

export function ListaItensScreen() {
  const { usuario } = useAuth();
  const [busca, setBusca] = useState('');
  const [tipoFiltro, setTipoFiltro] = useState<string>('todos');
  const [apenasEstoqueBaixo, setApenasEstoqueBaixo] = useState(false);

  const eAdmin = usuario?.papel === 'admin';

  // Filtra itens com base na busca textual, tipo e estoque baixo
  const itensFiltrados = useMemo(() => {
    return ITENS_INICIAIS.filter((item) => {
      const matchBusca =
        item.nome.toLowerCase().includes(busca.toLowerCase()) ||
        item.marca.toLowerCase().includes(busca.toLowerCase()) ||
        item.localizacao.toLowerCase().includes(busca.toLowerCase()) ||
        (item.codigo_patrimonio && item.codigo_patrimonio.toLowerCase().includes(busca.toLowerCase()));

      const matchTipo = tipoFiltro === 'todos' || item.tipo === tipoFiltro;

      const estaBaixo = estaEmEstoqueBaixo(item);
      const matchBaixo = apenasEstoqueBaixo ? estaBaixo : true;

      return matchBusca && matchTipo && matchBaixo;
    });
  }, [busca, tipoFiltro, apenasEstoqueBaixo]);

  // Contadores para cards de resumo
  const totalItens = ITENS_INICIAIS.length;
  const totalEstoqueBaixo = ITENS_INICIAIS.filter(estaEmEstoqueBaixo).length;

  const valorTotalEstoque = useMemo(() => {
    return ITENS_INICIAIS.reduce((acc, item) => {
      return acc + (item.saldo_atual ?? 0) * item.valor_unitario;
    }, 0);
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Cards de Resumo Rápido */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Total de Itens</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{totalItens} cadastrados</p>
          </div>
          <div className="p-3 bg-teal-50 text-teal-600 rounded-lg">
            <Layers className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Estoque Crítico</p>
            <p className="text-2xl font-bold text-amber-600 mt-1">{totalEstoqueBaixo} itens</p>
          </div>
          <div className="p-3 bg-amber-50 text-amber-600 rounded-lg">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Equipamentos</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">
              {ITENS_INICIAIS.filter((i) => i.tipo === 'equipamento').length} unidades
            </p>
          </div>
          <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
            <Tag className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Patrimônio / Valor</p>
            {eAdmin ? (
              <p className="text-2xl font-bold text-emerald-700 mt-1">
                R$ {valorTotalEstoque.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </p>
            ) : (
              <div className="flex items-center gap-1.5 mt-2 text-slate-400 text-xs font-medium">
                <Lock className="w-4 h-4" /> Reservado ao Admin
              </div>
            )}
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Barra de Filtros e Busca */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3 sm:space-y-0 sm:flex sm:items-center sm:justify-between sm:gap-4">
        {/* Campo de Busca */}
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por nome, marca, local ou patrimônio..."
            className="block w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
          />
        </div>

        {/* Filtros por Tipo e Situação */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-lg text-xs font-medium">
            <button
              type="button"
              onClick={() => setTipoFiltro('todos')}
              className={`px-3 py-1.5 rounded-md transition-colors ${
                tipoFiltro === 'todos' ? 'bg-white text-slate-800 shadow-sm font-semibold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Todos ({totalItens})
            </button>
            <button
              type="button"
              onClick={() => setTipoFiltro('insumo')}
              className={`px-3 py-1.5 rounded-md transition-colors ${
                tipoFiltro === 'insumo' ? 'bg-white text-slate-800 shadow-sm font-semibold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Insumos
            </button>
            <button
              type="button"
              onClick={() => setTipoFiltro('vidraria')}
              className={`px-3 py-1.5 rounded-md transition-colors ${
                tipoFiltro === 'vidraria' ? 'bg-white text-slate-800 shadow-sm font-semibold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Vidrarias
            </button>
            <button
              type="button"
              onClick={() => setTipoFiltro('equipamento')}
              className={`px-3 py-1.5 rounded-md transition-colors ${
                tipoFiltro === 'equipamento' ? 'bg-white text-slate-800 shadow-sm font-semibold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Equipamentos
            </button>
          </div>

          <button
            type="button"
            onClick={() => setApenasEstoqueBaixo(!apenasEstoqueBaixo)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
              apenasEstoqueBaixo
                ? 'bg-amber-100 text-amber-800 border-amber-300'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            Apenas Estoque Baixo ({totalEstoqueBaixo})
          </button>
        </div>
      </div>

      {/* Tabela de Itens */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-slate-600 font-semibold text-xs uppercase tracking-wider">
              <tr>
                <th scope="col" className="px-4 py-3.5">Item / Detalhes</th>
                <th scope="col" className="px-4 py-3.5">Tipo</th>
                <th scope="col" className="px-4 py-3.5">Marca / Fabricante</th>
                <th scope="col" className="px-4 py-3.5">Localização</th>
                <th scope="col" className="px-4 py-3.5 text-center">Saldo Atual</th>
                <th scope="col" className="px-4 py-3.5 text-center">Est. Mínimo</th>
                <th scope="col" className="px-4 py-3.5 text-center">Situação</th>
                {eAdmin && <th scope="col" className="px-4 py-3.5 text-right">Valor Un.</th>}
                {eAdmin && <th scope="col" className="px-4 py-3.5 text-right">Total Est.</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {itensFiltrados.length === 0 ? (
                <tr>
                  <td colSpan={eAdmin ? 9 : 7} className="px-6 py-8 text-center text-slate-500">
                    Nenhum item encontrado com os critérios de busca selecionados.
                  </td>
                </tr>
              ) : (
                itensFiltrados.map((item) => {
                  const saldo = item.saldo_atual ?? 0;
                  const estoqueCritico = estaEmEstoqueBaixo(item);

                  return (
                    <tr
                      key={item.id}
                      className={`hover:bg-slate-50/80 transition-colors ${
                        estoqueCritico ? 'bg-amber-50/40' : ''
                      }`}
                    >
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-slate-900">{item.nome}</div>
                        <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                          <span>{item.unidade}</span>
                          {item.codigo_patrimonio && (
                            <span className="font-mono bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded text-[11px]">
                              {item.codigo_patrimonio}
                            </span>
                          )}
                          {item.validade && (
                            <span className="text-amber-700 font-medium">
                              Validade: {new Date(item.validade).toLocaleDateString('pt-BR')}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${
                            item.tipo === 'insumo'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : item.tipo === 'vidraria'
                              ? 'bg-blue-50 text-blue-700 border border-blue-200'
                              : 'bg-purple-50 text-purple-700 border border-purple-200'
                          }`}
                        >
                          {item.tipo}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 text-slate-700">{item.marca}</td>

                      <td className="px-4 py-3.5 text-slate-600 text-xs">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          {item.localizacao}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 text-center font-bold">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-sm ${
                            estoqueCritico
                              ? 'bg-amber-100 text-amber-900 font-extrabold'
                              : 'text-slate-800'
                          }`}
                        >
                          {saldo}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 text-center text-slate-500 text-xs font-medium">
                        {item.estoque_minimo}
                      </td>

                      <td className="px-4 py-3.5 text-center">
                        {estoqueCritico ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-300">
                            <AlertTriangle className="w-3 h-3" /> Estoque Baixo
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3" /> Normal
                          </span>
                        )}
                      </td>

                      {eAdmin && (
                        <td className="px-4 py-3.5 text-right font-medium text-slate-700 text-xs">
                          R$ {item.valor_unitario.toFixed(2).replace('.', ',')}
                        </td>
                      )}

                      {eAdmin && (
                        <td className="px-4 py-3.5 text-right font-bold text-slate-900 text-xs">
                          R$ {(saldo * item.valor_unitario).toFixed(2).replace('.', ',')}
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="text-xs text-slate-500 flex flex-wrap items-center justify-between gap-2 px-1">
        <div>
          Mostrando <strong>{itensFiltrados.length}</strong> de <strong>{totalItens}</strong> itens cadastrados.
        </div>
        <div className="text-slate-400">
          Dados didáticos estritamente fictícios para apresentação do MVP universitário.
        </div>
      </div>
    </div>
  );
}
