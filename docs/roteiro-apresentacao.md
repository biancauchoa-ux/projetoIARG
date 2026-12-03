# Roteiro da demonstração e divisão da fala

**Projeto:** Inventário do Laboratório de Ensino  
**Entrega:** 08/12/2026  
**Duração-alvo:** cerca de 10 minutos de demonstração (roteiro de 10:30) + 2 minutos para perguntas  
**Dados:** somente fictícios

> **Aviso obrigatório:** este app organiza o estoque de um laboratório de ensino. Ele **não é ferramenta clínica validada** e não deve apoiar decisão sobre pacientes. Nenhum dado real de paciente, estudante ou participante de pesquisa é usado na demonstração.

---

## 1. Divisão da fala

| Ordem | Tempo | Quem fala | Assunto | Tela |
|---|---|---|---|---|
| 1 | 0:00–1:00 | **Melyssa** | Abertura, problema e aviso de limitação | Login |
| 2 | 1:00–2:30 | **Amea** | Itens, busca, filtros e alertas | Itens do laboratório |
| 3 | 2:30–5:00 | **Bianca** | Relatórios e valores financeiros | Relatórios |
| 4 | 5:00–7:00 | **Ana** | Ficha do item e registro de saída | Ficha do item |
| 5 | 7:00–8:30 | **Rafaella** | Calibração e manutenção dos equipamentos | Painel de calibrações |
| 6 | 8:30–9:30 | **Melyssa** | Perfil comum x administrador | Ficha e relatórios |
| 7 | 9:30–10:30 | **Melyssa** | Fechamento, limitações e convite a perguntas | Lista de itens |

**Combinação prática:** Melyssa opera o mouse e o teclado e faz as trocas de tela; cada pessoa narra a sua parte. Se o grupo preferir, cada uma pode operar a própria parte, desde que os ensaios tenham sido feitos nesse formato. Nas perguntas, Melyssa modera e cada responsável complementa a parte que apresentou.

---

## 2. Antes de começar (checklist)

- [ ] Rodar o `supabase/schema.sql` atualizado no SQL Editor (pendência da Issue #27). Sem isso, o painel de calibrações pode aparecer indisponível.
- [ ] Confirmar que a Issue #17 (ficha do item e bloqueio de saldo no banco) está mergeada na `main`. Sem ela, o passo 3.4 não funciona e a resposta sobre saldo negativo não se sustenta.
- [ ] Conferir se o `supabase/seed.sql` está aplicado: 17 itens, 29 movimentações, 4 registros de manutenção, 5 itens em estoque baixo.
- [ ] Lembrar que o soro fisiológico está com validade 28/11/2026, já vencida na data da entrega; o app mostra a data, mas não alerta vencimento.
- [ ] Testar o login das duas contas: `admin@example.com` (administrador) e `usuario@example.com` (usuário comum). As senhas ficam combinadas com o grupo e não aparecem no repositório.
- [ ] Confirmar que o cadastro público está desligado no Supabase.
- [ ] Deixar a planilha [`docs/dados/planilha-demonstracao.xlsx`](dados/planilha-demonstracao.xlsx) aberta em outra janela.
- [ ] Deixar o vídeo de garantia baixado no computador da apresentação.
- [ ] Testar internet e ter um celular com hotspot como reserva.
- [ ] Fechar notificações, deixar o navegador em 110% de zoom e esconder abas do Supabase e do SQL Editor.
- [ ] Não mostrar senhas na tela: o campo de senha já aparece mascarado.
- [ ] Se o grupo ensaiou a saída, decidir como voltar ao cenário original (ou usar os números que estiverem na tela).

**Atenção ao período do relatório:** a aba **Consumo do período** começa no primeiro dia do mês atual. Como os dados fictícios de consumo estão entre outubro e novembro de 2026, no dia da apresentação é preciso preencher **De 01/10/2026** e **Até 30/11/2026**. Sem isso, a tela mostra “Nenhum consumo no período”.

**Números de referência do cenário inicial:** 17 itens (9 insumos, 4 vidrarias, 4 equipamentos), 5 itens em estoque baixo, R$ 8.500,60 em estoque, R$ 376,90 de consumo e R$ 43,00 de perdas no período de 01/10 a 30/11/2026. Se o grupo já tiver ensaiado a saída de demonstração, o saldo do álcool 70% e o valor total do estoque ficam menores; nesse caso, use os números que aparecerem na tela. O consumo e as perdas de outubro a novembro não mudam, porque a saída de teste é registrada com a data do dia.

---

## 3. Roteiro detalhado

### 3.1 Abertura — Melyssa (1 min)

**Tela:** login, sem sessão aberta.

**Fala:**

> “Boa tarde. Nosso grupo desenvolveu um aplicativo web para organizar o estoque do laboratório de ensino: insumos, vidrarias e equipamentos. O problema é conhecido: material que acaba sem aviso, reagente vencido e equipamento com calibração atrasada. O app resolve isso com saldo calculado, alertas de estoque e controle de calibração. Antes de começar, um aviso importante: ele é uma ferramenta didática de organização, **não é ferramenta clínica validada** e não deve ser usado para decisão sobre pacientes. Todos os dados são fictícios.”

Enquanto fala, entrar com a conta `admin@example.com` e ir para **Itens**.

---

### 3.2 Itens, busca e alertas — Amea (1,5 min)

**Tela:** **Itens do laboratório**.

**Cliques:**

1. Mostrar os cartões do topo: **Itens ativos 17**, **Estoque baixo 5**, **Equipamentos 4**, **Calibrações pendentes 2**.
2. Na busca, digitar `álcool` e mostrar os dois itens encontrados.
3. Limpar a busca e trocar o filtro **Tipo** para **Insumos** (9 itens); depois **Equipamentos** (4 itens) e voltar para **Todos**.
4. Apontar os status **Estoque baixo**, **Em dia** e a coluna **Calibração**.

**Fala:**

> “Temos 17 itens: 9 insumos, 4 vidrarias e 4 equipamentos. O saldo não é digitado: ele vem da soma das entradas menos as saídas. Cinco itens estão no estoque mínimo ou abaixo: álcool 96%, Lugol, azul de metileno, soro fisiológico e luvas M. Equipamentos não entram no alerta de reposição, porque o mínimo deles representa a disponibilidade necessária para uso. A busca funciona por nome, marca, local ou patrimônio, e o filtro separa insumo, vidraria e equipamento.”

---

### 3.3 Relatórios e financeiro — Bianca (2,5 min)

**Tela:** **Relatórios**.

**Cliques:**

1. Abrir a aba **Estoque atual**. Mostrar o resumo **Valor total em estoque** (R$ 8.500,60 no cenário inicial) e as colunas **Valor un.** e **Total**.
2. Abrir **Estoque baixo** e mostrar os 5 itens.
3. Abrir **Consumo do período**. Preencher **De 01/10/2026** e **Até 30/11/2026**. Mostrar o total **R$ 376,90** e a seção **Perdas e descartes (não entram no consumo)**, com **R$ 43,00**.
4. Abrir **Calibrações** e mostrar **Banho-maria (Vencida)**, **Balança analítica (Vence em até 60 dias)**, **pHmetro (Em dia)** e **Microscópio binocular (Sem calibração)**.
5. Clicar em **Imprimir** apenas para mostrar que a tela tem versão de impressão; se preferir, mencionar sem abrir a impressora.

**Fala:**

> “Os relatórios saem da mesma tela. Em estoque atual, o administrador vê o valor total do estoque — cerca de R$ 8,5 mil — e o valor de cada item. Em estoque baixo, aparecem os cinco itens críticos. No consumo do período, somamos apenas as saídas por consumo: R$ 376,90 entre outubro e novembro. Perdas e descartes ficam em uma linha separada, com R$ 43,00, porque não são consumo de aula. A aba de calibrações mostra o que venceu e o que está na janela de aviso. Quem não é administrador não vê nenhum valor financeiro.”

---

### 3.4 Ficha do item e movimentação — Ana (2 min)

**Tela:** **Itens do laboratório**.

**Cliques:**

1. Buscar `álcool` e abrir a ficha de **Álcool etílico 70%** pelo link **Abrir ficha**.
2. Mostrar os cartões **Saldo atual**, **Entradas**, **Saídas** e **Estoque mínimo** (no cenário inicial: 16 un (1 L), 18, 2 e 6).
3. Em **Registrar saída**, escolher **Consumo em aula** e digitar `999`. Clicar em **Registrar saída** e mostrar o erro de saldo insuficiente (no cenário inicial: **“Saldo insuficiente: há 16 un (1 L) disponível(is).”**).
4. Corrigir a quantidade para `2`, clicar em **Registrar saída** e mostrar a mensagem **“Saída registrada. O saldo foi atualizado.”**
5. Mostrar o saldo atualizado (no cenário inicial, **14 un (1 L)**) e a nova linha no **Histórico de movimentos**, com data, motivo **Consumo em aula**, quantidade **−2 un (1 L)** e o nome de quem registrou.

**Fala:**

> “A ficha reúne os dados do item, o saldo calculado e o histórico. O saldo é sempre entradas menos saídas; ele nunca é digitado. Vou tentar uma saída de 999 unidades. O app bloqueia, porque o saldo não pode ficar negativo. Agora uma saída real de 2 unidades por consumo em aula. O saldo cai automaticamente, e o histórico registra a data, o motivo e quem fez o movimento. A entrada é registrada pelo administrador; o usuário comum registra apenas saídas.”

---

### 3.5 Calibração e manutenção — Rafaella (1,5 min)

**Tela:** clicar em **← Voltar para a lista**.

**Cliques:**

1. Mostrar o painel **Calibração dos equipamentos**.
2. Abrir o grupo **Vencidas**: **Banho-maria**, com última calibração em 15/11/2024 e próxima em 15/11/2025.
3. Mostrar o grupo **A vencer em até 60 dias**: **Balança analítica**, com próxima calibração em 20/12/2026.
4. Mostrar o rodapé: **“O aviso não bloqueia o uso do equipamento; avalie com o responsável técnico.”**

**Fala:**

> “A calibração vale só para equipamentos. A próxima data é calculada pela última calibração mais a periodicidade. O aviso começa 60 dias antes do vencimento e o equipamento vencido continua liberado para uso, apenas com o alerta, porque a decisão de uso é do responsável técnico. Aqui o banho-maria está vencido desde novembro de 2025 e a balança entra no aviso de 60 dias. As calibrações registradas alimentam este painel e o relatório de calibrações.”

---

### 3.6 Perfil comum x administrador — Melyssa (1 min)

**Tela:** lista de itens.

**Cliques:**

1. Clicar em **Sair** e entrar com `usuario@example.com`.
2. Abrir a ficha de um item e mostrar o aviso **“Entradas são registradas pelo administrador.”** e a presença apenas do formulário de saída.
3. Abrir **Relatórios** e mostrar que as colunas **Valor un.** e **Total** não aparecem; apontar o rodapé **“Valores financeiros ocultos para o seu perfil”**.

**Fala:**

> “O sistema tem dois perfis. O administrador cadastra contas, registra entradas e vê os valores. O usuário comum consulta o estoque, registra saídas e vê os relatórios operacionais, mas não vê nenhum valor financeiro. A conta é criada pelo administrador; não existe cadastro público. Isso mantém o controle de acesso simples e adequado ao laboratório.”

---

### 3.7 Fechamento — Melyssa (1 min)

**Tela:** lista de itens.

**Fala:**

> “Resumindo: o app controla itens e saldos, registra entradas e saídas com bloqueio de saldo negativo, avisa calibrações com 60 dias de antecedência e gera relatórios de estoque, consumo e perdas, com valores só para o administrador. O que fica fora do MVP: nota fiscal, código de barras, notificação por e-mail, histórico de preços e auditoria campo a campo. Reforçando: é uma ferramenta didática, **não é ferramenta clínica validada**, e usamos somente dados fictícios. Temos também o documento em PDF, a planilha de contingência e o vídeo de garantia. Obrigada; ficamos à disposição para perguntas.”

---

## 4. Versão curta (5 minutos)

Se o tempo da disciplina for menor:

| Tempo | Quem | O que mostrar |
|---|---|---|
| 0:00–0:30 | Melyssa | Abertura e aviso de limitação |
| 0:30–1:30 | Amea | Lista, 17 itens e os 5 em estoque baixo |
| 1:30–3:00 | Bianca | Estoque atual e consumo do período (somente esses dois) |
| 3:00–4:00 | Ana | Ficha do álcool 70% e bloqueio de saída acima do saldo |
| 4:00–4:30 | Rafaella | Painel de calibrações |
| 4:30–5:00 | Melyssa | Fechamento e perguntas |

---

## 5. Perguntas prováveis

**“O app usa dados reais ou de pacientes?”**  
Não. Todos os dados são fictícios. O sistema é de estoque de laboratório de ensino e não guarda informação de paciente.

**“Isso é uma ferramenta clínica validada?”**  
Não. É uma ferramenta didática de organização de estoque. Não serve para diagnóstico, tratamento ou conduta clínica.

**“Como vocês garantem que o saldo não fica negativo?”**  
O saldo é calculado pelas movimentações, e a ficha bloqueia a saída acima do saldo. A regra também é validada no banco, inclusive em acessos simultâneos (Issue #17). A tela avisa antes, mas a regra principal fica no banco.

**“Por que o consumo mostra perdas separadas?”**  
Porque perda ou descarte não é consumo de aula. Separar ajuda a enxergar desperdício e a planejar a reposição.

**“Por que a planilha e o vídeo?”**  
São o plano B. Se a internet ou o Supabase falharem no dia, a planilha mostra os dados e o vídeo mostra o app funcionando.

**“O que ficou de fora?”**  
Nota fiscal e compras, código de barras, notificação por e-mail ou WhatsApp, histórico de preço e auditoria detalhada. Também não há alerta automático de validade de reagente; a validade aparece na lista, mas o alerta de vencimento não está no MVP. O soro fisiológico, por exemplo, está com validade 28/11/2026, já vencida na data da entrega.

---

## 6. Plano B

1. **Se o app não abrir:** abrir a planilha `docs/dados/planilha-demonstracao.xlsx` e percorrer as abas `itens`, `movimentacoes`, `manutencoes` e `resumo`, explicando o mesmo fluxo. A aba `itens` já tem a coluna **Situação do estoque** com a mesma regra do app (5 itens em estoque baixo).
2. **Se o login ou o banco falharem:** reproduzir o vídeo de garantia e continuar a fala.
3. **Se a internet cair:** usar o hotspot do celular; se ainda assim não funcionar, ir para a planilha e o vídeo.
4. **Se a impressora não estiver disponível:** mostrar a tela de relatório e dizer que a impressão é feita pelo navegador; não é necessário imprimir no dia.
5. **Regra de ouro:** não inventar números nem mostrar dados diferentes dos fictícios.

---

## 7. Vídeo de garantia

- **Duração:** 6 a 8 minutos.
- **Quando gravar:** até 07/12/2026, depois que o app estiver estável e o schema atualizado estiver rodando.
- **Conteúdo:** seguir a mesma ordem deste roteiro, com narração simples ou legendas.
- **Cuidados:** gravar em 1080p, testar o microfone, mostrar apenas dados fictícios e não exibir senhas.
- **Arquivo:** salvar como `video-garantia-inventario.mp4` no drive da equipe. **Não versionar o vídeo no Git**, porque é um arquivo grande.
- **Teste:** assistir ao vídeo no computador que será usado na apresentação, sem depender da internet.
- **Saldo após a gravação:** se o vídeo for gravado no mesmo banco da apresentação, a saída mostrada no vídeo altera o saldo. Por isso a fala usa “cerca de” para o valor total e não fixa o saldo da ficha; no dia, use os números que estiverem na tela.

---

## 8. Estrutura sugerida dos slides (se a disciplina pedir)

1. **Problema e escopo:** o que o laboratório precisa e o que o MVP entrega.
2. **Demonstração:** slide curto apenas para anunciar a demo ao vivo.
3. **Regras e limitações:** saldo calculado, perfis, 60 dias de calibração, aviso de que não é ferramenta clínica validada.
4. **Fechamento:** divisão do grupo, dados fictícios, planilha e vídeo como plano B.
