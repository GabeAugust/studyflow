import { comEntrada } from "../entrada.js";

export default function Rodape() {
  return (
    <footer>
      <div className="container">
        StudyFlow é um projeto fictício, criado para fins de estudo.{" "}
        <a href={comEntrada("/privacidade")}>Privacidade</a>
      </div>
    </footer>
  );
}
