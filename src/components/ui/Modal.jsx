import { useEffect, useRef } from 'react'

// Janela sobreposta usando o elemento nativo <dialog> (fecha com Esc).
function Modal({ aberto, titulo, onFechar, children }) {
  const ref = useRef(null)

  useEffect(() => {
    const dialogo = ref.current
    if (!dialogo) return
    if (aberto && !dialogo.open) dialogo.showModal()
    if (!aberto && dialogo.open) dialogo.close()
  }, [aberto])

  return (
    <dialog ref={ref} className="modal" onClose={onFechar} onCancel={onFechar}>
      <header className="modal__topo">
        <h2>{titulo}</h2>
        <button type="button" className="modal__fechar" onClick={onFechar} aria-label="Fechar">
          ×
        </button>
      </header>
      {aberto && <div className="modal__corpo">{children}</div>}
    </dialog>
  )
}

export default Modal
