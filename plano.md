# Plano técnico: StudyFlow

Este plano transforma o `briefing.md` em tarefas. Os textos da página ficam no briefing: copie de lá, sem mudanças.

## 1. Escopo

Só 3 partes:

1. Landing page com formulário de e-mail.
2. API que salva o e-mail, valida o formato e recusa repetido.
3. Painel com o total de inscritos.

**Fora do escopo:** login, envio de e-mail, lista de e-mails no painel, exclusão de inscritos, hospedagem, depoimentos, números de usuários, preços e data de lançamento.

## 2. Pastas

```
studyflow/
├── briefing.md
├── plano.md
├── backend/               # Dev Back, branch feat/backend
│   ├── main.py            # API e banco
│   ├── requirements.txt
│   └── README.md          # como instalar e rodar
└── frontend/              # Dev Front, branch feat/frontend
    ├── index.html         # landing page
    ├── painel.html        # painel
    ├── style.css          # estilo das duas páginas
    ├── config.js          # só o endereço da API
    ├── index.js           # formulário
    └── painel.js          # total de inscritos
```

Cada Dev altera só a sua pasta. O `.gitignore` já ignora `.venv` e `*.db`.

## 3. Contrato da API

- Endereço padrão: `http://127.0.0.1:8000`
- Entrada e saída em JSON.
- Todo erro 4xx previsto aqui tem o formato `{"erro": "<código>", "mensagem": "<texto>"}`.

### 3.1 Criar inscrição

`POST /api/inscritos`

Entrada:

```json
{ "email": "ana@exemplo.com" }
```

| Caso | Status | Saída |
| --- | --- | --- |
| Salvou | `201` | `{"email": "ana@exemplo.com", "mensagem": "Pronto, você está na lista! Vamos avisar por e-mail quando o StudyFlow chegar."}` |
| E-mail vazio, ausente, de outro tipo ou com formato errado, ou JSON inválido | `422` | `{"erro": "email_invalido", "mensagem": "Confira o e-mail. O formato certo é voce@exemplo.com."}` |
| E-mail já inscrito | `409` | `{"erro": "email_repetido", "mensagem": "Este e-mail já está na lista. Agora é só esperar!"}` |

Regras do e-mail, nesta ordem:

1. Tirar os espaços do começo e do fim e passar para minúsculas. `" Ana@Exemplo.com "` e `ana@exemplo.com` são o mesmo e-mail.
2. Recusar se tiver mais de 254 caracteres.
3. Validar com `re.fullmatch` e esta expressão:

```
[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}
```

A API salva e devolve o e-mail já normalizado.

**Atenção:** o FastAPI tem um formato próprio para o erro `422`. É preciso trocar esse formato pelo do contrato (tratador de `RequestValidationError`).

### 3.2 Ver o total

`GET /api/inscritos/total`

| Caso | Status | Saída |
| --- | --- | --- |
| Sempre, também com a lista vazia | `200` | `{"total": 0}` |

`total` é um número inteiro. A API não tem rota que mostre os e-mails.

### 3.3 CORS

CORS é a permissão para uma página de outro endereço chamar a API. Liberar todas as origens (`*`), sem credenciais, com os métodos `GET` e `POST` e o cabeçalho `Content-Type`. Isso basta para um projeto local.

## 4. Banco

Arquivo `backend/studyflow.db`, com o caminho calculado a partir do `main.py`, e não da pasta em que o comando roda. A API cria o banco e a tabela ao iniciar, sem apagar dados existentes.

```sql
CREATE TABLE IF NOT EXISTS inscritos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    criado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

O `UNIQUE` é quem garante que não há repetido: tente inserir e transforme o `sqlite3.IntegrityError` em `409`. Use sempre parâmetros (`?`) no SQL e feche a conexão no fim de cada pedido.

## 5. Como rodar

API, dentro de `backend/`:

```bash
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/uvicorn main:app --port 8000
```

Páginas, na raiz do projeto:

```bash
python3 -m http.server 5500 --bind 127.0.0.1 --directory frontend
```

- Landing page: `http://127.0.0.1:5500/index.html`
- Painel: `http://127.0.0.1:5500/painel.html`

**Portas nos testes.** Todos usam o mesmo computador, então cada um usa a sua:

| Quem | Porta da API |
| --- | --- |
| Dev Back | `8001` |
| QA, no PR do back-end | `8002` |
| Dev Front e QA, no PR do front-end | `8000` |

No fim do teste, pare só os servidores que você iniciou.

## 6. Tarefas do Dev Back

1. Criar `backend/main.py` com as duas rotas, o CORS e o banco.
2. Criar `backend/requirements.txt` com `fastapi` e `uvicorn`, em versões fixas que funcionem no Python 3.14.
3. Criar `backend/README.md` com instalação, execução, um exemplo `curl` de cada rota e como zerar o banco local.

**Pronto quando:**

- [ ] Os comandos da seção 5 funcionam numa pasta limpa.
- [ ] Cada linha das tabelas da seção 3 devolve o status e o JSON exatos.
- [ ] `ana@exemplo.com` e depois `" ANA@exemplo.com "` resultam em `201` e `409`, e o total sobe só 1.
- [ ] São recusados com `422`: `""`, `ana`, `ana@`, `ana@exemplo`, `ana@exemplo..com`, `a b@exemplo.com`, corpo `{}`, `{"email": null}`, `{"email": 123}` e JSON quebrado.
- [ ] O total continua igual depois de reiniciar a API.
- [ ] Nem `.venv` nem `.db` estão no PR.

## 7. Tarefas do Dev Front

1. Criar `config.js` só com `const API_URL = "http://127.0.0.1:8000";`.
2. Criar `index.html` e `index.js`.
3. Criar `painel.html` e `painel.js`.
4. Criar `style.css`, pensado primeiro para o celular.

### Landing page

- A primeira tela mostra nome, slogan, título, subtítulo e formulário. Depois vêm os 3 benefícios e o rodapé.
- O formulário usa `novalidate`, para o navegador não trocar o texto de erro do briefing pelo dele.
- Campo vazio: mostra o erro sem chamar a API. Nos outros casos, quem valida é a API.
- Durante o envio, o botão fica desativado com o texto "Enviando...". Depois, volta ao normal em todos os casos, também com falha de rede.
- O texto mostrado depende do status:

| Resposta | Texto do briefing |
| --- | --- |
| `201` | Mensagem de sucesso, e o campo é limpo |
| `422` | Erro: e-mail vazio ou inválido |
| `409` | Erro: e-mail repetido |
| Outro status ou sem conexão | Erro: falha no envio |

### Painel

| Situação | O que mostrar |
| --- | --- |
| Total maior que 0 | Rótulo e número |
| Total igual a 0 | Rótulo, número 0 e o texto "Lista sem inscritos" |
| Outro status ou sem conexão | Só o texto "Erro ao carregar", sem número |

- O total é carregado ao abrir a página. Não há botão de atualizar.
- Enquanto carrega, o número fica vazio, sem texto extra.
- O título da aba repete o título do painel, porque o briefing não define outro.

### Visual e acessibilidade

- Só as cores do briefing e branco. Transparências dessas cores são permitidas.
- Mensagens em Azul-noite. Sucesso tem detalhe verde e erro tem detalhe índigo (borda ou ícone). Verde não vai em texto pequeno sobre branco.
- Sem fontes, imagens ou bibliotecas externas.
- `lang="pt-BR"`, `<label>` ligado ao campo, mensagens com `aria-live="polite"` e foco visível no teclado.
- Nenhum texto visível além dos que estão no briefing. Se faltar algum, avise o CTO.

**Pronto quando:**

- [ ] Todos os textos são iguais aos do briefing, letra por letra.
- [ ] Os 4 resultados do formulário e as 3 situações do painel foram testados no navegador, sem recarregar a página no envio.
- [ ] Não há rolagem horizontal em 360 px nem em 1280 px de largura.
- [ ] O console do navegador não mostra erro de JavaScript.
- [ ] O PR só altera `frontend/`.

## 8. Ordem de entrega

1. Os dois Devs trabalham ao mesmo tempo e abrem cada um o seu PR para a `main`.
2. O QA testa o PR do back-end. Aprovado, o CTO faz o merge e avisa o QA.
3. O QA testa o PR do front-end com a API da `main`. Aprovado, o CTO faz o merge.
4. O CTO entrega o resultado ao Marketing.

Dúvida técnica: CTO. Dúvida de texto ou produto: Marketing. Ninguém muda o contrato sem o CTO.
