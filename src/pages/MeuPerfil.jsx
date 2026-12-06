import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'
import { useAtualizarNome } from '../services/perfis'
import { mensagemDeErro } from '../lib/formatos'
import { Carregando } from '../components/ui/Estados'
import CabecalhoPagina from '../components/ui/CabecalhoPagina'
import Campo from '../components/ui/Campo'
import Botao from '../components/ui/Botao'

// O formulário só aparece depois que o perfil chega,
// assim o useState já começa com o nome atual.
function FormularioPerfil({ perfil, email, isAdmin, onSalvo }) {
  const toast = useToast()
  const atualizar = useAtualizarNome()
  const [nome, setNome] = useState(perfil.nome)
  const [erro, setErro] = useState('')

  async function handleSubmit(evento) {
    evento.preventDefault()
    const limpo = nome.trim()
    if (limpo.length < 3) {
      setErro('Informe um nome com pelo menos 3 letras.')
      return
    }
    setErro('')
    try {
      await atualizar.mutateAsync({ id_perfil: perfil.id_perfil, nome: limpo })
      await onSalvo() // recarrega o perfil para o nome novo aparecer no topo
      toast.sucesso('Nome atualizado.')
    } catch (e) {
      toast.erro(mensagemDeErro(e))
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="form form--perfil">
      <Campo rotulo="Nome" value={nome} erro={erro} autoComplete="name" onChange={(e) => setNome(e.target.value)} />
      <Campo rotulo="E-mail" value={email} disabled dica="O e-mail é o seu login e não pode ser trocado aqui." />
      <Campo
        rotulo="Perfil"
        value={isAdmin ? 'Administrador' : 'Doador'}
        disabled
        dica="Só um administrador pode mudar o tipo de perfil."
      />
      <div className="form__acoes">
        <Botao type="submit" carregando={atualizar.isPending} textoCarregando="Salvando…" disabled={nome.trim() === perfil.nome}>
          Salvar nome
        </Botao>
      </div>
    </form>
  )
}

function MeuPerfil() {
  const { perfil, usuario, isAdmin, recarregarPerfil } = useAuth()

  return (
    <>
      <CabecalhoPagina titulo="Meu perfil" descricao="Seu nome aparece no topo da página e nas doações que você registra." />
      {!perfil ? (
        <Carregando texto="Carregando seu perfil…" />
      ) : (
        <FormularioPerfil perfil={perfil} email={usuario?.email ?? ''} isAdmin={isAdmin} onSalvo={recarregarPerfil} />
      )}
    </>
  )
}

export default MeuPerfil
