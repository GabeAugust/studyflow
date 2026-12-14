"""Banco de dados do StudyFlow: Postgres (Neon) com DATABASE_URL, senão SQLite."""
import os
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


class Conexao:
    """Esconde a diferença entre os bancos. O SQL é escrito com '?' nos dois."""

    def __init__(self, conn, postgres):
        self.conn = conn
        self.postgres = postgres

    def execute(self, sql, params=()):
        if self.postgres:
            sql = sql.replace("?", "%s")  # o Postgres usa %s no lugar de ?
        return self.conn.execute(sql, params)

    def commit(self):
        self.conn.commit()

    def close(self):
        self.conn.close()


def conectar():
    """Abre uma conexão. Quem chamou precisa fechar no fim do pedido."""
    url = os.environ.get("DATABASE_URL")
    if url:
        import psycopg  # só é preciso quando há DATABASE_URL

        # prepare_threshold=None: a conexão do Neon é compartilhada.
        return Conexao(psycopg.connect(url, prepare_threshold=None), True)
    conn = sqlite3.connect(CAMINHO, timeout=10)
    conn.execute("PRAGMA foreign_keys = ON")  # o SQLite deixa isso desligado por padrão
    return Conexao(conn, False)


def e_conflito_do_email(erro):
    """Diz se o erro é só de e-mail repetido (e não de outra restrição)."""
    if isinstance(erro, sqlite3.IntegrityError):
        return "inscritos.email" in str(erro)
    # Postgres: UniqueViolation traz o nome da restrição (chave primária).
    return getattr(getattr(erro, "diag", None), "constraint_name", None) == "inscritos_pkey"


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
    except Exception as e:
        # Só o conflito do e-mail é "repetido". Outros erros sobem.
        if type(e).__name__ in ("IntegrityError", "UniqueViolation") and e_conflito_do_email(e):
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
