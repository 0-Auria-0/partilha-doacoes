import { Link, useParams } from 'react-router-dom'
import { useCampanha } from '../services/campanhas'
import { useAuth } from '../contexts/AuthContext'
import { Carregando, EstadoVazio, MensagemErro } from '../components/ui/Estados'
import StatusSelo from '../components/ui/StatusSelo'
import { formatarData } from '../lib/formatos'
import { campanhaRecebeDoacoes } from '../lib/validacoes'

function CampanhaDetalhe() {
  const { id } = useParams() // id vem da URL: /campanhas/:id
  const { isAdmin } = useAuth()
  const { data: campanha, isLoading, isError, error, refetch } = useCampanha(id)

  if (isLoading) return <Carregando />
  if (isError) return <MensagemErro erro={error} onTentarNovamente={refetch} />
  if (!campanha)
    return (
      <EstadoVazio titulo="Campanha não encontrada.">
        <Link to="/campanhas">Voltar para campanhas</Link>
      </EstadoVazio>
    )

  const instituicao = campanha.instituicoes
  const recebeDoacoes = campanhaRecebeDoacoes(campanha)
  return (
    <article className="detalhe">
      <Link to="/campanhas" className="voltar">
        Voltar para campanhas
      </Link>
      <header className="detalhe__topo">
        <StatusSelo status={campanha.status} />
        <h1>{campanha.titulo}</h1>
        <p className="detalhe__periodo">
          De {formatarData(campanha.data_inicio)} a {formatarData(campanha.data_fim)}
        </p>
      </header>

      <div className="detalhe__grade">
        <div>
          <h2>Sobre a campanha</h2>
          <p>{campanha.descricao || 'Sem descrição.'}</p>
        </div>
        {instituicao && (
          <aside className="detalhe__instituicao">
            <h2>Onde entregar</h2>
            <p>
              <strong>{instituicao.nome}</strong>
            </p>
            {instituicao.endereco && <p>{instituicao.endereco}</p>}
            {instituicao.telefone && <p>Telefone: {instituicao.telefone}</p>}
          </aside>
        )}
      </div>

      {recebeDoacoes && !isAdmin && (
        <Link to={`/campanhas/${campanha.id_campanha}/doar`} className="botao botao--destaque">
          Registrar minha doação
        </Link>
      )}
      {!recebeDoacoes && (
        <p className="alerta">Esta campanha não está recebendo doações agora: ela não está ativa ou está fora do período.</p>
      )}
    </article>
  )
}

export default CampanhaDetalhe
