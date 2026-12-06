import Logo from './Logo'

// Moldura das telas de login e cadastro: painel verde à esquerda, formulário à direita.
function TelaAcesso({ children }) {
  return (
    <div className="acesso">
      <aside className="acesso__painel">
        <Logo claro />
        <p className="acesso__frase">
          Arroz, feijão, leite.
          <br />
          Cada quilo registrado
          <br />
          chega a uma mesa.
        </p>
        <p className="acesso__nota">Campanhas de arrecadação de alimentos de instituições de Governador Valadares.</p>
      </aside>
      <section className="acesso__form">{children}</section>
    </div>
  )
}

export default TelaAcesso
