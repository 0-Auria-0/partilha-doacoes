import Botao from './Botao'
import { mensagemDeErro } from '../../lib/formatos'

// Estados visuais de dados remotos: carregando, erro e lista vazia.

export function Carregando({ texto = 'Carregando…' }) {
  return (
    <div className="estado estado--carregando" role="status">
      <span className="spinner" aria-hidden="true" />
      <p>{texto}</p>
    </div>
  )
}

export function MensagemErro({ erro, onTentarNovamente }) {
  return (
    <div className="estado estado--erro" role="alert">
      <p>
        <strong>Não foi possível carregar os dados.</strong> {mensagemDeErro(erro)}
      </p>
      {onTentarNovamente && (
        <Botao variante="secundario" onClick={onTentarNovamente}>
          Tentar novamente
        </Botao>
      )}
    </div>
  )
}

export function EstadoVazio({ titulo, children }) {
  return (
    <div className="estado estado--vazio">
      <p className="estado__titulo">{titulo}</p>
      {children}
    </div>
  )
}
