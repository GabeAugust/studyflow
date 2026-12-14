# StudyFlow

Landing page de lançamento do **StudyFlow**, um app fictício que organiza os estudos de estudantes de TI.

Este repositório é um **lab com o [OpenBot](https://openbot.run)**. Todo o código é escrito por uma equipe de 5 agentes de IA, que trocam tarefas entre si como um time de produto.

> Status: em construção. O código ainda não foi criado.

## O que o projeto vai ter

1. **Landing page** com nome, slogan, benefícios do app e um formulário de inscrição.
2. **API** que salva os e-mails da lista de espera, valida o formato e recusa e-mail repetido.
3. **Painel simples** que mostra o total de inscritos.

## Stack

| Parte | Tecnologia |
| --- | --- |
| Front-end | HTML, CSS e JavaScript puro |
| Back-end | Python 3 com FastAPI |
| Banco de dados | SQLite |

## A equipe de agentes

| Agente | Modelo | Função |
| --- | --- | --- |
| Marketing | Claude Opus | Define produto, público e textos. Entrega o briefing ao CTO. |
| CTO | Claude Opus | Divide o briefing em tarefas, delega e faz o merge dos PRs. |
| Dev Back | Claude Sonnet | Cria a API e o banco de dados. |
| Dev Front | Claude Sonnet | Cria a landing page e o painel. |
| QA | Claude Haiku | Revisa e testa cada PR. Devolve correções aos Devs. |

## Fluxo de trabalho

1. O Gabriel envia a ideia do produto ao **Marketing**.
2. O Marketing escreve o `briefing.md` e envia ao **CTO**.
3. O CTO escreve o `plano.md`, com o contrato da API, e delega as tarefas.
4. **Dev Back** e **Dev Front** trabalham ao mesmo tempo, cada um na sua branch, e abrem um PR.
5. O **QA** revisa e testa cada PR:
    - se precisar de correção, comenta no PR e devolve ao Dev;
    - se estiver certo, avisa o CTO.
6. O **CTO** faz o merge na `main`. O PR do back-end entra primeiro.
7. A entrega final volta pelo CTO e pelo Marketing até o Gabriel.

## Estrutura planejada

```
studyflow/
├── briefing.md      # briefing do Marketing
├── plano.md         # plano técnico e contrato da API (CTO)
├── backend/         # API em FastAPI + SQLite (Dev Back)
└── frontend/        # landing page e painel (Dev Front)
```

## Branches

| Branch | Dono |
| --- | --- |
| `main` | CTO (só recebe código por PR) |
| `feat/backend` | Dev Back |
| `feat/frontend` | Dev Front |

## Como rodar

Os comandos vão estar em `backend/README.md` quando o Dev Back terminar a API.

## Sobre o lab

O objetivo é testar, na prática, uma equipe de agentes de IA trabalhando junta: troca de tarefas, revisão por PR e uso de modelos diferentes para cada papel.

Os agentes do OpenBot rodam com acesso total ao computador. Por isso, o lab usa uma pasta separada e só tarefas confiáveis.
