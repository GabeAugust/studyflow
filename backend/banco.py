"""Banco de dados SQLite do StudyFlow."""
import sqlite3
from datetime import datetime, timezone
from pathlib import Path

# O banco fica ao lado deste arquivo, não importa de onde o comando roda.
CAMINHO = Path(__file__).resolve().parent / "studyflow.db"

TABELA = """
CREATE TABLE IF NOT EXISTS inscritos (
    email TEXT PRIMARY KEY,
    criado_em TEXT NOT NULL,
    origem TEXT NOT NULL DEFAULT 'direto',
    codigo TEXT UNIQUE,
    convidado_por TEXT REFERENCES inscritos (codigo) ON DELETE SET NULL,
    resposta TEXT
)
"""


class EmailRepetido(Exception):
    """O e-mail já está na lista."""


def conectar():
    """Abre uma conexão. Quem chamou precisa fechar no fim do pedido."""
    conn = sqlite3.connect(CAMINHO, timeout=10)
    conn.execute("PRAGMA foreign_keys = ON")  # o SQLite deixa isso desligado por padrão
    return conn


def criar_tabela():
    """Cria a tabela se ainda não existir (não apaga dados)."""
    conn = conectar()
    try:
        conn.execute(TABELA)
        conn.commit()
    finally:
        conn.close()


def inserir_inscrito(email):
    """Salva o e-mail. Levanta EmailRepetido só se o conflito for no e-mail."""
    agora = datetime.now(timezone.utc).isoformat()  # data e hora em UTC
    conn = conectar()
    try:
        conn.execute("INSERT INTO inscritos (email, criado_em) VALUES (?, ?)", (email, agora))
        conn.commit()
    except sqlite3.IntegrityError as e:
        # Só o conflito na coluna do e-mail é "repetido". Outros erros sobem.
        if "inscritos.email" in str(e):
            raise EmailRepetido() from None
        raise
    finally:
        conn.close()


def contar_inscritos():
    conn = conectar()
    try:
        return conn.execute("SELECT COUNT(*) FROM inscritos").fetchone()[0]
    finally:
        conn.close()
