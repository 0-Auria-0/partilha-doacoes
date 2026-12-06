import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAlterarStatusDoacao, useDoacoes } from '../services/doacoes'
import { useToast } from '../contexts/ToastContext'
import { mensagemDeErro } from '../lib/formatos'
import { Carregando, EstadoVazio, MensagemErro } from '../components/ui/Estados'
import CabecalhoPagina from '../components/ui/CabecalhoPagina'
import Botao from '../components/ui/Botao'
import ConfirmarAcao from '../components/ui/ConfirmarAcao'
import DoacaoTicket from '../components/DoacaoTicket'

function MinhasDoacoes() {
  const { data, isLoading, isError, error, refetch } = useDoacoes()
  const alterarStatus = useAlterarStatusDoacao()
  const toast = useToast()
  const [cancelando, setCancelando] = useState(null) // doação escolhida para cancelar

  async function confirmarCancelamento() {
    try {
      await alterarStatus.mutateAsync({ id_doacao: cancelando.id_doacao, status: 'cancelada' })
      toast.sucesso('Doação cancelada.')
    } catch (e) {
      toast.erro(mensagemDeErro(e))
    } finally {
      setCancelando(null)
    }
  }

  return (
    <>
      <CabecalhoPagina titulo="Minhas doações" descricao="Acompanhe se cada doação já foi recebida pela instituição.">
        <Link to="/campanhas?status=ativa" className="botao botao--primario">
          Fazer nova doação
        </Link>
      </CabecalhoPagina>

      {isLoading && <Carregando texto="Buscando suas doações…" />}
      {isError && <MensagemErro erro={error} onTentarNovamente={refetch} />}
      {data?.length === 0 && (
        <EstadoVazio titulo="Você ainda não registrou nenhuma doação.">
          <Link to="/campanhas?status=ativa" className="botao botao--destaque">
            Ver campanhas abertas
          </Link>
        </EstadoVazio>
      )}

      <div className="lista-tickets">
        {data?.map((doacao) => (
          <DoacaoTicket
            key={doacao.id_doacao}
            doacao={doacao}
            acoes={
              doacao.status === 'pendente' && (
                <>
                  <Link to={`/minhas-doacoes/${doacao.id_doacao}/editar`} className="botao botao--secundario">
                    Editar itens
                  </Link>
                  <Botao variante="texto-perigo" onClick={() => setCancelando(doacao)}>
                    Cancelar doação
                  </Botao>
                </>
              )
            }
          />
        ))}
      </div>

      <ConfirmarAcao
        aberto={Boolean(cancelando)}
        titulo="Cancelar doação?"
        mensagem="A instituição deixará de esperar estes alimentos. Para doar de novo, registre uma nova doação."
        textoBotao="Cancelar doação"
        carregando={alterarStatus.isPending}
        onConfirmar={confirmarCancelamento}
        onFechar={() => setCancelando(null)}
      />
    </>
  )
}

export default MinhasDoacoes
