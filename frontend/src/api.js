// Chamadas à API. Endereço relativo: o Vite (ou o site publicado) repassa /api.

// Envia o e-mail. Devolve { resultado, codigo }.
// resultado: "sucesso", "invalido", "repetido" ou "falha".
// codigo: o código público do convite (só no sucesso). A chave particular não é guardada.
// "entrada" pode ter "origem" e "convite" (só os que existirem no endereço).
export async function inscrever(email, entrada = {}) {
  try {
    const resposta = await fetch("/api/inscritos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, ...entrada }),
    });
    if (resposta.status === 201) {
      const dados = await resposta.json().catch(() => ({}));
      return { resultado: "sucesso", codigo: typeof dados.codigo === "string" ? dados.codigo : null };
    }
    if (resposta.status === 422) return { resultado: "invalido", codigo: null };
    if (resposta.status === 409) return { resultado: "repetido", codigo: null };
    return { resultado: "falha", codigo: null };
  } catch {
    return { resultado: "falha", codigo: null }; // sem conexão
  }
}

// Busca o total de inscritos. Devolve um número inteiro, ou null se der erro.
export async function buscarTotal() {
  try {
    const resposta = await fetch("/api/inscritos/total");
    if (!resposta.ok) return null;
    const dados = await resposta.json();
    return Number.isInteger(dados.total) ? dados.total : null;
  } catch {
    return null; // sem conexão ou resposta que não é JSON
  }
}

// Pede a exclusão dos dados. O e-mail vai no corpo, nunca no endereço.
// Devolve "ok" (200), "invalido" (422) ou "falha" (503, outro status ou sem conexão).
export async function apagarDados(email) {
  try {
    const resposta = await fetch("/api/exclusao", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    if (resposta.status === 200) return "ok";
    if (resposta.status === 422) return "invalido";
    return "falha";
  } catch {
    return "falha";
  }
}
