import { useAuth } from '../../contexts/AuthContext'
import { useAlterarPerfil, usePerfis } from '../../services/perfis'
import { useToast } from '../../contexts/ToastContext'
import { formatarData, mensagemDeErro } from '../../lib/formatos'
import { Carregando, MensagemErro } from '../../components/ui/Estados'
import CabecalhoPagina from '../../components/ui/CabecalhoPagina'
import Botao from '../../components/ui/Botao'

function Usuarios() {
  const { perfil: eu } = useAuth()
  const { data, isLoading, isError, error, refetch } = usePerfis()
  const alterar = useAlterarPerfil()
  const toast = useToast()

  async function trocarPerfil(p) {
    const novo = p.perfil === 'admin' ? 'usuario' : 'admin'
    try {
      await alterar.mutateAsync({ id_perfil: p.id_perfil, perfil: novo })
      toast.sucesso(`${p.nome} agora é ${novo === 'admin' ? 'administrador' : 'doador'}.`)
    } catch (e) {
      toast.erro(mensagemDeErro(e))
    }
  }

  return (
    <>
      <CabecalhoPagina titulo="Usuários" descricao="Defina quem pode administrar a plataforma." />
      {isLoading && <Carregando />}
      {isError && <MensagemErro erro={error} onTentarNovamente={refetch} />}
      {data && (
        <table className="tabela">
          <thead>
            <tr>
              <th scope="col">Nome</th>
              <th scope="col">Perfil</th>
              <th scope="col">Cadastro</th>
              <th scope="col">
                <span className="sr-only">Ações</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {data.map((p) => (
              <tr key={p.id_perfil}>
                <td data-rotulo="Nome">
                  <strong>{p.nome}</strong>
                  {p.id_perfil === eu?.id_perfil && <small className="tabela__sub">Você</small>}
                </td>
                <td data-rotulo="Perfil">
                  <span className={`selo ${p.perfil === 'admin' ? 'selo--admin' : 'selo--usuario'}`}>
                    {p.perfil === 'admin' ? 'Administrador' : 'Doador'}
                  </span>
                </td>
                <td data-rotulo="Cadastro">{formatarData(p.created_at)}</td>
                <td className="tabela__acoes">
                  {/* O admin não pode tirar o próprio acesso, para não ficar sem nenhum admin. */}
                  {p.id_perfil !== eu?.id_perfil && (
                    <Botao variante="texto" disabled={alterar.isPending} onClick={() => trocarPerfil(p)}>
                      {p.perfil === 'admin' ? 'Tornar doador' : 'Tornar administrador'}
                    </Botao>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  )
}

export default Usuarios
