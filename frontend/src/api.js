// Chamadas à API. Endereço relativo: o Vite (ou o site publicado) repassa /api.

// Envia o e-mail. Devolve "sucesso", "invalido", "repetido" ou "falha".
export async function inscrever(email) {
  try {
    const resposta = await fetch("/api/inscritos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    if (resposta.status === 201) return "sucesso";
    if (resposta.status === 422) return "invalido";
    if (resposta.status === 409) return "repetido";
    return "falha";
  } catch {
    return "falha"; // sem conexão
  }
}
