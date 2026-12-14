// Painel: carrega o total ao abrir a página
const rotulo = document.getElementById("rotulo");
const numero = document.getElementById("numero");
const texto = document.getElementById("texto");

async function carregar() {
  try {
    const resposta = await fetch(API_URL + "/api/inscritos/total");
    if (!resposta.ok) throw new Error("status " + resposta.status);
    const dados = await resposta.json();
    if (!Number.isInteger(dados.total)) throw new Error("total inválido");

    rotulo.hidden = false;
    numero.textContent = dados.total;
    if (dados.total === 0) texto.textContent = "Ainda não há inscritos.";
  } catch (erro) {
    // Erro: só o texto, sem número
    rotulo.hidden = true;
    numero.textContent = "";
    texto.textContent = "Não foi possível carregar o total. Tente de novo.";
  }
}

carregar();
