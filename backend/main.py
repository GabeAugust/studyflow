"""API da lista de espera do StudyFlow."""
import re
import sqlite3
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

# O banco fica ao lado deste arquivo, não importa de onde o comando roda.
DB_PATH = Path(__file__).resolve().parent / "studyflow.db"

# Formato aceito de e-mail (já em minúsculas).
EMAIL_REGEX = r"[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}"

MSG_INVALIDO = "Confira o e-mail. O formato certo é voce@exemplo.com."
MSG_REPETIDO = "Este e-mail já está na lista. Agora é só esperar!"
MSG_SUCESSO = "Pronto, você está na lista! Vamos avisar por e-mail quando o StudyFlow chegar."

app = FastAPI()

# CORS: deixa páginas de outro endereço chamarem a API.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


def conectar():
    return sqlite3.connect(DB_PATH)


@app.on_event("startup")
def criar_banco():
    # Cria a tabela só se ainda não existir (não apaga dados).
    conn = conectar()
    try:
        conn.execute(
            """CREATE TABLE IF NOT EXISTS inscritos (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT NOT NULL UNIQUE,
                criado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            )"""
        )
        conn.commit()
    finally:
        conn.close()


def erro(status, codigo, mensagem):
    return JSONResponse(status_code=status, content={"erro": codigo, "mensagem": mensagem})


# Troca o 422 padrão do FastAPI pelo formato do contrato.
@app.exception_handler(RequestValidationError)
async def validacao(request: Request, exc: RequestValidationError):
    return erro(422, "email_invalido", MSG_INVALIDO)


def normalizar(email):
    """Devolve o e-mail limpo, ou None se for inválido."""
    if not isinstance(email, str):
        return None
    email = email.strip().lower()
    if len(email) > 254 or not re.fullmatch(EMAIL_REGEX, email):
        return None
    return email


@app.post("/api/inscritos")
async def criar_inscrito(request: Request):
    # Lemos o corpo à mão para tratar JSON quebrado e tipos errados.
    try:
        corpo = await request.json()
    except Exception:
        return erro(422, "email_invalido", MSG_INVALIDO)
    email = normalizar(corpo.get("email") if isinstance(corpo, dict) else None)
    if email is None:
        return erro(422, "email_invalido", MSG_INVALIDO)

    conn = conectar()
    try:
        conn.execute("INSERT INTO inscritos (email) VALUES (?)", (email,))
        conn.commit()
    except sqlite3.IntegrityError:
        # UNIQUE do banco: e-mail já existe.
        return erro(409, "email_repetido", MSG_REPETIDO)
    finally:
        conn.close()
    return JSONResponse(status_code=201, content={"email": email, "mensagem": MSG_SUCESSO})


@app.get("/api/inscritos/total")
def total():
    conn = conectar()
    try:
        n = conn.execute("SELECT COUNT(*) FROM inscritos").fetchone()[0]
    finally:
        conn.close()
    return {"total": n}
