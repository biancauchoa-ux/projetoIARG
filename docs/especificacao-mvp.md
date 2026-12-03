# Especificação do MVP: Sistema de Gestão de Inventário de Laboratório de Ensino

**Documento de Especificação de Requisitos e Arquitetura**  
**Entrega:** 08/12/2026  
**Equipe:** Melyssa (Documentação & Apresentação), Bianca (Relatórios & Financeiro), Amea (Itens & Estoque), Ana (Entradas & Saídas), Rafaella (Calibração & Testes)

---

## 1. Visão Geral e Problema

Os laboratórios de ensino de cursos da área da saúde lidam cotidianamente com dezenas de insumos químicos, reagentes, materiais de consumo, vidrarias e equipamentos. O controle rotineiro frequentemente sofre com:
- Falta de visibilidade de materiais com estoque crítico ou esgotado às vésperas de aulas práticas.
- Perda de insumos por vencimento de validade.
- Falta de controle de datas de calibração periódica e manutenção de equipamentos sensíveis.
- Dificuldade em estimar custos e perdas ocorridas em aulas práticas.

Este projeto propõe um **aplicativo web simples, intuitivo e com controle de acesso (login)** voltado para a gestão operacional desse estoque, permitindo aos professores, técnicos e monitores registrar movimentações com integridade e rapidez.

> **Declaração de Limitação e Segurança:**  
> Este sistema foi desenvolvido exclusivamente para fins didáticos e operacionais de almoxarifado de ensino universitário. **Não se trata de dispositivo médico ou ferramenta clínica validada**, e não deve ser utilizado para apoio a decisões diagnósticas, terapêuticas ou condutas com pacientes. Todos os dados utilizados no projeto e na demonstração são estritamente fictícios e anonimizados.

---

## 2. Público-Alvo e Cenário de Uso

- **Público:** Técnicos de laboratório, professores responsáveis por disciplinas laboratoriais e monitores acadêmicos.
- **Cenário:** O sistema é acessado via computador/navegador na bancada do laboratório ou na sala de preparo para consultas rápidas de saldo, registro imediato de retirada de material para aula prática e conferência de equipamentos aptos para uso.

---

## 3. Perfis de Usuário e Controle de Acesso

O sistema adota autenticação por e-mail e senha com dois níveis de permissão:

1. **Administrador (`admin`):**
   - Criação e gestão das contas de usuários (redefinição de senha).
   - Cadastro, edição e desativação de itens do catálogo.
   - Registro de entradas (compras) e cancelamento excepcional de movimentações com justificativa.
   - **Acesso exclusivo aos dados financeiros:** visualização de valor unitário, valor total do estoque e custo financeiro de consumo/perdas.

2. **Usuário Comum (`operador` / técnico / monitor):**
   - Visualização da lista de itens, saldos e situação de calibração.
   - Registro de saídas rotineiras (por consumo em aula ou perda/descarte).
   - Visualização de alertas de estoque baixo e relatórios operacionais.
   - **Restrição:** não visualiza valores monetários em nenhuma tela ou relatório.

*Nota de Simplificação do MVP:* A recuperação automática de senha via e-mail e a auto-inscrição pública ficam fora do escopo; o administrador cria e redefine acessos diretamente.

---

## 4. Escopo do MVP e Funcionalidades

O escopo fechado contempla três pilares essenciais integrados a um módulo financeiro simplificado:

1. **Catálogo de Itens e Gestão de Saldos:**
   - Tipos de itens: **Insumo**, **Vidraria** e **Equipamento**.
   - Campos essenciais: Nome, Tipo, Marca/Fabricante, Unidade de Medida, Localização Física (armário/prateleira/bancada) e Quantidade Mínima de Segurança.
   - Itens do tipo *Equipamento* possuem identificador patrimonial (`código`).
   - Inativação lógica: nenhum item é excluído fisicamente para preservar o histórico.

2. **Entradas, Saídas e Controle de Validade:**
   - Registro de entradas com motivo (`compra`, `abertura`).
   - Registro de saídas classificadas obrigatoriamente como:
     - `consumo`: utilizado em aula prática ou ensaio.
     - `perda/descarte`: quebra, contaminação ou descarte.
   - **Regra de ouro:** o saldo é calculado dinamicamente (**Saldo = Σ Entradas − Σ Saídas**). É estritamente bloqueada qualquer saída com quantidade superior ao saldo disponível.
   - Alerta visual para itens com saldo menor ou igual ao estoque mínimo. Esse alerta vale para insumos e vidrarias; nos equipamentos, o estoque mínimo representa a disponibilidade necessária em uso, não um ponto de reposição, e saldo zero continua indicado como esgotado.

3. **Manutenção e Calibração de Equipamentos:**
   - Vinculado exclusivamente aos itens do tipo *Equipamento*.
   - Registro de data da última calibração e periodicidade (em meses).
   - Cálculo automático da próxima calibração.
   - **Alerta antecipado:** equipamentos entram em estado de aviso com **60 dias de antecedência** do vencimento da calibração. Alerta crítico para calibrações já vencidas.

4. **Relatórios Operacionais:**
   - Relatório de Estoque Atual e Itens em Nível Baixo.
   - Relatório de Consumo do Período (apenas movimentações de consumo).
   - Relatório de Perdas/Descartes em linha destacada e separada.
   - Relatório de Situação de Calibrações.
   - Exportação amigável para impressão nativa do navegador (`Ctrl + P`).

5. **Financeiro Simplificado:**
   - Cadastro de valor unitário médio por item.
   - Valor Total em Estoque = Saldo Atual × Valor Unitário.
   - Custo de Consumo do Período = Σ (Quantidade Consumida × Valor Unitário).
   - *Limitação assumida no MVP:* sem histórico retroativo de tabelas de preços; se o valor unitário do item for alterado, o cálculo assume o valor vigente.

---

## 5. Telas do Sistema (Protótipo Validado)

O sistema conta com 6 telas fundamentais validadas no rascunho de interface:

1. **Tela 1 — Autenticação (Login):** acesso com e-mail e senha.
2. **Tela 2 — Painel Principal (Dashboard de Pendências):** indicadores rápidos de total de itens, alertas de estoque baixo, equipamentos com calibração vencida ou a vencer em 60 dias e atalhos rápidos de movimentação.
3. **Tela 3 — Listagem de Itens do Estoque:** tabela com busca textual, filtro por tipo (insumo/vidraria/equipamento) e destaque em vermelho/amarelo para estoque em nível crítico.
4. **Tela 4 — Ficha Detalhada do Item:** visualização completa dos dados, localização, saldo atual, prazo de validade (para reagentes), dados patrimoniais e de calibração (para equipamentos), histórico de movimentações e valor unitário (restrito a administradores).
5. **Tela 5 — Registro de Movimentação (Entrada/Saída):** formulário seletivo com validação em tempo real que impede saídas maiores que o saldo em estoque.
6. **Tela 6 — Relatórios e Impressão:** filtros de intervalo de datas, soma de consumo, segregação de perdas e cálculo de custos (exibido apenas ao administrador), com layout otimizado para impressão.

---

## 6. Modelo de Dados

O banco de dados relacional (PostgreSQL via Supabase) segue o schema implementado em `supabase/schema.sql`. As tabelas e visões principais são:

| Tabela / visão | Campos principais | Regra |
|---|---|---|
| `perfis` | `id`, `nome`, `papel` (`admin` ou `comum`), `criado_em` | 1:1 com `auth.users`; o papel define as permissões |
| `itens` | `id`, `nome`, `tipo` (`insumo`, `vidraria`, `equipamento`), `marca`, `unidade`, `estoque_minimo`, `validade`, `localizacao`, `codigo`, `observacao`, `ativo` | Catálogo; `codigo` guarda o patrimônio dos equipamentos; exclusão apenas lógica |
| `itens_valores` | `item_id`, `valor_unitario`, `atualizado_em` | 1:1 com `itens`; protegida por RLS, visível apenas ao administrador |
| `movimentacoes` | `id`, `item_id`, `tipo` (`entrada` ou `saida`), `motivo`, `quantidade`, `data`, `registrado_por`, `cancelado`, `motivo_cancelamento`, `criado_em` | O saldo é a soma das entradas menos as saídas não canceladas |
| `manutencoes` | `id`, `item_id`, `tipo` (`calibracao`, `manutencao_preventiva`, `manutencao_corretiva`), `data_realizada`, `periodicidade_meses`, `observacao`, `criado_em` | Só equipamentos; a próxima calibração não é gravada, é calculada |
| `itens_com_saldo` (visão) | Campos do item + `saldo` | Saldo calculado no banco, sem coluna de saldo na tabela `itens` |
| `equipamentos_calibracao` (visão) | `ultima_calibracao`, `periodicidade_meses`, `proxima_calibracao` | Retorna a última calibração de cada equipamento e a data seguinte |

> **Nota:** o valor unitário fica em `itens_valores`, separado do item, justamente para que a RLS esconda os valores de quem não é administrador. O campo `proxima_calibracao` também não é armazenado: é derivado de `data_realizada + periodicidade_meses`.

---

## 7. Dados Fictícios de Demonstração e Validação

Para a apresentação prática e validação em conformidade com as diretrizes éticas e de privacidade do curso, foram estruturados os seguintes registros sintéticos:

- **17 Itens Cadastrados:**
  - *9 Insumos:* Álcool 70%, Álcool 96%, Lugol, Azul de metileno, Soro fisiológico, Lâminas, Lamínulas, Hematoxilina, Luvas M.
  - *4 Vidrarias:* Béquer 250 mL, Proveta 100 mL, Erlenmeyer 500 mL, Pipeta volumétrica 10 mL.
  - *4 Equipamentos:* Microscópio binocular (PAT-0231), Balança analítica (PAT-0187), Banho-maria (PAT-0094), pHmetro de bancada (PAT-0122).
- **Cenários Críticos Preparados para Demonstração:**
  1. *Estoque Baixo Ativo (5 itens):* Álcool 96% (saldo 1 / mín 4), Lugol (saldo 2 / mín 2), Azul de metileno (saldo 2 / mín 2), Soro fisiológico (saldo 6 / mín 10), Luvas M (saldo 5 / mín 5).
  2. *Calibração Vencida:* Banho-maria (vencida em 15/11/2025).
  3. *Calibração em Aviso de 60 dias:* Balança analítica (vence em 20/12/2026).
  4. *Insumo com Validade Vencida:* Soro fisiológico (validade 28/11/2026, já vencida na data da entrega; o MVP exibe a validade, mas não emite alerta automático de vencimento).
  5. *Movimentações de Teste:* 29 movimentações (17 de abertura e 12 de demonstração), com saídas de aula e perdas por quebra/descarte para conferência do cálculo de consumo.
  6. *Planilha de Contingência:* os mesmos dados estão em `docs/dados/planilha-demonstracao.xlsx`, com as abas `itens`, `movimentacoes` e `manutencoes`, além da aba `resumo`.
  7. *Valores de Referência:* estoque total de **R$ 8.500,60**; consumo de **R$ 376,90** e perdas de **R$ 43,00** entre 01/10/2026 e 30/11/2026.
  8. *Aba de Resumo:* a planilha traz a data de entrega, as contagens (17 itens, 5 em estoque baixo, 29 movimentações e 4 manutenções) e os três totais acima.

---

## 8. Arquitetura Tecnológica e Hospedagem

- **Frontend & Backend (Fullstack):** Next.js (React) com CSS próprio em `app/globals.css` para interface responsiva e limpa.
- **Banco de Dados & Autenticação:** Supabase (PostgreSQL gerenciado com Auth nativo e Row Level Security).
- **Hospedagem:** Vercel (Hobby/Free) conectado ao repositório GitHub.
- **Plano de Contingência (Plano B):** Planilha estruturada em Excel em [`docs/dados/planilha-demonstracao.xlsx`](dados/planilha-demonstracao.xlsx) (abas `itens`, `movimentacoes`, `manutencoes` e `resumo`) e gravação de vídeo prévio de demonstração para garantir a apresentação em caso de instabilidade de conexão.

---

## 9. Divisão de Atividades da Equipe

Conforme pactuado na Issue #13 de coordenação:

| Frente de Trabalho | Responsável Principal | Apoio | Escopo de Entrega |
|---|---|---|---|
| **1. Itens e Estoque** | Amea | Rafaella | Banco, CRUD de itens, lista, busca e alerta de estoque baixo |
| **2. Entradas e Saídas** | Ana | Bianca | Lógica de movimentações, cálculo dinâmico de saldo e bloqueio de saldo negativo |
| **3. Calibração e Manutenção** | Rafaella | Amea | Cadastro de intervenções, cálculo de prazos e alerta de 60 dias / vencidos |
| **4. Relatórios e Consumo** | Bianca | Ana | Agrupamento de consumo do período, segregação de perdas e impressão |
| **5. Documentação & Apresentação** | Melyssa | Bianca, Rafaella, Amea | Especificação técnica (PDF/Markdown), financeiro simplificado, roteiro e apoio aos testes |

---

## 10. Limitações Declaradas do Sistema

Para cumprimento estrito do cronograma até **08/12/2026**, ficam explicitamente fora do MVP:
1. Emissão de pedidos de compra, cotação e integração com notas fiscais eletrônicas.
2. Integração com sistemas acadêmicos ou patrimoniais da Universidade.
3. Leitura automática por código de barras ou etiquetas RFID/QR code.
4. Notificações externas automáticas por e-mail, SMS ou mensageiros.
5. Histórico e auditoria de alterações cadastrais campo a campo.
6. Histórico de flutuação de preços para recálculo retroativo de compras antigas.
