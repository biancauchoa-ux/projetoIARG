import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Inventário do Laboratório de Ensino",
  description:
    "Controle de itens e estoque do laboratório de ensino. Dados fictícios para demonstração.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
