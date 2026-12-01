'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { UsuarioAutenticado } from '../types';
import { SENHAS_DEMO, USUARIOS_DEMO } from '../lib/dados-ficticios';

interface ResultadoLogin {
  ok: boolean;
  erro?: string;
}

interface AuthContextType {
  usuario: UsuarioAutenticado | null;
  carregando: boolean;
  login: (email: string, senha: string) => ResultadoLogin;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  usuario: null,
  carregando: true,
  login: () => ({ ok: false, erro: 'Autenticação indisponível.' }),
  logout: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [usuario, setUsuario] = useState<UsuarioAutenticado | null>(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    // Recupera a sessão do localStorage se existir
    const usuarioSalvo = localStorage.getItem('lab_usuario_sessao');
    if (usuarioSalvo) {
      try {
        setUsuario(JSON.parse(usuarioSalvo));
      } catch {
        localStorage.removeItem('lab_usuario_sessao');
      }
    }
    setCarregando(false);
  }, []);

  const login = (email: string, senha: string): ResultadoLogin => {
    const emailNormalizado = email.trim().toLowerCase();
    const usuarioEncontrado = USUARIOS_DEMO.find(
      (u) => u.email.toLowerCase() === emailNormalizado
    );

    if (!usuarioEncontrado || SENHAS_DEMO[emailNormalizado] !== senha) {
      return {
        ok: false,
        erro: 'E-mail ou senha inválidos. Use um dos acessos de demonstração.',
      };
    }

    setUsuario(usuarioEncontrado);
    localStorage.setItem('lab_usuario_sessao', JSON.stringify(usuarioEncontrado));
    return { ok: true };
  };

  const logout = () => {
    setUsuario(null);
    localStorage.removeItem('lab_usuario_sessao');
  };

  return (
    <AuthContext.Provider value={{ usuario, carregando, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
