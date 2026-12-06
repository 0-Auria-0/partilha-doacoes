import { STATUS_CAMPANHA, STATUS_DOACAO } from '../../lib/formatos'

// Selo colorido de status. Funciona para campanhas e para doações.
function StatusSelo({ status }) {
  const texto = STATUS_DOACAO[status] ?? STATUS_CAMPANHA[status] ?? status
  return <span className={`selo selo--${status}`}>{texto}</span>
}

export default StatusSelo
