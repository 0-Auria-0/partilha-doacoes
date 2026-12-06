import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useDoacao, useEditarDoacao } from '../services/doacoes'
import { useToast } from '../contexts/ToastContext'
import { mensagemDeErro } from '../lib/formatos'
import { validarItens } from '../lib/validacoes'
import { Carregando, MensagemErro } from '../components/ui/Estados'
import CabecalhoPagina from '../components/ui/CabecalhoPagina'
import Botao from '../components/ui/Botao'
import ItensDoacaoForm from '../components/ItensDoacaoForm'

// Converte os itens que vêm do banco para o formato do formulário.
function paraFormulario(itens) {
  return itens.map((item) => ({
    descricao: item.descricao,
    quantidade: String(item.quantidade),
    validade: item.validade ?? '',
  }))
}

// O formulário só é montado depois que a doação chega,
// assim o useState começa já com os itens dela.
function FormularioEdicao({ doacao }) {
  const navigate = useNavigate()
  const toast = useToast()
  const editar = useEditarDoacao()
  const [itens, setItens] = useState(() => paraFormulario(doacao.itens_doacoes ?? []))
  const [erros, setErros] = useState({})

  async function handleSubmit(evento) {
    evento.preventDefault()
    const novosErros = validarItens(itens)
    setErros(novosErros)
    if (Object.keys(novosErros).length > 0) return

    try {
      await editar.mutateAsync({ id_doacao: doacao.id_doacao, itensAntigos: doacao.itens_doacoes ?? [], itens })
      toast.sucesso('Itens da doação atualizados.')
      navigate('/minhas-doacoes')
    } catch (e) {
      toast.erro(mensagemDeErro(e))
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="form form--largo">
      <ItensDoacaoForm itens={itens} erros={erros} onChange={setItens} />
      <div className="form__acoes">
        <Link to="/minhas-doacoes" className="botao botao--secundario">
          Descartar alterações
        </Link>
        <Botao type="submit" carregando={editar.isPending} textoCarregando="Salvando…">
          Salvar itens
        </Botao>
      </div>
    </form>
  )
}

function EditarDoacao() {
  const { id } = useParams()
  const { data: doacao, isLoading, isError, error, refetch } = useDoacao(id)

  if (isLoading) return <Carregando />
  if (isError) return <MensagemErro erro={error} onTentarNovamente={refetch} />
  if (!doacao || doacao.status !== 'pendente') {
    return (
      <p className="alerta">
        Só é possível editar doações que ainda aguardam entrega. <Link to="/minhas-doacoes">Voltar para minhas doações</Link>
      </p>
    )
  }

  return (
    <>
      <Link to="/minhas-doacoes" className="voltar">
        Voltar para minhas doações
      </Link>
      <CabecalhoPagina
        titulo={`Editar doação nº ${String(doacao.id_doacao).padStart(4, '0')}`}
        descricao={`${doacao.campanhas?.titulo ?? 'Campanha'}: ajuste os alimentos antes da entrega.`}
      />
      <FormularioEdicao doacao={doacao} />
    </>
  )
}

export default EditarDoacao
