'use client';

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { FlaskConical, Shield, User, Lock, Mail, AlertCircle } from 'lucide-react';

export function LoginScreen() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [papelEscolhido, setPapelEscolhido] = useState<'admin' | 'usuario'>('admin');
  const [erro, setErro] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setErro('Informe o seu e-mail para acessar.');
      return;
    }
    setErro('');
    login(email, papelEscolhido);
  };

  const usarCredencialRapida = (tipo: 'admin' | 'usuario') => {
    if (tipo === 'admin') {
      setEmail('admin@laboratorio.edu.br');
      setSenha('••••••••');
      setPapelEscolhido('admin');
      login('admin@laboratorio.edu.br', 'admin');
    } else {
      setEmail('tecnico@laboratorio.edu.br');
      setSenha('••••••••');
      setPapelEscolhido('usuario');
      login('tecnico@laboratorio.edu.br', 'usuario');
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center py-12 sm:px-6 lg:px-8 bg-slate-50">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="mx-auto w-14 h-14 bg-teal-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-teal-600/20">
          <FlaskConical className="w-8 h-8" />
        </div>
        <h2 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
          Inventário do Laboratório
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Gestão de Insumos, Vidraria e Equipamentos de Ensino
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-sm border border-slate-200 rounded-xl sm:px-10">
          <form className="space-y-4" onSubmit={handleSubmit}>
            {erro && (
              <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm flex items-center gap-2 border border-red-200">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{erro}</span>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-700">E-mail</label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="usuario@laboratorio.edu.br"
                  className="block w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">Senha</label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  type="password"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  placeholder="••••••••"
                  className="block w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Perfil de Acesso
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPapelEscolhido('admin')}
                  className={`p-2.5 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                    papelEscolhido === 'admin'
                      ? 'border-purple-600 bg-purple-50 text-purple-700 shadow-sm'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Shield className="w-4 h-4" />
                  Administrador
                </button>
                <button
                  type="button"
                  onClick={() => setPapelEscolhido('usuario')}
                  className={`p-2.5 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                    papelEscolhido === 'usuario'
                      ? 'border-blue-600 bg-blue-50 text-blue-700 shadow-sm'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <User className="w-4 h-4" />
                  Usuário Comum
                </button>
              </div>
              <p className="mt-1.5 text-xs text-slate-500">
                {papelEscolhido === 'admin'
                  ? 'Acesso total: visualiza valores monetários e custos financeiros.'
                  : 'Acesso operacional: valores monetários ficam ocultos.'}
              </p>
            </div>

            <button
              type="submit"
              className="w-full mt-2 flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-teal-600 hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 transition-colors"
            >
              Entrar no Sistema
            </button>
          </form>

          <div className="mt-6 border-t border-slate-100 pt-4">
            <div className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-2 text-center">
              Acesso Rápido para Demonstração (MVP)
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => usarCredencialRapida('admin')}
                className="w-full text-center px-2 py-2 border border-purple-200 text-xs font-medium rounded-lg text-purple-700 bg-purple-50 hover:bg-purple-100 transition-colors"
              >
                1-Clique: Admin (com preços)
              </button>
              <button
                type="button"
                onClick={() => usarCredencialRapida('usuario')}
                className="w-full text-center px-2 py-2 border border-blue-200 text-xs font-medium rounded-lg text-blue-700 bg-blue-50 hover:bg-blue-100 transition-colors"
              >
                1-Clique: Usuário (sem preços)
              </button>
            </div>
          </div>

          <div className="mt-5 p-3 rounded-lg bg-amber-50/70 border border-amber-200 text-xs text-amber-800">
            <strong>Aviso de uso e segurança:</strong> Aplicativo de uso didático universitário com dados 100% fictícios. Não é ferramenta clínica e não apoia decisão diagnóstica.
          </div>
        </div>
      </div>
    </div>
  );
}
