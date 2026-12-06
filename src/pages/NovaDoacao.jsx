import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useCampanha } from '../services/campanhas'
import { useRegistrarDoacao } from '../services/doacoes'
import { useToast } from '../contexts/ToastContext'
import { mensagemDeErro } from '../lib/formatos'
import { Carregando, MensagemErro } from '../components/ui/Estados'
import CabecalhoPagina from '../components/ui/CabecalhoPagina'
import Botao from '../components/ui/Botao'
import ItensDoacaoForm from '../components/ItensDoacaoForm'
import { ITEM_VAZIO } from '../lib/formatos'
import { campanhaRecebeDoacoes, validarItens } from '../lib/validacoes'

function NovaDoacao() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const campanha = useCampanha(id)
  const registrar = useRegistrarDoacao()
  const [itens, setItens] = useState([{ ...ITEM_VAZIO }])
  const [erros, setErros] = useState({})

  async function handleSubmit(evento) {
    evento.preventDefault()
    const novosErros = validarItens(itens)
    setErros(novosErros)
    if (Object.keys(novosErros).length > 0) return

    try {
      await registrar.mutateAsync({ id_campanha: Number(id), itens })
      toast.sucesso('Doação registrada. Leve os alimentos ao local de entrega.')
      navigate('/minhas-doacoes')
    } catch (e) {
      toast.erro(mensagemDeErro(e))
    }
  }

  if (campanha.isLoading) return <Carregando />
  if (campanha.isError) return <MensagemErro erro={campanha.error} onTentarNovamente={campanha.refetch} />
  if (!campanhaRecebeDoacoes(campanha.data)) {
    return (
      <p className="alerta">
        Esta campanha não está recebendo doações. <Link to="/campanhas">Ver campanhas abertas</Link>
      </p>
    )
  }

  return (
    <>
      <Link to={`/campanhas/${id}`} className="voltar">
        Voltar para a campanha
      </Link>
      <CabecalhoPagina
        titulo="Registrar doação"
        descricao={`${campanha.data.titulo} · entrega em ${campanha.data.instituicoes?.nome ?? 'instituição responsável'}`}
      />
      <form onSubmit={handleSubmit} noValidate className="form form--largo">
        <ItensDoacaoForm itens={itens} erros={erros} onChange={setItens} />
        <div className="form__acoes">
          <Link to={`/campanhas/${id}`} className="botao botao--secundario">
            Desistir
          </Link>
          <Botao type="submit" variante="destaque" carregando={registrar.isPending} textoCarregando="Registrando…">
            Registrar doação
          </Botao>
        </div>
      </form>
    </>
  )
}

export default NovaDoacao
