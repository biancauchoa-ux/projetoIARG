'use client';

import React from 'react';
import { useAuth } from '../context/AuthContext';
import { FlaskConical, LogOut, Shield, User } from 'lucide-react';

export function Header() {
  const { usuario, logout } = useAuth();

  if (!usuario) return null;

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="bg-teal-600 text-white p-2 rounded-lg">
            <FlaskConical className="w-5 h-5" />
          </div>
          <div>
            <span className="font-bold text-slate-800 text-lg tracking-tight">Inventário Lab</span>
            <span className="hidden sm:inline-block ml-2 text-xs font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
              Ensino Universitário
            </span>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 text-sm text-slate-700">
            {usuario.papel === 'admin' ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-100 text-purple-800 border border-purple-200">
                <Shield className="w-3.5 h-3.5" /> Administrador
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 border border-blue-200">
                <User className="w-3.5 h-3.5" /> Usuário Comum
              </span>
            )}
            <span className="hidden md:inline font-medium text-slate-600">{usuario.email}</span>
          </div>

          <button
            onClick={logout}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-md border border-slate-200 transition-colors"
            title="Sair do sistema"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Sair</span>
          </button>
        </div>
      </div>
    </header>
  );
}
