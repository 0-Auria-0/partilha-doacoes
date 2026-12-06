// Título padrão das páginas, com espaço para ações (botões) à direita.
function CabecalhoPagina({ titulo, descricao, children }) {
  return (
    <div className="cabecalho-pagina">
      <div>
        <h1>{titulo}</h1>
        {descricao && <p>{descricao}</p>}
      </div>
      {children && <div className="cabecalho-pagina__acoes">{children}</div>}
    </div>
  )
}

export default CabecalhoPagina
