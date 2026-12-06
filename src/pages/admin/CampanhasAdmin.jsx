import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCampanhas, useExcluirCampanha, useSalvarCampanha } from '../../services/campanhas'
import { useInstituicoes } from '../../services/instituicoes'
import { useToast } from '../../contexts/ToastContext'
import { formatarData, mensagemDeErro } from '../../lib/formatos'
import { Carregando, EstadoVazio, MensagemErro } from '../../components/ui/Estados'
import CabecalhoPagina from '../../components/ui/CabecalhoPagina'
import Botao from '../../components/ui/Botao'
import Modal from '../../components/ui/Modal'
import ConfirmarAcao from '../../components/ui/ConfirmarAcao'
import StatusSelo from '../../components/ui/StatusSelo'
import CampanhaForm from '../../components/CampanhaForm'

function CampanhasAdmin() {
  const campanhas = useCampanhas()
  const instituicoes = useInstituicoes()
  const salvar = useSalvarCampanha()
  const excluir = useExcluirCampanha()
  const toast = useToast()
  const [editando, setEditando] = useState(null)
  const [excluindo, setExcluindo] = useState(null)

  async function handleSalvar(dados) {
    try {
      await salvar.mutateAsync(dados)
      toast.sucesso(dados.id_campanha ? 'Campanha atualizada.' : 'Campanha criada.')
      setEditando(null)
    } catch (e) {
      toast.erro(mensagemDeErro(e))
    }
  }

  async function handleExcluir() {
    try {
      await excluir.mutateAsync(excluindo.id_campanha)
      toast.sucesso('Campanha excluída.')
    } catch (e) {
      toast.erro(mensagemDeErro(e))
    } finally {
      setExcluindo(null)
    }
  }

  // Remove o objeto aninhado "instituicoes" antes de abrir o formulário de edição.
  function abrirEdicao(campanha) {
    // eslint-disable-next-line no-unused-vars
    const { instituicoes: _inst, ...dados } = campanha
    setEditando(dados)
  }

  const semInstituicao = instituicoes.data?.length === 0

  return (
    <>
      <CabecalhoPagina titulo="Campanhas" descricao="Crie, edite e encerre as campanhas de arrecadação.">
        <Botao onClick={() => setEditando({})} disabled={semInstituicao}>
          Criar campanha
        </Botao>
      </CabecalhoPagina>

      {semInstituicao && (
        <p className="alerta">
          Cadastre uma <Link to="/admin/instituicoes">instituição</Link> antes de criar campanhas.
        </p>
      )}

      {campanhas.isLoading && <Carregando />}
      {campanhas.isError && <MensagemErro erro={campanhas.error} onTentarNovamente={campanhas.refetch} />}
      {campanhas.data?.length === 0 && <EstadoVazio titulo="Nenhuma campanha criada ainda." />}

      {campanhas.data?.length > 0 && (
        <table className="tabela">
          <thead>
            <tr>
              <th scope="col">Campanha</th>
              <th scope="col">Instituição</th>
              <th scope="col">Período</th>
              <th scope="col">Situação</th>
              <th scope="col">
                <span className="sr-only">Ações</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {campanhas.data.map((c) => (
              <tr key={c.id_campanha}>
                <td data-rotulo="Campanha">
                  <Link to={`/campanhas/${c.id_campanha}`}>
                    <strong>{c.titulo}</strong>
                  </Link>
                </td>
                <td data-rotulo="Instituição">{c.instituicoes?.nome}</td>
                <td data-rotulo="Período">
                  {formatarData(c.data_inicio)} a {formatarData(c.data_fim)}
                </td>
                <td data-rotulo="Situação">
                  <StatusSelo status={c.status} />
                </td>
                <td className="tabela__acoes">
                  <Botao variante="texto" onClick={() => abrirEdicao(c)}>
                    Editar
                  </Botao>
                  <Botao variante="texto-perigo" onClick={() => setExcluindo(c)}>
                    Excluir
                  </Botao>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <Modal aberto={editando !== null} titulo={editando?.id_campanha ? 'Editar campanha' : 'Nova campanha'} onFechar={() => setEditando(null)}>
        <CampanhaForm
          inicial={editando?.id_campanha ? editando : undefined}
          instituicoes={instituicoes.data ?? []}
          salvando={salvar.isPending}
          onSalvar={handleSalvar}
          onCancelar={() => setEditando(null)}
        />
      </Modal>

      <ConfirmarAcao
        aberto={Boolean(excluindo)}
        titulo="Excluir campanha?"
        mensagem={`"${excluindo?.titulo}" será removida. Campanhas que já receberam doações não podem ser excluídas: encerre-as.`}
        textoBotao="Excluir"
        carregando={excluir.isPending}
        onConfirmar={handleExcluir}
        onFechar={() => setExcluindo(null)}
      />
    </>
  )
}

export default CampanhasAdmin
