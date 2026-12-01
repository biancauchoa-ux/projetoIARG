# Resumo Financeiro Simplificado do MVP

**Módulo Financeiro do Inventário de Laboratório de Ensino**  
**Visibilidade:** Exclusiva para o Administrador (`admin`)  
**Regras de Negócio (Issue #7 e #12):**
- $\text{Valor em Estoque por Item} = \text{Saldo Atual} \times \text{Valor Unitário}$
- $\text{Valor Total do Patrimônio em Estoque} = \sum (\text{Saldo Atual} \times \text{Valor Unitário})$
- $\text{Custo de Consumo do Período} = \sum (\text{Quantidade Consumida} \times \text{Valor Unitário})$
- $\text{Custo de Perdas/Descartes do Período} = \sum (\text{Quantidade Perdida/Descartada} \times \text{Valor Unitário})$
- *Perdas e descartes não são somadas ao consumo de aulas práticas*, sendo discriminadas em linha separada para controle gerencial.
- *Limitação declarada:* sem tabela histórica de flutuação de preços. Alterações no valor unitário afetam os relatórios gerenciais pelo valor vigente.

---

## 1. Balanço Atual do Estoque (Posição em 30/11/2026)

| Item | Categoria | Saldo Atual | Valor Unitário (R$) | Valor Total em Estoque (R$) | Situação de Estoque |
|---|---|---|---|---|---|
| **Álcool etílico 70%** | Insumo | 16 | 18,50 | R$ 296,00 | Normal |
| **Álcool etílico 96%** | Insumo | **1** | 21,00 | R$ 21,00 | **Estoque Baixo** |
| **Lugol** | Insumo | **2** | 42,00 | R$ 84,00 | **Estoque Baixo** |
| **Azul de metileno 1%** | Insumo | **2** | 27,90 | R$ 55,80 | **Estoque Baixo** |
| **Soro fisiológico 0,9% 500 mL** | Insumo | **6** | 9,80 | R$ 58,80 | **Estoque Baixo** |
| **Lâmina para microscopia** | Insumo | 4 | 12,00 | R$ 48,00 | Normal |
| **Lamínula 24x24** | Insumo | 3 | 24,00 | R$ 72,00 | Normal |
| **Hematoxilina** | Insumo | 2 | 88,00 | R$ 176,00 | Normal |
| **Luvas de procedimento M** | Insumo | **5** | 32,00 | R$ 160,00 | **Estoque Baixo** |
| **Béquer 250 mL** | Vidraria | 8 | 22,00 | R$ 176,00 | Normal |
| **Proveta 100 mL** | Vidraria | 3 | 35,00 | R$ 105,00 | Normal |
| **Erlenmeyer 500 mL** | Vidraria | 3 | 48,00 | R$ 144,00 | Normal |
| **Pipeta volumétrica 10 mL** | Vidraria | 6 | 29,00 | R$ 174,00 | Normal |
| **Microscópio binocular** | Equipamento | 1 | 1.850,00 | R$ 1.850,00 | Normal |
| **Balança analítica** | Equipamento | 1 | 3.200,00 | R$ 3.200,00 | Normal (Aviso 60 dias) |
| **Banho-maria** | Equipamento | 1 | 1.100,00 | R$ 1.100,00 | Normal (Calibração Vencida) |
| **pHmetro de bancada** | Equipamento | 1 | 780,00 | R$ 780,00 | Normal |
| **TOTAL GERAL** | — | **65 un** | — | **R$ 8.500,60** | **5 itens críticos** |

### Distribuição Financeira por Categoria de Item

- **Insumos Químicos e Descartáveis (9 itens):** R$ 971,60 (11,4%)
- **Vidrarias de Laboratório (4 itens):** R$ 599,00 (7,0%)
- **Equipamentos e Instrumentos (4 itens):** R$ 6.930,00 (81,5%)
- **Patrimônio Total Imobilizado/Disponível:** **R$ 8.500,60**

---

## 2. Demonstrativo de Custos do Período (Últimos 30 Dias)

Demonstrativo das saídas realizadas nas aulas práticas e incidentes laboratoriais registrados pelos operadores.

### A. Custo com Consumo em Aulas Práticas (`motivo: consumo`)

| Data | Item | Quantidade | Valor Unitário (R$) | Custo Consumo (R$) | Responsável |
|---|---|---|---|---|---|
| 2026-10-29 | Álcool etílico 70% | 2 | 18,50 | R$ 37,00 | usuario.demo1 |
| 2026-11-04 | Lâmina para microscopia | 2 | 12,00 | R$ 24,00 | usuario.demo2 |
| 2026-11-05 | Lugol | 3 | 42,00 | R$ 126,00 | usuario.demo1 |
| 2026-11-10 | Soro fisiológico 0,9% 500 mL | 10 | 9,80 | R$ 98,00 | usuario.demo2 |
| 2026-11-12 | Luvas de procedimento M | 2 | 32,00 | R$ 64,00 | usuario.demo1 |
| 2026-11-18 | Azul de metileno 1% | 1 | 27,90 | R$ 27,90 | usuario.demo1 |
| **SUBTOTAL CONSUMO** | — | **20 un** | — | **R$ 376,90** | — |

### B. Custo de Perdas, Avarias e Descartes (`motivo: perda/descarte`)

| Data | Item | Quantidade | Valor Unitário (R$) | Custo Perda (R$) | Responsável |
|---|---|---|---|---|---|
| 2026-11-14 | Álcool etílico 96% (frasco avariado) | 1 | 21,00 | R$ 21,00 | usuario.demo2 |
| 2026-11-24 | Béquer 250 mL (quebra em bancada) | 1 | 22,00 | R$ 22,00 | usuario.demo2 |
| **SUBTOTAL PERDAS** | — | **2 un** | — | **R$ 43,00** | — |

---

## 3. Síntese Executiva para o Relatório do Administrador

```
+-------------------------------------------------------------+
|               RESUMO GERENCIAL DO LABORATÓRIO               |
+-------------------------------------------------------------+
| Valor Total do Estoque Atual:                    R$ 8.500,60|
| Custo de Insumos Consumidos no Período:            R$ 376,90|
| Custo de Perdas e Avarias Segregadas:               R$ 43,00|
| Custo Operacional Total do Período:                R$ 419,90|
|                                                             |
| Índice de Perdas sobre a Movimentação:                 10,2%|
| Alerta Financeiro: R$ 379,60 em itens com estoque crítico   |
+-------------------------------------------------------------+
```

Este demonstrativo atende aos requisitos de visibilidade da **Issue #7**, permitindo ao administrador planejar a reposição de insumos com previsibilidade de desembolso antes das próximas turmas.
