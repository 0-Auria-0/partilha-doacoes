import { useId } from 'react'

// Campo de formulário com rótulo e mensagem de erro.
// "como" define o elemento: input (padrão), textarea ou select.
function Campo({ rotulo, erro, como = 'input', children, dica, ...props }) {
  const id = useId()
  const Elemento = como
  return (
    <div className={`campo ${erro ? 'campo--erro' : ''}`}>
      <label htmlFor={id}>{rotulo}</label>
      <Elemento id={id} aria-invalid={Boolean(erro)} aria-describedby={erro ? `${id}-erro` : undefined} {...props}>
        {children}
      </Elemento>
      {dica && !erro && <small className="campo__dica">{dica}</small>}
      {erro && (
        <small id={`${id}-erro`} className="campo__erro">
          {erro}
        </small>
      )}
    </div>
  )
}

export default Campo
