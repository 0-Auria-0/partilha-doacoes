import { createContext, useCallback, useContext, useState } from 'react'

const ToastContext = createContext(null)

// Avisos rápidos de sucesso/erro que aparecem no canto da tela e somem sozinhos.
export function ToastProvider({ children }) {
  const [avisos, setAvisos] = useState([])

  const remover = useCallback((id) => {
    setAvisos((lista) => lista.filter((aviso) => aviso.id !== id))
  }, [])

  const mostrar = useCallback(
    (tipo, mensagem) => {
      const id = crypto.randomUUID()
      setAvisos((lista) => [...lista, { id, tipo, mensagem }])
      setTimeout(() => remover(id), 4000)
    },
    [remover],
  )

  const toast = {
    sucesso: (mensagem) => mostrar('sucesso', mensagem),
    erro: (mensagem) => mostrar('erro', mensagem),
  }

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {avisos.map((aviso) => (
          <div key={aviso.id} className={`toast toast--${aviso.tipo}`}>
            <span>{aviso.mensagem}</span>
            <button type="button" onClick={() => remover(aviso.id)} aria-label="Fechar aviso">
              ×
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast() {
  return useContext(ToastContext)
}
