import { useState } from 'react'
import { useExcluirInstituicao, useInstituicoes, useSalvarInstituicao } from '../../services/instituicoes'
import { useToast } from '../../contexts/ToastContext'
import { mensagemDeErro } from '../../lib/formatos'
import { Carregando, EstadoVazio, MensagemErro } from '../../components/ui/Estados'
import CabecalhoPagina from '../../components/ui/CabecalhoPagina'
import Botao from '../../components/ui/Botao'
import Modal from '../../components/ui/Modal'
import ConfirmarAcao from '../../components/ui/ConfirmarAcao'
import InstituicaoForm from '../../components/InstituicaoForm'

function Instituicoes() {
  const { data, isLoading, isError, error, refetch } = useInstituicoes()
  const salvar = useSalvarInstituicao()
  const excluir = useExcluirInstituicao()
  const toast = useToast()
  // editando: null = modal fechado; {} = nova; objeto = editar existente
  const [editando, setEditando] = useState(null)
  const [excluindo, setExcluindo] = useState(null)

  async function handleSalvar(dados) {
    try {
      await salvar.mutateAsync(dados)
      toast.sucesso(dados.id_instituicao ? 'Instituição atualizada.' : 'Instituição cadastrada.')
      setEditando(null)
    } catch (e) {
      toast.erro(mensagemDeErro(e))
    }
  }

  async function handleExcluir() {
    try {
      await excluir.mutateAsync(excluindo.id_instituicao)
      toast.sucesso('Instituição excluída.')
    } catch (e) {
      toast.erro(mensagemDeErro(e))
    } finally {
      setExcluindo(null)
    }
  }

  return (
    <>
      <CabecalhoPagina titulo="Instituições" descricao="Quem recebe os alimentos arrecadados.">
        <Botao onClick={() => setEditando({})}>Cadastrar instituição</Botao>
      </CabecalhoPagina>

      {isLoading && <Carregando />}
      {isError && <MensagemErro erro={error} onTentarNovamente={refetch} />}
      {data?.length === 0 && <EstadoVazio titulo="Nenhuma instituição cadastrada ainda." />}

      {data?.length > 0 && (
        <table className="tabela">
          <thead>
            <tr>
              <th scope="col">Nome</th>
              <th scope="col">CNPJ</th>
              <th scope="col">Contato</th>
              <th scope="col">Situação</th>
              <th scope="col">
                <span className="sr-only">Ações</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {data.map((inst) => (
              <tr key={inst.id_instituicao}>
                <td data-rotulo="Nome">
                  <strong>{inst.nome}</strong>
                  {inst.endereco && <small className="tabela__sub">{inst.endereco}</small>}
                </td>
                <td data-rotulo="CNPJ">{inst.documento}</td>
                <td data-rotulo="Contato">{inst.telefone ?? '—'}</td>
                <td data-rotulo="Situação">
                  <span className={`selo ${inst.ativo ? 'selo--ativa' : 'selo--encerrada'}`}>{inst.ativo ? 'Ativa' : 'Inativa'}</span>
                </td>
                <td className="tabela__acoes">
                  <Botao variante="texto" onClick={() => setEditando(inst)}>
                    Editar
                  </Botao>
                  <Botao variante="texto-perigo" onClick={() => setExcluindo(inst)}>
                    Excluir
                  </Botao>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <Modal
        aberto={editando !== null}
        titulo={editando?.id_instituicao ? 'Editar instituição' : 'Nova instituição'}
        onFechar={() => setEditando(null)}
      >
        <InstituicaoForm
          inicial={editando?.id_instituicao ? editando : undefined}
          salvando={salvar.isPending}
          onSalvar={handleSalvar}
          onCancelar={() => setEditando(null)}
        />
      </Modal>

      <ConfirmarAcao
        aberto={Boolean(excluindo)}
        titulo="Excluir instituição?"
        mensagem={`"${excluindo?.nome}" será removida. Se ela tiver campanhas, a exclusão será bloqueada: nesse caso, marque como inativa.`}
        textoBotao="Excluir"
        carregando={excluir.isPending}
        onConfirmar={handleExcluir}
        onFechar={() => setExcluindo(null)}
      />
    </>
  )
}

export default Instituicoes
