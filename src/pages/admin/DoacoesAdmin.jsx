import { useSearchParams } from 'react-router-dom'
import { useAlterarStatusDoacao, useDoacoes } from '../../services/doacoes'
import { useToast } from '../../contexts/ToastContext'
import { STATUS_DOACAO, mensagemDeErro } from '../../lib/formatos'
import { Carregando, EstadoVazio, MensagemErro } from '../../components/ui/Estados'
import CabecalhoPagina from '../../components/ui/CabecalhoPagina'
import Botao from '../../components/ui/Botao'
import DoacaoTicket from '../../components/DoacaoTicket'

function DoacoesAdmin() {
  const [params, setParams] = useSearchParams()
  const status = params.get('status') ?? ''
  const { data, isLoading, isError, error, refetch } = useDoacoes({ status })
  const alterar = useAlterarStatusDoacao()
  const toast = useToast()

  async function mudarStatus(doacao, novoStatus) {
    try {
      await alterar.mutateAsync({ id_doacao: doacao.id_doacao, status: novoStatus })
      toast.sucesso(novoStatus === 'recebida' ? 'Entrega confirmada.' : `Doação marcada como ${STATUS_DOACAO[novoStatus].toLowerCase()}.`)
    } catch (e) {
      toast.erro(mensagemDeErro(e))
    }
  }

  return (
    <>
      <CabecalhoPagina titulo="Doações" descricao="Confirme as entregas conforme os alimentos chegam às instituições." />

      <div className="filtros">
        <div className="abas" role="group" aria-label="Filtrar por situação">
          {[['', 'Todas'], ...Object.entries(STATUS_DOACAO)].map(([valor, texto]) => (
            <button
              key={valor}
              type="button"
              className={status === valor ? 'ativa' : ''}
              aria-pressed={status === valor}
              onClick={() => setParams(valor ? { status: valor } : {})}
            >
              {texto}
            </button>
          ))}
        </div>
      </div>

      {isLoading && <Carregando texto="Buscando doações…" />}
      {isError && <MensagemErro erro={error} onTentarNovamente={refetch} />}
      {data?.length === 0 && <EstadoVazio titulo="Nenhuma doação nesta situação." />}

      <div className="lista-tickets">
        {data?.map((doacao) => (
          <DoacaoTicket
            key={doacao.id_doacao}
            doacao={doacao}
            mostrarDoador
            acoes={
              <>
                {doacao.status !== 'recebida' && (
                  <Botao variante="primario" disabled={alterar.isPending} onClick={() => mudarStatus(doacao, 'recebida')}>
                    Confirmar entrega
                  </Botao>
                )}
                {doacao.status === 'pendente' && (
                  <Botao variante="texto-perigo" disabled={alterar.isPending} onClick={() => mudarStatus(doacao, 'cancelada')}>
                    Cancelar
                  </Botao>
                )}
                {doacao.status !== 'pendente' && (
                  <Botao variante="texto" disabled={alterar.isPending} onClick={() => mudarStatus(doacao, 'pendente')}>
                    Voltar para aguardando
                  </Botao>
                )}
              </>
            }
          />
        ))}
      </div>
    </>
  )
}

export default DoacoesAdmin
