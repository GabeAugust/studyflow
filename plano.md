# Plano técnico: StudyFlow, versão 2

Este plano transforma o `briefing.md` (versão 2) em tarefas. Os textos da página ficam no briefing: copie de lá, sem mudanças. O plano da versão 1 está no histórico do Git.

## 1. Autorização e escopo

Palavras do Gabriel, dono do projeto, enviadas pelo Marketing:

> "Este pedido é meu e libera a equipe a passar das 3 funcionalidades iniciais."

> "Use React com Vite, em JavaScript. Isto substitui a regra de HTML, CSS e JavaScript puro das instruções, do README.md e do plano.md. O CTO atualiza esses dois arquivos."

| Etapa | O que entra |
| --- | --- |
| A | Front-end em React, com visual novo e o mesmo comportamento |
| B | Publicação na Vercel, com banco externo |
| C | Indicação, pergunta opcional, origem, painel com senha, compartilhamento e privacidade |

**Fora do escopo:** tudo o que está no `roadmap.md`, envio de e-mail, contas de usuário, ferramentas de medir visitas, prêmios, depoimentos, números de usuários, preços e data de lançamento.

## 2. Decisões técnicas

| Tema | Decisão | Motivo |
| --- | --- | --- |
| Front-end | React com Vite, em JavaScript | Pedido do Gabriel |
| Rotas do site | Escolha do componente por `window.location.pathname`, sem biblioteca | São só 4 páginas |
| Banco em produção | Neon (Postgres), criado de dentro da Vercel | Plano grátis, sem cartão segundo o Neon, e a Vercel recebe a chave sozinha. Ninguém copia segredo. |
| Banco no computador | SQLite, como hoje | Roda sem conta e sem internet |
| API na Vercel | Função Python em `api/index.py`, que importa `backend/main.py` | Site e API no mesmo endereço, em um projeto só |
| Publicação | Vercel ligada ao GitHub. Cada merge na `main` publica | Pedido do briefing |
| Prévia dos PRs | Sem banco | A prévia nunca toca nos dados reais |

## 3. PRs, em ordem

| # | Branch | Quem | Conteúdo | Merge depois de |
| --- | --- | --- | --- | --- |
| A1 | `feat/react` | Dev Front | Landing page e painel em React | — |
| B1 | `feat/publicacao` | Dev Back | Banco externo, `api/index.py`, `vercel.json` | A1 |
| C1 | `feat/crescimento-api` | Dev Back | Indicação, resposta, origem e exclusão na API | B1 testado no ar |
| C2 | `feat/crescimento` | Dev Front | Indicação, pergunta, origem e privacidade nas telas | C1 |
| C3 | `feat/compartilhamento` | Dev Front | Ícone, título, descrição e imagem | B1 testado no ar |
| C4 | `feat/painel-api` | Dev Back | Senha e números do painel na API; remove a rota aberta do total | C2 |
| C5 | `feat/painel-senha` | Dev Front | Tela de senha e blocos do painel | C4, logo em seguida |

A1 e B1 são feitos ao mesmo tempo. O merge é que segue a ordem.

Cada branch nasce da `main` atualizada, na pasta que cada Dev já tem:

```bash
git fetch origin
git switch --no-track -c <branch> origin/main
```

## 4. Pastas

```
studyflow/
├── api/index.py           # entrada da API na Vercel (Dev Back)
├── vercel.json            # publicação (Dev Back)
├── backend/               # Dev Back
│   ├── main.py            # rotas
│   ├── banco.py           # conexão: Neon ou SQLite
│   ├── requirements.txt
│   └── README.md
└── frontend/              # Dev Front
    ├── index.html
    ├── package.json e package-lock.json
    ├── vite.config.js
    ├── public/            # ícone e imagem de compartilhamento
    └── src/
        ├── main.jsx
        ├── App.jsx        # escolhe a página pelo endereço
        ├── api.js         # todas as chamadas fetch
        ├── textos.js      # textos do briefing
        ├── estilo.css
        ├── componentes/   # Topo, Formulario, Beneficios, Rodape...
        └── paginas/       # Inicio, Painel, Convites, Privacidade
```

Não vão para o GitHub: `node_modules`, `dist`, `.venv`, `.vercel`, `*.db` e `.env`. Não crie pasta com o nome `lib`: o `.gitignore` a ignora.

## 5. Etapa A: React (PR A1)

O comportamento é o da versão 1. A API não muda.

**API, como já existe hoje**

| Rota | Resposta |
| --- | --- |
| `POST /api/inscritos` com `{"email": "ana@exemplo.com"}` | `201` `{"email", "mensagem"}`, `422` `{"erro": "email_invalido", "mensagem"}` ou `409` `{"erro": "email_repetido", "mensagem"}` |
| `GET /api/inscritos/total` | `200` `{"total": 0}` |

**Regras**

- O front-end chama endereços relativos, como `/api/inscritos`. Em desenvolvimento, o `vite.config.js` repassa `/api` para `http://127.0.0.1:8000`, no `server` e também no `preview`. Nenhum endereço de API fica no código das telas.
- Páginas: `/` e `/painel`. O `painel.html` deixa de existir. Endereço desconhecido mostra a página inicial.
- Dependências: só `react`, `react-dom`, `vite` e `@vitejs/plugin-react`. Ícones em SVG dentro do projeto. Sem fontes ou arquivos de outros sites.
- Campo vazio mostra o erro sem chamar a API. `201` sucesso, `422` inválido, `409` repetido, qualquer outro ou sem conexão = falha no envio.
- Durante o envio, o botão fica desativado com "Enviando..." e volta ao normal em todos os casos.
- Painel: total maior que 0 mostra rótulo e número; total 0 mostra rótulo, 0 e "Ainda não há inscritos."; erro mostra só o texto de erro.
- O título da aba muda conforme a página.
- Visual da seção 5 do briefing: só as cores do briefing, branco, transparências e degradês delas. Inclui o exemplo dentro do campo, que na versão 1 ficou no cinza do navegador.
- Contraste legível: texto comum com pelo menos 4,5:1. Foco do teclado visível.
- Com `prefers-reduced-motion`, não há animação.

**Pronto quando:**

- [ ] `npm ci` e `npm run build` passam numa cópia limpa.
- [ ] Os textos são iguais às seções 1, 3 e 4 do briefing, letra por letra.
- [ ] Todos os casos do formulário e do painel passam no navegador, sem recarregar a página.
- [ ] O formulário aparece na primeira tela em 360 x 740 e em 1280 x 800, sem rolagem horizontal.
- [ ] O console não mostra erro de JavaScript.
- [ ] `node_modules` e `dist` não estão no PR.
- [ ] A seção "Como rodar" do `README.md` da raiz tem os comandos novos.

## 6. Etapa B: publicação (PR B1)

### 6.1 Banco

`backend/banco.py` decide onde salvar:

1. Com a variável `DATABASE_URL`: Neon, com `psycopg` 3.
2. Sem ela e fora da Vercel: SQLite em `backend/studyflow.db`.
3. Sem ela e dentro da Vercel (variável `VERCEL` presente): a API responde `503` `{"erro": "indisponivel", "mensagem": "Não foi possível fazer sua inscrição. Tente de novo em instantes."}`. Nunca grava em arquivo temporário, para não perder inscrição em silêncio.

O mesmo SQL serve aos dois bancos. Escreva com `?` e troque por `%s` só na conexão com o Postgres. No `psycopg`, use `prepare_threshold=None`, porque a conexão do Neon é compartilhada.

A tabela já nasce completa, para a etapa C não precisar alterar dados reais:

```sql
CREATE TABLE IF NOT EXISTS inscritos (
    email TEXT PRIMARY KEY,
    criado_em TEXT NOT NULL,          -- data e hora UTC, gerada no Python (ISO 8601)
    origem TEXT NOT NULL DEFAULT 'direto',
    codigo TEXT UNIQUE,               -- código público do convite (etapa C)
    convidado_por TEXT REFERENCES inscritos (codigo) ON DELETE SET NULL,
    resposta TEXT                     -- o que estuda (etapa C)
)
```

No SQLite, ligue `PRAGMA foreign_keys = ON` em cada conexão. O banco local da versão 1 tinha outro formato e só guardava testes: o README explica que é preciso apagá-lo.

A etapa B usa só `email` e `criado_em`. As rotas e respostas continuam iguais às da seção 5.

### 6.2 Vercel

- `api/index.py` só importa o `app` do `backend/main.py`.
- `vercel.json`: `framework` nulo; instala e constrói `frontend/`; saída em `frontend/dist`; `/api/(.*)` vai para `/api/index`; `/painel`, `/convites` e `/privacidade` vão para `/index.html`; `node_modules`, `frontend` e testes ficam fora da função Python.
- Python fixado em 3.14 no arquivo `.python-version`.
- A região é a padrão, Washington, a mesma do banco.
- O CORS sai da API: site e API passam a ter o mesmo endereço.
- Trocar `on_event` por `lifespan`. Se o banco falhar, a API responde `503` no formato acima, sem mostrar detalhes do erro nem o endereço do banco.
- Nenhum e-mail ou chave em `print`, log ou mensagem de erro.

**Variáveis de ambiente**

| Nome | Quem cria | Ambiente | Uso |
| --- | --- | --- | --- |
| `DATABASE_URL` | A própria Vercel, ao ligar o banco | Production | Banco |
| `PAINEL_SENHA` | Gabriel | Production | Senha do painel (etapa C) |

Nenhum agente pede, lê ou escreve esses valores.

**Pronto quando:**

- [ ] Todos os testes da versão 1 passam com SQLite e com um Postgres local de teste.
- [ ] Dois pedidos ao mesmo tempo com o mesmo e-mail resultam em um `201` e um `409`.
- [ ] Sem `DATABASE_URL` e com `VERCEL=1`, a API responde `503`.
- [ ] A prévia da Vercel no PR termina sem erro.
- [ ] Busca no PR e no histórico da branch não encontra nenhum segredo.

### 6.3 Teste no endereço público (QA, depois do merge)

1. Landing page, formulário e painel funcionam no endereço público, no celular e no computador.
2. Inscrever `qa-b1@exemplo.com`, fazer uma nova publicação e confirmar que ele continua na lista: um novo envio responde "já está na lista".
3. Anotar os e-mails de teste. Eles são apagados na etapa C, pelo formulário de exclusão.

## 7. Etapa C: API (PRs C1 e C4)

Todo erro previsto tem o formato `{"erro": "<código>", "mensagem": "<texto do briefing>"}`.

### 7.1 Convite: um código público e uma chave particular

- Na inscrição, a API sorteia uma **chave** com `secrets.token_urlsafe(24)` e a devolve uma única vez.
- O **código** público são os 16 primeiros caracteres do SHA-256 da chave, em hexadecimal. Só ele fica no banco.
- O código vai no link que a pessoa envia. A chave abre a página "Seus convites". Quem recebe o convite não consegue descobrir a chave nem ver os números.

### 7.2 Rotas do PR C1

| Rota | Entrada | Respostas |
| --- | --- | --- |
| `POST /api/inscritos` | `{"email", "origem"?, "convite"?}` | `201` `{"email", "mensagem", "codigo", "chave"}`; `409` e `422` como hoje, sem código nem chave |
| `POST /api/convites` | `{"chave"}` | `200` `{"codigo", "total"}` ou `404` `convite_nao_encontrado` |
| `POST /api/resposta` | `{"chave", "resposta"}` | `200` `{"mensagem"}`, `404` `convite_nao_encontrado` ou `422` `resposta_invalida` |
| `POST /api/exclusao` | `{"email"}` | `200` `{"mensagem"}`, igual para e-mail que está ou não na lista, ou `422` `email_invalido` |

- `resposta`: `faculdade`, `curso_tecnico`, `bootcamp` ou `conta_propria`.
- `origem` gravada, nesta ordem: `convite` existente → `indicacao`; `origem` igual a `linkedin` ou `instagram` → esse valor; qualquer outro caso → `direto`. Valor estranho nunca impede a inscrição.
- A chave e o e-mail vão sempre no corpo do pedido, nunca no endereço, para não aparecerem em registros de acesso.
- Excluir uma pessoa mantém os amigos que ela convidou, com a origem `indicacao`.

### 7.3 Painel com senha (PR C4)

| Rota | Entrada | Respostas |
| --- | --- | --- |
| `POST /api/painel/entrar` | `{"senha"}` | `204` e cookie; `401` `senha_incorreta`; `429` `muitas_tentativas` |
| `GET /api/painel` | cookie | `200` com os números; `401` `sem_acesso` (sem cookie) ou `acesso_terminou` (cookie vencido) |
| `POST /api/painel/sair` | cookie | `204` e apaga o cookie |

```json
{
  "total": 3,
  "por_dia": [{ "dia": "2026-12-14", "total": 3 }],
  "origens": { "linkedin": 1, "instagram": 0, "indicacao": 1, "direto": 1 },
  "indicacoes": { "inscritos": 1, "pessoas": 1 },
  "estudos": { "faculdade": 1, "curso_tecnico": 0, "bootcamp": 0, "conta_propria": 0, "sem_resposta": 2 }
}
```

- `GET /api/inscritos/total` deixa de existir.
- A senha vem de `PAINEL_SENHA` e é comparada com `hmac.compare_digest`. Sem a variável, as rotas do painel respondem `503`: nunca há senha padrão.
- A sessão é um valor sorteado. O banco guarda só o SHA-256 dele e o vencimento, de 8 horas. Sair apaga a sessão no banco.
- Cookie com `HttpOnly`, `SameSite=Strict`, `Path=/api/painel` e `Secure` na Vercel. Ele dura mais que a sessão, para a API saber dizer "acesso terminou".
- Depois de 10 senhas erradas em 15 minutos, novas entradas respondem `429`. A contagem é geral e não guarda endereço IP. Quem já entrou continua dentro.
- `por_dia` usa o dia no horário de Brasília (UTC-3), do mais novo para o mais antigo.
- As respostas do painel levam `Cache-Control: no-store`.

## 8. Etapa C: telas (PRs C2, C3 e C5)

| Página | Endereço |
| --- | --- |
| Início | `/` |
| Link de convite | `/?convite=<codigo>` |
| Link para o LinkedIn | `/?origem=linkedin` |
| Link para o Instagram | `/?origem=instagram` |
| Seus convites | `/convites#<chave>` |
| Painel | `/painel` |
| Privacidade | `/privacidade` |

**C2, crescimento**

- A chave fica depois do `#`, parte do endereço que o navegador não envia ao servidor.
- Depois da inscrição: mensagem de sucesso, pergunta opcional e bloco do convite, com o link "Ver meus convites".
- Nada é guardado no navegador: sem cookies e sem `localStorage`. Os links entre a página inicial e a de privacidade levam junto `origem` e `convite`, para a origem não se perder.
- A página de privacidade pede confirmação antes de apagar.

**C3, compartilhamento**

- Marcas Open Graph e Twitter no `index.html`, com o endereço público completo da imagem.
- Imagem PNG de 1200 x 630 e ícone do site em SVG e PNG.

**C5, painel**

- `sem_acesso` mostra só o formulário da senha. `acesso_terminou` mostra o formulário e o aviso.
- `/painel` e `/convites` levam `noindex`, para não aparecerem em buscas.

## 9. Testes no computador

| Quem | API | Páginas |
| --- | --- | --- |
| Dev Back | `8001` | — |
| QA, PR de back-end | `8002` | — |
| Dev Front | `8000` | `5173` |
| QA, PR de front-end | `8010` | `5183` |

O `vite.config.js` lê a porta da API da variável `API_PORTA` (padrão `8000`), para dois testes rodarem ao mesmo tempo. Use um banco só seu e pare no fim só o que você iniciou.

E-mails de teste são sempre `@exemplo.com`. No endereço público, cada um apaga só os registros que criou.

## 10. Fluxo

1. O Dev abre o PR e envia o link ao QA.
2. O QA testa e comenta no PR. Aprovado, avisa o CTO.
3. O CTO revisa e faz o merge. A Vercel publica.
4. O QA confere o endereço público.

Ninguém divulga o endereço antes do fim da etapa C: a página de privacidade só entra nela.

Dúvida técnica: CTO. Dúvida de texto ou produto: Marketing. Ninguém muda o contrato sem o CTO.
