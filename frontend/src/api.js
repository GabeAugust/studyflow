// Chamadas à API. Endereço relativo: o Vite (ou o site publicado) repassa /api.

// Envia o e-mail. Devolve { resultado, codigo }.
// resultado: "sucesso", "invalido", "repetido" ou "falha".
// codigo e chave: só no sucesso. A chave é particular: quem chama deve guardá-la só na memória da página.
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
      return {
        resultado: "sucesso",
        codigo: typeof dados.codigo === "string" ? dados.codigo : null,
        chave: typeof dados.chave === "string" ? dados.chave : null,
      };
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

// Consulta os convites de uma chave. A chave vai no corpo, nunca no endereço.
// Devolve { estado: "ok", codigo, total }, { estado: "nao_encontrado" } ou { estado: "falha" }.
export async function consultarConvites(chave) {
  try {
    const resposta = await fetch("/api/convites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chave }),
    });
    if (resposta.status === 404) return { estado: "nao_encontrado" };
    if (resposta.status !== 200) return { estado: "falha" }; // 503 ou outro status
    const dados = await resposta.json();
    if (typeof dados.codigo !== "string" || !Number.isInteger(dados.total)) return { estado: "falha" };
    return { estado: "ok", codigo: dados.codigo, total: dados.total };
  } catch {
    return { estado: "falha" }; // sem conexão ou resposta que não é JSON
  }
}

// Confere se o código de convite existe. O código vai no corpo do pedido.
// Devolve true só quando a API responde 200 com {"existe": true}.
// Qualquer outra coisa (false, 503, outro status, sem conexão) vira false, sem erro na tela.
export async function conviteExiste(codigo) {
  try {
    const resposta = await fetch("/api/convite-existe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ codigo }),
    });
    if (resposta.status !== 200) return false;
    const dados = await resposta.json();
    return dados.existe === true;
  } catch {
    return false;
  }
}

// Envia a resposta da pergunta opcional. A chave do convite vai no corpo do pedido.
// Devolve true só quando a API responde 200. Qualquer outra coisa (404, 422, 503,
// outro status ou sem conexão) vira false.
export async function enviarResposta(chave, resposta) {
  try {
    const r = await fetch("/api/resposta", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chave, resposta }),
    });
    return r.status === 200;
  } catch {
    return false;
  }
}
