"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { getSupabase } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [verificando, setVerificando] = useState(true);

  useEffect(() => {
    try {
      const supabase = getSupabase();
      supabase.auth.getSession().then(({ data }) => {
        if (data.session) {
          router.replace("/");
          return;
        }
        setVerificando(false);
      });
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Falha ao iniciar o Supabase.");
      setVerificando(false);
    }
  }, [router]);

  async function entrar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErro("");
    setCarregando(true);

    try {
      const supabase = getSupabase();
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: senha,
      });

      if (error) {
        setErro(
          error.message.toLowerCase().includes("invalid")
            ? "E-mail ou senha incorretos."
            : `Não foi possível entrar: ${error.message}`,
        );
        return;
      }

      router.replace("/");
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Falha ao entrar.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-brand" aria-hidden="true">
        <div className="brand-mark">LB</div>
        <h1>Inventário do Laboratório de Ensino</h1>
        <p>
          Controle simples de insumos, vidrarias e equipamentos para as aulas
          práticas.
        </p>
        <ul>
          <li>Saldo sempre calculado pelos movimentos</li>
          <li>Estoque baixo destacado na lista</li>
          <li>Apenas dados fictícios nesta demonstração</li>
        </ul>
      </section>

      <section className="login-panel">
        <div className="login-card">
          <p className="eyebrow">Acesso restrito</p>
          <h2>Entrar no sistema</h2>
          <p className="muted">
            Use a conta criada pelo administrador do laboratório.
          </p>

          {verificando ? (
            <p className="muted">Verificando sessão…</p>
          ) : (
            <form onSubmit={entrar} className="form-stack">
              <label htmlFor="email">E-mail</label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="nome@exemplo.com"
              />

              <label htmlFor="senha">Senha</label>
              <input
                id="senha"
                type="password"
                autoComplete="current-password"
                required
                value={senha}
                onChange={(event) => setSenha(event.target.value)}
                placeholder="Sua senha"
              />

              {erro ? <p className="form-error" role="alert">{erro}</p> : null}

              <button type="submit" className="button-primary" disabled={carregando}>
                {carregando ? "Entrando…" : "Entrar"}
              </button>
            </form>
          )}

          <p className="login-footnote">
            Esqueceu a senha? O administrador redefine o acesso pelo painel do
            Supabase.
          </p>
        </div>
      </section>
    </main>
  );
}
