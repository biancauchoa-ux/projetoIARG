'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { UsuarioAutenticado } from '../types';
import { USUARIOS_DEMO } from '../lib/dados-ficticios';

interface AuthContextType {
  usuario: UsuarioAutenticado | null;
  carregando: boolean;
  login: (email: string, papel?: 'admin' | 'usuario') => boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  usuario: null,
  carregando: true,
  login: () => false,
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

  const login = (email: string, papel?: 'admin' | 'usuario'): boolean => {
    // Procura na lista demo ou cria sessão com o papel selecionado
    const usuarioEncontrado = USUARIOS_DEMO.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    let novoUsuario: UsuarioAutenticado;
    if (usuarioEncontrado) {
      novoUsuario = usuarioEncontrado;
    } else {
      novoUsuario = {
        id: `user-${Date.now()}`,
        email,
        nome: papel === 'admin' ? 'Administrador' : 'Técnico / Usuário Comum',
        papel: papel || 'usuario',
      };
    }

    setUsuario(novoUsuario);
    localStorage.setItem('lab_usuario_sessao', JSON.stringify(novoUsuario));
    return true;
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
