import { useEffect, useRef, useState } from "react";
import { entrarNoPainel, lerPainel, sairDoPainel } from "../api.js";

// Textos (do briefing)
const AVISOS = {
  acesso_terminou: "Seu acesso terminou. Entre de novo.",
  incorreta: "Senha incorreta. Tente de novo.",
  muitas: "Muitas tentativas. Espere um pouco e tente de novo.",
  falha: "Não foi possível carregar o total. Tente de novo.",
};

export default function Painel() {
  // carregando | senha (formulário) | ok (mostra o total) | erro (só o texto)
  const [tela, setTela] = useState("carregando");
  const [aviso, setAviso] = useState(null); // chave de AVISOS ou null
  const [total, setTotal] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const campoSenha = useRef(null); // a senha fica só no campo, nunca em estado

  // Mostra o resultado de uma leitura do painel
  function mostrar(r) {
    setAviso(null);
    if (r.estado === "ok") {
      setTotal(r.total);
      setTela("ok");
    } else if (r.estado === "falha") {
      setTotal(null);
      setTela("erro");
    } else {
      setTotal(null);
      setTela("senha");
      if (r.estado === "acesso_terminou") setAviso("acesso_terminou");
    }
  }

  // Ao abrir a página: o cookie da sessão (se existir) decide o que aparece
  useEffect(() => {
    let ativo = true; // evita atualizar se a página sair antes da resposta
    lerPainel().then((r) => {
      if (ativo) mostrar(r);
    });
    return () => {
      ativo = false;
    };
  }, []);

  async function aoEntrar(evento) {
    evento.preventDefault();
    const senha = campoSenha.current.value;
    campoSenha.current.value = ""; // limpa o campo em toda tentativa
    setEnviando(true);
    const r = await entrarNoPainel(senha);
    if (r === "ok") {
      mostrar(await lerPainel());
    } else {
      setAviso(r === "incorreta" ? "incorreta" : r === "muitas" ? "muitas" : "falha");
    }
    setEnviando(false);
  }

  async function sair() {
    await sairDoPainel();
    setTotal(null); // sem números na tela
    setAviso(null);
    setTela("senha");
  }

  return (
    <div className="painel">
      <main className="container">
        <h1>Painel da lista de espera</h1>
        <section className="cartao" aria-live="polite">
          {/* Enquanto carrega, o cartão fica vazio */}
          {tela === "ok" && (
            <>
              <p className="rotulo">Total de inscritos</p>
              <p className="numero">{total}</p>
              {total === 0 && <p className="texto">Ainda não há inscritos.</p>}
              <button type="button" className="secundario botao-sair" onClick={sair}>Sair</button>
            </>
          )}
          {/* Erro: só o texto, sem número */}
          {tela === "erro" && <p className="texto">{AVISOS.falha}</p>}
          {tela === "senha" && (
            <form className="form-senha" onSubmit={aoEntrar} noValidate>
              <label htmlFor="senha">Senha</label>
              <input
                id="senha"
                name="senha"
                type="password"
                autoComplete="current-password"
                ref={campoSenha}
              />
              <button type="submit" disabled={enviando}>Entrar</button>
              {aviso && <p className="texto">{AVISOS[aviso]}</p>}
            </form>
          )}
        </section>
      </main>
    </div>
  );
}
