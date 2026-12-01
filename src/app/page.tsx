'use client';

import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LoginScreen } from '../components/LoginScreen';
import { ListaItensScreen } from '../components/ListaItensScreen';

export default function Home() {
  const { usuario, carregando } = useAuth();

  if (carregando) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-teal-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-500 font-medium">Carregando sistema do laboratório...</p>
        </div>
      </div>
    );
  }

  if (!usuario) {
    return <LoginScreen />;
  }

  return <ListaItensScreen />;
}
