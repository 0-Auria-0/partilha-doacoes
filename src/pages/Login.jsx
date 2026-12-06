import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'
import { mensagemDeErro } from '../lib/formatos'
import { supabaseConfigurado } from '../lib/supabase'
import Campo from '../components/ui/Campo'
import Botao from '../components/ui/Botao'
import TelaAcesso from '../components/TelaAcesso'

function Login() {
  const { usuario, entrar } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', senha: '' })
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  if (usuario) return <Navigate to="/" replace />

  // Um único handler para todos os campos, usando o atributo "name".
  function handleChange(evento) {
    setForm({ ...form, [evento.target.name]: evento.target.value })
  }

  async function handleSubmit(evento) {
    evento.preventDefault()
    setErro('')
    if (!form.email || !form.senha) {
      setErro('Preencha e-mail e senha.')
      return
    }
    setEnviando(true)
    try {
      await entrar(form.email, form.senha)
      toast.sucesso('Que bom ter você de volta!')
      navigate(location.state?.de ?? '/', { replace: true })
    } catch (e) {
      setErro(mensagemDeErro(e))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <TelaAcesso>
      <h1>Entrar</h1>
      <p className="acesso__sub">Acompanhe suas doações e as campanhas abertas na cidade.</p>

      {!supabaseConfigurado && (
        <p className="alerta alerta--erro">
          O Supabase não está configurado. Crie o arquivo <code>.env</code> a partir do <code>.env.example</code>.
        </p>
      )}

      <form onSubmit={handleSubmit} noValidate className="form">
        <Campo rotulo="E-mail" type="email" name="email" autoComplete="email" value={form.email} onChange={handleChange} />
        <Campo
          rotulo="Senha"
          type="password"
          name="senha"
          autoComplete="current-password"
          value={form.senha}
          onChange={handleChange}
        />
        {erro && (
          <p className="alerta alerta--erro" role="alert">
            {erro}
          </p>
        )}
        <Botao type="submit" carregando={enviando} textoCarregando="Entrando…">
          Entrar
        </Botao>
      </form>

      <p className="acesso__troca">
        Ainda não tem conta? <Link to="/cadastro">Criar conta</Link>
      </p>
    </TelaAcesso>
  )
}

export default Login
