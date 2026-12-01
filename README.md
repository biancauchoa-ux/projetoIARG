# Projeto IA

Projeto de Inteligência Artificial para a área da saúde.

## Instruções para Agentes

Consulte o arquivo [AGENTS.md](AGENTS.md) para orientações sobre o fluxo de trabalho e regras operacionais.

## Aplicativo (MVP)

Aplicativo web em **Next.js + Supabase** para o inventário do laboratório de ensino. Usa somente dados fictícios.

### Como rodar localmente

1. Copie `.env.example` para `.env.local` e preencha com os valores do Supabase.
2. Instale as dependências: `npm install`
3. Inicie o servidor: `npm run dev`
4. Abra `http://localhost:3000`.

### Banco de dados

No **SQL Editor** do Supabase, execute nesta ordem:

1. `supabase/schema.sql` — tabelas, saldo calculado, proteção contra saldo negativo e segurança (RLS).
2. `supabase/seed.sql` — 17 itens, 29 movimentações e 4 calibrações/manutenções fictícias.

Se o banco já existia, execute `schema.sql` novamente: ele é idempotente e aplica a trava que impede saída maior que o saldo.

O cenário de demonstração deixa **5 itens em estoque baixo**: Álcool 96%, Lugol, Azul de metileno, Soro fisiológico e Luvas M. Equipamentos não entram no alerta de estoque baixo; saldo zero ainda aparece como esgotado.

Depois, crie as contas de demonstração em **Authentication > Users**:

- `admin@example.com` (administrador)
- `usuario@example.com` (usuário comum)

O esquema promove `admin@example.com` a administrador. Se a conta for criada depois, execute novamente o trecho de promoção em `schema.sql`.

Em **Authentication > Sign In / Providers**, desligue **Allow new users to sign up**. As contas são criadas apenas pelo administrador, conforme a especificação.

### Entradas, saídas e ficha do item

Na lista de itens, clique em **Abrir ficha** para ver os dados, o saldo calculado e o histórico de movimentos.

- **Administrador:** registra entradas (motivo `compra`) e saídas.
- **Usuário comum:** registra apenas saídas (`consumo` ou `perda/descarte`), sempre em seu próprio nome.
- O saldo nunca é digitado. Ele é a soma das entradas menos as saídas válidas.
- Uma saída maior que o saldo é bloqueada na tela e também no banco, inclusive em acessos simultâneos.

### Verificações

- Tipos: `npm run typecheck`
- Build de produção: `npm run build`

Ainda não há testes automatizados nem CI neste projeto.
