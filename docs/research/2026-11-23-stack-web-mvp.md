# Pesquisa: opções de aplicativo web para o inventário do laboratório

**Data:** 23/11/2026
**Ticket:** #9 — Pesquisa: opções de app web com login e banco de dados
**Como ler:** ✅ indica informação tirada da documentação oficial (links em *Fontes*). 💭 indica avaliação para o contexto do grupo (5 estudantes iniciantes, 8 dias, demonstração que não pode falhar).

## 1. Comparação rápida

| Opção | Login com senha | Banco de dados grátis | Publicação grátis | Demo sem internet | Esforço 💭 |
|---|---|---|---|---|---|
| **1. Next.js + Postgres gerenciado** (Vercel + Neon) | não vem pronto; precisa montar sessão, cookies e senha 💭 | Neon Free: 1 GB, 100 CU-horas/mês, dorme após 5 min ✅ | Vercel Hobby: 100 GB de tráfego, 1 milhão de execuções ✅ | não; só com banco local em Docker ou vídeo 💭 | alto |
| **2. Next.js + Supabase** (Auth + Postgres) | pronto, e-mail + senha, já vem ligado ✅ | 500 MB por projeto, 2 projetos ativos ✅ | Vercel Hobby + Supabase Free ✅ | **sim**, com Supabase local (Docker) ✅ | médio |
| **3. Firebase** (Auth + Firestore) | pronto ✅ | Firestore: 1 GiB, 20 mil escritas/dia, 50 mil leituras/dia ✅ | Firebase Hosting: 10 GB e 360 MB/dia ✅ | sim, com o Emulator Suite ✅ | médio |
| **4. Django + SQLite** | pronto (auth + admin prontos) ✅ | SQLite já embutido, nada para instalar ✅ | existe grátis, mas não é "1 clique" 💭 | **sim, a mais simples** ✅ | médio |
| **5. Node/Express ou SvelteKit + SQLite** | do zero 💭 | SQLite em arquivo ✅ | não há plano grátis com disco permanente 💭 | sim | baixo no código, alto no "fazer tudo à mão" |

## 2. O que cada opção significa na prática

**Next.js + Neon.** O Next.js cria o projeto com um comando e roda no Windows ✅. Mas ele **não traz login**: seria preciso escrever cadastro, hash de senha, cookie de sessão e proteção de rotas — o erro mais provável de consumir os 8 dias 💭. O Neon no plano grátis dá 1 GB, 100 CU-horas por projeto/mês e **suspende o banco após 5 minutos parado** ✅. O Neon também tem login gerenciado grátis (até 60 mil usuários ativos) ✅.

**Next.js + Supabase.** Um único fornecedor resolve login **e** banco, e a documentação tem um comando que já cria o app com autenticação por cookie configurada: `npx create-next-app@latest my-app -e with-supabase` ✅. Como é SQL, o relatório (estoque baixo, consumo por período, soma de dinheiro) é uma consulta simples 💭. Ponto de atenção ✅: a confirmação de e-mail vem **ligada** em projetos na nuvem, e o serviço de e-mail padrão tem limite de **2 e-mails por hora** — isso trava a criação de contas ao vivo.

**Firebase.** Login e banco prontos e generosos para o tamanho do grupo ✅. O problema é o modelo: Firestore não é SQL, então "somar consumo do mês" e "listar abaixo do mínimo" exigem desnormalizar dados ou programar agregações 💭.

**Django.** É o único que já vem com **login, tela de administração e banco SQLite** sem instalar nada ✅ — e rodar localmente (`py manage.py runserver`) é o caminho mais curto para uma demo sem internet ✅. O custo é a publicação: o servidor embutido não serve para produção ✅ e colocar no ar exige configurar servidor WSGI em algum serviço 💭.

**Node/Express ou SvelteKit + SQLite.** Ótimo para aprender, ruim para prazo: sem login pronto, sem hospedagem grátis com disco permanente (o arquivo `.db` se perde em serviços serverless) 💭.

## 3. Riscos que podem derrubar a demonstração

1. **Login feito à mão.** Escrever autenticação segura do zero é o item que mais consome tempo de iniciante 💭. Usar login pronto (Supabase ou Django).
2. **E-mail bloqueando cadastro.** Confirmação de e-mail ligada + limite de 2 e-mails/hora no Supabase ✅ = contas que não são criadas na hora da demo. Solução: desligar confirmação e criar as contas pelo painel, com senhas fictícias.
3. **Serviço "dormindo" ou pausado.** Supabase pausa projeto grátis após **1 semana sem uso** ✅; Neon suspende o compute após 5 min ✅. Ensaio obrigatório na véspera.
4. **Hospedagem pausando o site.** No Vercel Hobby o site **é pausado** se passar do limite gratuito ✅. E o Hobby **não conecta repositório que pertence a uma organização do GitHub** ✅ — o repositório do curso é privado e pessoal, então isso não bloqueia.
5. **"Sem internet" só funciona com banco local.** Supabase local exige Docker Desktop (recomendado no Windows) ✅; instalar, baixar imagens e testar leva tempo 💭.
6. **Escopo grande demais para 5 pessoas.** Cada serviço novo é mais um lugar para errar; menos peças móveis vale mais que "stack moderna" 💭.

## 4. Recomendação

**Seguir com Next.js + Supabase (login por e-mail/senha + Postgres), publicado no Vercel Hobby.**

É a única combinação em que **login e banco vêm prontos e conversam entre si**, o relatório é SQL simples e existe um **caminho oficial para rodar tudo offline** ✅.

Modelo de dados mínimo (4 tabelas): `itens` (nome, tipo, unidade, estoque mínimo, preço unitário), `movimentacoes` (item, tipo entrada/saída, quantidade, data, responsável), `manutencoes` (item, tipo calibração/manutenção, data feita, próxima data) e `perfis` (nome, papel). Somente dados fictícios.

**Ordem sugerida:** dias 1–2 → "fatia fina": login funcionando + 1 tela de itens + publicação no ar (se isso não fechar no dia 2, trocar para Django + SQLite). Dias 3–5 → cadastro de itens, entrada/saída, avisos de calibração. Dia 6 → relatório e valores. Dia 7 → dados de exemplo, ensaio geral e vídeo. Dia 8 → só ajustes pequenos.

## 5. Plano B para o dia da demonstração

- **Nível 0 (obrigatório):** ensaiar no dia 7 com o site publicado, dois logins diferentes e dados já cadastrados.
- **Nível 1 (rede instável):** celular como roteador e abrir o site 10 minutos antes. Se a primeira tela demorar, é o banco acordando ✅ — recarregar uma vez.
- **Nível 2 (sem internet):** rodar local com `npm run dev` + `npx supabase start` (Docker) e as variáveis apontando para o Supabase local ✅. Só contar com isso se estiver testado até o dia 6.
- **Nível 3 (sempre pronto):** vídeo de 3 minutos gravado no dia 7 + capturas de tela + o app aberto localmente com dados fictícios.
- **Nunca:** criar conta de usuário ao vivo, mexer no banco ao vivo, publicar versão nova minutos antes de apresentar.

## 6. Fontes

- Next.js — instalação: https://nextjs.org/docs/app/getting-started/installation
- Next.js — rodar o próprio servidor (demo local): https://nextjs.org/docs/app/guides/self-hosting
- Vercel — plano Hobby (limites): https://vercel.com/docs/plans/hobby
- Vercel — limites e repositório de organização no Hobby: https://vercel.com/docs/limits
- Vercel — limites de funções: https://vercel.com/docs/functions/limitations
- Vercel — planos e pausa por excesso de uso: https://vercel.com/docs/plans
- Neon — planos (Free: 1 GB, 100 CU-horas, dormir após 5 min): https://neon.com/docs/introduction/plans
- Supabase — preços (500 MB, 2 projetos, pausa após 1 semana): https://supabase.com/pricing
- Supabase — login com senha e limite de e-mail: https://supabase.com/docs/guides/auth/passwords
- Supabase — desenvolvimento local/offline: https://supabase.com/docs/guides/local-development
- Supabase — começar com Next.js (template `with-supabase`): https://supabase.com/docs/guides/getting-started/quickstarts/nextjs
- Firebase — preços e cotas grátis: https://firebase.google.com/pricing
- Firebase — cotas do Firestore: https://firebase.google.com/docs/firestore/quotas
- Firebase — emuladores locais: https://firebase.google.com/docs/emulator-suite
- Django — tutorial 2 (SQLite padrão, auth e admin): https://docs.djangoproject.com/en/stable/intro/tutorial02/
- Django — tutorial 1 (servidor de desenvolvimento): https://docs.djangoproject.com/en/stable/intro/tutorial01/
- Node.js — módulo `node:sqlite` (release candidate): https://nodejs.org/api/sqlite.html
- SvelteKit — adaptadores de publicação: https://svelte.dev/docs/kit/adapters
