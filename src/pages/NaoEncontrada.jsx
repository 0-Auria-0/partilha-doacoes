import { Link } from 'react-router-dom'

function NaoEncontrada() {
  return (
    <div className="estado estado--vazio">
      <p className="estado__titulo">Esta página não existe.</p>
      <Link to="/" className="botao botao--primario">
        Ir para o início
      </Link>
    </div>
  )
}

export default NaoEncontrada
