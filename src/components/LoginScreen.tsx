'use client';

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { FlaskConical, Shield, User, Lock, Mail, AlertCircle } from 'lucide-react';

const CREDENCIAIS_RAPIDAS = {
  admin: { email: 'admin@laboratorio.edu.br', senha: 'admin123' },
  usuario: { email: 'tecnico@laboratorio.edu.br', senha: 'tecnico123' },
} as const;

export function LoginScreen() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');

  const entrar = (emailInformado: string, senhaInformada: string) => {
    const resultado = login(emailInformado, senhaInformada);
    setErro(resultado.ok ? '' : resultado.erro ?? 'Não foi possível entrar.');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !senha) {
      setErro('Informe e-mail e senha para acessar.');
      return;
    }
    entrar(email, senha);
  };

  const usarCredencialRapida = (tipo: 'admin' | 'usuario') => {
    const credencial = CREDENCIAIS_RAPIDAS[tipo];
    setEmail(credencial.email);
    setSenha(credencial.senha);
    entrar(credencial.email, credencial.senha);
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
              <label htmlFor="email" className="block text-sm font-medium text-slate-700">
                E-mail
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  id="email"
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="usuario@laboratorio.edu.br"
                  className="block w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                />
              </div>
            </div>

            <div>
              <label htmlFor="senha" className="block text-sm font-medium text-slate-700">
                Senha
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  id="senha"
                  type="password"
                  autoComplete="current-password"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  placeholder="••••••••"
                  className="block w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                />
              </div>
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
              Acesso rápido para demonstração (MVP)
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => usarCredencialRapida('admin')}
                className="w-full text-center px-2 py-2 border border-purple-200 text-xs font-medium rounded-lg text-purple-700 bg-purple-50 hover:bg-purple-100 transition-colors"
              >
                <Shield className="w-3.5 h-3.5 inline-block mr-1" />
                Administrador
              </button>
              <button
                type="button"
                onClick={() => usarCredencialRapida('usuario')}
                className="w-full text-center px-2 py-2 border border-blue-200 text-xs font-medium rounded-lg text-blue-700 bg-blue-50 hover:bg-blue-100 transition-colors"
              >
                <User className="w-3.5 h-3.5 inline-block mr-1" />
                Usuário comum
              </button>
            </div>
            <div className="mt-3 text-xs text-slate-500 space-y-1">
              <p>
                <strong>Admin:</strong> admin@laboratorio.edu.br / admin123
              </p>
              <p>
                <strong>Usuário:</strong> tecnico@laboratorio.edu.br / tecnico123
              </p>
            </div>
          </div>

          <div className="mt-5 p-3 rounded-lg bg-amber-50/70 border border-amber-200 text-xs text-amber-800">
            <strong>Aviso de uso e segurança:</strong> aplicativo didático com dados 100% fictícios e autenticação de demonstração. Não é ferramenta clínica e não apoia decisão diagnóstica.
          </div>
        </div>
      </div>
    </div>
  );
}
