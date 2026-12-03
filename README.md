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

1. `supabase/schema.sql` — tabelas, saldo calculado, trava contra saldo negativo, próxima calibração dos equipamentos e segurança (RLS).
2. Crie as contas de demonstração em **Authentication > Users**, informando o nome de exibição em **User Metadata**:
   - `admin@example.com` — `{"nome": "Administrador Demo"}` (administrador)
   - `usuario@example.com` — `{"nome": "Usuário Demo"}` (usuário comum)
3. `supabase/seed.sql` — 17 itens, 29 movimentações e 4 calibrações/manutenções fictícias.

Se as contas foram criadas depois do `schema.sql`, rode `schema.sql` novamente (ele é idempotente) para promover `admin@example.com` a administrador. Se o `seed.sql` rodou antes das contas existirem, rode-o de novo: ele não duplica dados e preenche o autor dos movimentos de demonstração que ainda estiverem sem autor (movimentos já corrigidos podem ficar de fora).

Se o histórico mostrar **Usuário do sistema**, a conta não tem `nome` nos metadados. Preencha **User Metadata** com `{"nome": "..."}` e rode `schema.sql` novamente para atualizar o perfil. Se o aviso continuar mesmo com o metadado preenchido, confirme que o `schema.sql` atualizado foi executado: a função que busca os nomes pode estar antiga.

Se o banco já existia, execute `schema.sql` novamente: ele é idempotente e aplica a trava que impede qualquer movimento de deixar o saldo negativo, inclusive correções, cancelamentos e reativações.

O cenário de demonstração deixa **5 itens em estoque baixo**: Álcool 96%, Lugol, Azul de metileno, Soro fisiológico e Luvas M. Equipamentos não entram no alerta de estoque baixo; saldo zero ainda aparece como esgotado.

Em **Authentication > Sign In / Providers**, desligue **Allow new users to sign up**. As contas são criadas apenas pelo administrador, conforme a especificação.

### Entradas, saídas e ficha do item

Na lista de itens, clique em **Abrir ficha** para ver os dados, o saldo calculado e o histórico de movimentos.

- **Administrador:** registra entradas (motivo `compra`) e saídas.
- **Usuário comum:** registra apenas saídas (`consumo` ou `perda/descarte`), sempre em seu próprio nome.
- O saldo nunca é digitado. Ele é a soma das entradas menos as saídas válidas.
- No app, a tela bloqueia a inclusão de uma saída maior que o saldo. No banco, a regra vale para qualquer movimento — inclusão, correção de quantidade, troca de item ou tipo, cancelamento e reativação —, inclusive em acessos simultâneos. A carga inicial do `seed.sql` é marcada como confiável; qualquer movimento feito pelo app ou pela API, inclusive pela chave `service_role`, passa pela checagem. Escritas diretas no SQL Editor continuam sendo uma decisão de confiança de quem administra o banco.

### Verificações

- Tipos: `npm run typecheck`
- Build de produção: `npm run build`

Ainda não há testes automatizados nem CI neste projeto.
