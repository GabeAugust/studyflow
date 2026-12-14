# StudyFlow: API (back-end)

API da lista de espera, em Python 3, FastAPI e SQLite.

## Instalar (dentro de `backend/`)

```bash
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
```

## Rodar

```bash
.venv/bin/uvicorn main:app --port 8000
```

O banco `studyflow.db` é criado ao lado do `main.py` na primeira vez.

## Exemplos com curl

Criar inscrição (201, 422 ou 409):

```bash
curl -i -X POST http://127.0.0.1:8000/api/inscritos \
  -H "Content-Type: application/json" \
  -d '{"email": "ana@exemplo.com"}'
```

Ver o total (200):

```bash
curl http://127.0.0.1:8000/api/inscritos/total
```

## Zerar o banco local

Pare a API e apague o arquivo. Ele volta vazio na próxima vez que a API iniciar.

```bash
rm studyflow.db
```
