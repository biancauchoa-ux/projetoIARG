"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { getSupabase } from "@/lib/supabase/client";

export default function AppLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const router = useRouter();
  const pathname = usePathname();
  const [pronto, setPronto] = useState(false);
  const [email, setEmail] = useState("");

  useEffect(() => {
    const supabase = getSupabase();

    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) {
        router.replace("/login");
        return;
      }
      setEmail(data.session.user.email ?? "");
      setPronto(true);
    });

    const { data: inscricao } = supabase.auth.onAuthStateChange(
      (_evento, sessao) => {
        if (!sessao) {
          router.replace("/login");
        }
      },
    );

    return () => inscricao.subscription.unsubscribe();
  }, [router]);

  async function sair() {
    await getSupabase().auth.signOut();
    router.replace("/login");
  }

  if (!pronto) {
    return (
      <main className="screen-loading">
        <div className="spinner" aria-hidden="true" />
        <p>Carregando o inventário…</p>
      </main>
    );
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-inner">
          <div className="app-identity">
            <span className="brand-mark small">LB</span>
            <div>
              <strong>Inventário do Laboratório</strong>
              <span>Laboratório de ensino · dados fictícios</span>
            </div>
          </div>

          <nav className="app-nav" aria-label="Seções do sistema">
            <Link
              href="/"
              className={pathname === "/" ? "app-nav-link is-active" : "app-nav-link"}
            >
              Itens
            </Link>
            <Link
              href="/relatorios"
              className={
                pathname === "/relatorios"
                  ? "app-nav-link is-active"
                  : "app-nav-link"
              }
            >
              Relatórios
            </Link>
          </nav>

          <div className="app-user">
            <span className="user-email" title={email}>
              {email}
            </span>
            <button type="button" className="button-ghost" onClick={sair}>
              Sair
            </button>
          </div>
        </div>
      </header>

      <main className="app-main">{children}</main>
    </div>
  );
}
