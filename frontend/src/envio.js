// Lógica do formulário da lista de espera (a mesma da versão 1)
const TEXTOS = {
  sucesso: "Pronto, você está na lista! Vamos avisar por e-mail quando o StudyFlow chegar.",
  invalido: "Confira o e-mail. O formato certo é voce@exemplo.com.",
  repetido: "Este e-mail já está na lista. Agora é só esperar!",
  falha: "Não foi possível fazer sua inscrição. Tente de novo em instantes.",
};

// Mostra a mensagem; tipo é "sucesso" ou "erro" (muda a cor do detalhe)
function mostrar(mensagem, texto, tipo) {
  mensagem.textContent = texto;
  mensagem.className = "mensagem " + tipo;
}

// Liga o envio ao formulário e devolve uma função que desliga.
// O useEffect chama o desligar, assim o envio não fica ligado duas vezes no modo de desenvolvimento.
export function ligarFormulario() {
  const form = document.getElementById("form");
  const campo = document.getElementById("email");
  const botao = document.getElementById("botao");
  const mensagem = document.getElementById("mensagem");

  async function aoEnviar(evento) {
    evento.preventDefault(); // não recarrega a página
    const email = campo.value.trim();

    // Campo vazio: erro sem chamar a API
    if (email === "") {
      mostrar(mensagem, TEXTOS.invalido, "erro");
      return;
    }

    botao.disabled = true;
    botao.textContent = "Enviando...";
    try {
      const resposta = await fetch("/api/inscritos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email }),
      });
      if (resposta.status === 201) {
        mostrar(mensagem, TEXTOS.sucesso, "sucesso");
        campo.value = "";
      } else if (resposta.status === 422) {
        mostrar(mensagem, TEXTOS.invalido, "erro");
      } else if (resposta.status === 409) {
        mostrar(mensagem, TEXTOS.repetido, "erro");
      } else {
        mostrar(mensagem, TEXTOS.falha, "erro");
      }
    } catch (erro) {
      // Sem conexão
      mostrar(mensagem, TEXTOS.falha, "erro");
    } finally {
      botao.disabled = false;
      botao.textContent = "Quero entrar na lista";
    }
  }

  form.addEventListener("submit", aoEnviar);
  return () => form.removeEventListener("submit", aoEnviar);
}
