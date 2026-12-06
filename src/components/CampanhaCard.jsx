import { Link } from 'react-router-dom'
import StatusSelo from './ui/StatusSelo'
import { formatarData } from '../lib/formatos'

// Cartão de uma campanha na lista. Recebe a campanha por props.
function CampanhaCard({ campanha }) {
  const encerrada = campanha.status === 'encerrada'
  return (
    <article className={`campanha-card ${encerrada ? 'campanha-card--encerrada' : ''}`}>
      <div className="campanha-card__topo">
        <StatusSelo status={campanha.status} />
        <span className="campanha-card__periodo">
          {formatarData(campanha.data_inicio)} a {formatarData(campanha.data_fim)}
        </span>
      </div>
      <h3>
        <Link to={`/campanhas/${campanha.id_campanha}`}>{campanha.titulo}</Link>
      </h3>
      <p className="campanha-card__instituicao">{campanha.instituicoes?.nome ?? 'Instituição inativa'}</p>
      {campanha.descricao && <p className="campanha-card__descricao">{campanha.descricao}</p>}
    </article>
  )
}

export default CampanhaCard
