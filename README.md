# Inventário do Laboratório de Ensino

Aplicativo web didático para gestão do estoque de um laboratório de ensino universitário. Permite autenticação com dois perfis (administrador e usuário comum), consulta à lista de itens, busca textual, filtro por tipo e destaque de itens com estoque baixo.

> **Aviso de uso:** projeto exclusivamente didático, com dados fictícios. Não é ferramenta clínica validada e não deve apoiar decisões sobre pacientes.

## Tecnologias

- Next.js 14 (React 18)
- TypeScript
- Tailwind CSS
- Supabase (estrutura preparada; a demonstração atual usa dados fictícios locais)

## Como executar localmente

Pré-requisitos: Node.js 18 ou superior e npm.

```bash
npm install
npm run dev
```

Abra `http://localhost:3000` no navegador.

Para simular a versão de produção:

```bash
npm run build
npm start
```

## Acessos de demonstração

A autenticação é local e usa credenciais fictícias. A tela de login também oferece botões de acesso rápido:

| Perfil | E-mail | Senha | O que visualiza |
|---|---|---|---|
| Administrador | `admin@laboratorio.edu.br` | `admin123` | Lista completa, incluindo valores unitários e valor total do estoque |
| Usuário comum | `tecnico@laboratorio.edu.br` | `tecnico123` | Lista sem qualquer informação financeira |

A sessão fica salva no navegador e o botão **Sair** encerra o acesso. Esta autenticação é apenas para a demonstração didática; a integração com o Supabase Auth ainda precisa ser configurada.

## Dados fictícios

A demonstração carrega 17 itens sintéticos (9 insumos, 4 vidrarias e 4 equipamentos), definidos em `src/lib/dados-ficticios.ts`. Cinco itens aparecem com estoque baixo, conforme a especificação do MVP em `docs/especificacao-mvp.md`. O alerta de estoque baixo vale para insumos e vidrarias; equipamentos têm controle próprio de disponibilidade e não entram nesse alerta.

## Variáveis de ambiente (Supabase)

Copie `.env.example` para `.env.local` e preencha as credenciais do projeto Supabase quando a integração com o banco for ativada. Nunca envie `.env.local` nem chaves reais ao GitHub.

## Verificações

- `npm run build` compila a aplicação e valida os tipos TypeScript.
- `npm run typecheck` valida somente os tipos, sem gerar build.
- O projeto ainda não possui suíte de testes automatizados; a conferência da demonstração é manual, no navegador.

## Documentação

- `AGENTS.md`: regras de trabalho dos agentes.
- `docs/especificacao-mvp.md`: especificação funcional do MVP.
- `docs/agents/`: configuração de Issues, triagem e documentação de domínio.
