# Issue tracker: GitHub

Issues e especificações deste repositório vivem como GitHub Issues em `biancauchoa-ux/projetoIARG`. Use o CLI `gh` para todas as operações.

## Convenções

- **Criar uma issue**: `gh issue create --title "..." --body "..."`. Use heredoc para corpos multilinha.
- **Ler uma issue**: `gh issue view <número> --json number,title,body,labels,comments`.
- **Listar issues**: `gh issue list --state open --json number,title,body,labels,comments --jq '[.[] | {number, title, body, labels: [.labels[].name], comments: [.comments[].body]}]'` com os filtros apropriados de `--label` e `--state`.
- **Transformar uma issue em sub-issue de outra**: `gh issue create --parent <pai> ...`, ou depois `gh issue edit <pai> --add-sub-issue <filha>` (`gh` 2.94+). Em versões mais antigas: `gh api --method POST repos/<owner>/<repo>/issues/<pai>/sub_issues -F sub_issue_id=<id-do-banco-da-filha>` (id do banco de dados, como em **Bloqueio** abaixo). Sem sub-issues, coloque `Part of #<pai>` no topo do corpo da filha.
- **Bloqueio**: use as dependências nativas de issues do GitHub, a representação canônica e visível na interface. Adicione uma aresta com `gh issue create --blocked-by <n>,<n> ...` ou `gh issue edit <filha> --add-blocked-by <bloqueadora>` (`gh` 2.94+). Em versões mais antigas: `gh api --method POST repos/<owner>/<repo>/issues/<filha>/dependencies/blocked_by -F issue_id=<id-do-banco-da-bloqueadora>`, em que o id é o **id numérico do banco** (`gh api repos/<owner>/<repo>/issues/<n> --jq .id`), não o `#número` nem o `node_id`. Onde dependências não estiverem disponíveis, use uma linha `Blocked by: #<n>, #<n>` no topo do corpo da filha. Um ticket está desbloqueado quando todos os bloqueadores estão fechados.
- **Contar bloqueadores abertos**: `gh api repos/<owner>/<repo>/issues/<n> --jq .issue_dependencies_summary.blocked_by` (somente bloqueadores abertos; 0 significa iniciável). `gh issue view <n> --json blockedBy` também lista bloqueadores fechados, então filtre: `--jq '[.blockedBy.nodes[] | select(.state == "OPEN")] | length'`.
- **Comentar em uma issue**: `gh issue comment <número> --body "..."`.
- **Aplicar / remover rótulos**: `gh issue edit <número> --add-label "..."` / `--remove-label "..."`.
- **Fechar**: publique a explicação com `gh issue comment <número> --body "..."` e depois `gh issue close <número>`. Em uma issue já fechada, `gh issue close --comment` descarta o comentário e ainda retorna sucesso.

O repositório é inferido de `git remote -v`; o `gh` faz isso automaticamente quando executado dentro do clone.

Registre issues apenas no repositório do próprio usuário. Nunca registre em `mattpocock/skills` (o repositório de origem das skills), a menos que o usuário seja dono dele. Em um fork, o `gh` pode apontar para o repositório pai (upstream); antes da primeira criação de issue da sessão, confira o destino com `gh repo view --json nameWithOwner` e confirme com o usuário se não for o repositório dele.

## Pull requests as a triage surface

**PRs as a request surface: no.** _(Defina como `yes` se este repositório tratar PRs externos como pedidos de funcionalidade; a skill `/triage` lê esta flag.)_

Quando definido como `yes`, PRs passam pelos mesmos rótulos e estados que as issues, usando os equivalentes `gh pr`:

- **Ler um PR**: `gh pr view <número>`, depois `gh pr view <número> --comments` (fora de um TTY, `--comments` imprime apenas os comentários, não o corpo) e `gh pr diff <número>` para o diff.
- **Listar PRs externos para triagem**: `gh api --paginate 'repos/{owner}/{repo}/pulls?state=open' --jq '.[] | select(.author_association | IN("OWNER","MEMBER","COLLABORATOR") | not) | {number, title, author: .user.login, author_association, labels: [.labels[].name]}'`.
- **Comentar / rotular / fechar**: `gh pr comment`, `gh pr edit --add-label`/`--remove-label`, `gh pr close`.

O GitHub compartilha um único espaço de numeração entre issues e PRs, então um `#42` isolado pode ser qualquer um dos dois: resolva com `gh pr view 42` e, se não existir, use `gh issue view 42`.

## Quando uma skill disser "publicar no issue tracker"

Crie uma issue no GitHub.

## Quando uma skill disser "buscar o ticket relevante"

Leia como descrito em **Ler uma issue** acima.

## Operações de Wayfinding

Usadas pela skill `/wayfinder`. O **mapa** é uma única issue com **issues filhas** como tickets.

- **Mapa**: uma única issue rotulada `wayfinder:map`, contendo o corpo com Notes / Decisions-so-far / Fog. `gh issue create --label wayfinder:map`.
- **Ticket filho**: uma issue ligada ao mapa como sub-issue do GitHub (ver **Transformar uma issue em sub-issue de outra**). Onde sub-issues não estiverem habilitadas, adicione a filha a uma lista de tarefas no corpo do mapa e coloque `Part of #<mapa>` no topo do corpo da filha. Rótulos: `wayfinder:<tipo>` (`research`/`prototype`/`grilling`/`task`). Uma vez reivindicado, o ticket é atribuído a quem conduz o trabalho.
- **Bloqueio**: ver **Bloqueio** em Convenções.
- **Consulta da fronteira**: liste as filhas abertas do mapa (`gh issue list --state open`, limitando às sub-issues / lista de tarefas do mapa), descarte as que têm bloqueador aberto (ver **Contar bloqueadores abertos**, ou uma issue aberta na linha `Blocked by`) ou responsável; a primeira na ordem do mapa vence.
- **Reivindicar**: `gh issue edit <n> --add-assignee @me`, a primeira escrita da sessão.
- **Resolver**: `gh issue comment <n> --body "<resposta>"`, depois `gh issue close <n>` e então acrescente um ponteiro de contexto (resumo + link) ao Decisions-so-far do mapa.
