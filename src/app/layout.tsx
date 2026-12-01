import './globals.css';
import type { Metadata } from 'next';
import { AuthProvider } from '../context/AuthContext';
import { Header } from '../components/Header';

export const metadata: Metadata = {
  title: 'Inventário do Laboratório de Ensino',
  description: 'Sistema de gestão de estoque de insumos, vidraria e equipamentos universitários.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body className="bg-slate-50 min-h-screen text-slate-800 antialiased">
        <AuthProvider>
          <Header />
          <main>{children}</main>
        </AuthProvider>
      </body>
    </html>
  );
}
