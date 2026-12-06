import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useResumo } from '../services/resumo'
import { useCampanhas } from '../services/campanhas'
import { Carregando, MensagemErro } from '../components/ui/Estados'
import CampanhaCard from '../components/CampanhaCard'

// Página inicial: o mesmo componente mostra conteúdo diferente para cada perfil
// (renderização condicional com isAdmin).
function Inicio() {
  const { perfil, isAdmin } = useAuth()
  const resumo = useResumo()
  const campanhas = useCampanhas({ status: 'ativa' })
  const primeiroNome = perfil?.nome?.split(' ')[0] ?? ''

  return (
    <div className="inicio">
      <section className="inicio__abertura">
        <h1>{isAdmin ? `Painel da coordenação, ${primeiroNome}` : `Olá, ${primeiroNome}`}</h1>
        <p>
          {isAdmin
            ? 'Acompanhe as doações que chegam e mantenha as campanhas em dia.'
            : 'Escolha uma campanha aberta e registre o que você vai levar.'}
        </p>
      </section>

      {resumo.isLoading && <Carregando texto="Calculando os números…" />}
      {resumo.isError && <MensagemErro erro={resumo.error} onTentarNovamente={resumo.refetch} />}
      {resumo.data && (
        <dl className="numeros">
          <div>
            <dt>Campanhas abertas</dt>
            <dd>{resumo.data.campanhasAtivas}</dd>
          </div>
          <div>
            <dt>{isAdmin ? 'Doações aguardando entrega' : 'Suas doações a entregar'}</dt>
            <dd>{resumo.data.pendentes}</dd>
          </div>
          <div>
            <dt>{isAdmin ? 'Doações recebidas' : 'Suas doações recebidas'}</dt>
            <dd>{resumo.data.recebidas}</dd>
          </div>
          {isAdmin && (
            <div>
              <dt>Instituições ativas</dt>
              <dd>{resumo.data.instituicoes}</dd>
            </div>
          )}
        </dl>
      )}

      {isAdmin ? (
        <section className="atalhos">
          <Link to="/admin/doacoes?status=pendente" className="atalho">
            <strong>Conferir entregas</strong>
            <span>Marque como recebidas as doações que chegaram.</span>
          </Link>
          <Link to="/admin/campanhas" className="atalho">
            <strong>Abrir uma campanha</strong>
            <span>Cadastre período, instituição e o que está sendo arrecadado.</span>
          </Link>
          <Link to="/admin/instituicoes" className="atalho">
            <strong>Cadastrar instituição</strong>
            <span>ONGs, abrigos e paróquias que recebem os alimentos.</span>
          </Link>
        </section>
      ) : (
        <section>
          <div className="secao-titulo">
            <h2>Campanhas abertas</h2>
            <Link to="/campanhas">Ver todas</Link>
          </div>
          {campanhas.isLoading && <Carregando />}
          {campanhas.isError && <MensagemErro erro={campanhas.error} onTentarNovamente={campanhas.refetch} />}
          {campanhas.data?.length === 0 && <p>Nenhuma campanha aberta no momento.</p>}
          <div className="grade-campanhas">
            {campanhas.data?.slice(0, 3).map((c) => (
              <CampanhaCard key={c.id_campanha} campanha={c} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

export default Inicio
