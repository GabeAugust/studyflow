import { useEffect } from "react";
import { ligarFormulario } from "../envio.js";

// Só o HTML do formulário. A lógica fica em envio.js e é ligada pelo useEffect.
export default function Formulario() {
  useEffect(() => ligarFormulario(), []);

  return (
    <form id="form" className="form" noValidate>
      <label htmlFor="email">Seu e-mail</label>
      <input id="email" name="email" type="email" autoComplete="email" placeholder="voce@exemplo.com" />
      <button id="botao" type="submit">Quero entrar na lista</button>
      <p className="aviso">Usaremos seu e-mail só para avisar sobre o lançamento.</p>
      <p id="mensagem" className="mensagem" aria-live="polite"></p>
    </form>
  );
}
