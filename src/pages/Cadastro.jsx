import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'
import { mensagemDeErro } from '../lib/formatos'
import Campo from '../components/ui/Campo'
import Botao from '../components/ui/Botao'
import TelaAcesso from '../components/TelaAcesso'

// Validação simples no front (o Supabase valida de novo no servidor).
function validar({ nome, email, senha, confirmacao }) {
  const erros = {}
  if (nome.trim().length < 3) erros.nome = 'Informe seu nome completo.'
  if (!/^\S+@\S+\.\S+$/.test(email)) erros.email = 'Informe um e-mail válido.'
  if (senha.length < 6) erros.senha = 'A senha precisa ter pelo menos 6 caracteres.'
  if (confirmacao !== senha) erros.confirmacao = 'As senhas não são iguais.'
  return erros
}

function Cadastro() {
  const { usuario, cadastrar } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [form, setForm] = useState({ nome: '', email: '', senha: '', confirmacao: '' })
  const [erros, setErros] = useState({})
  const [erroGeral, setErroGeral] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [aguardandoConfirmacao, setAguardandoConfirmacao] = useState(false)

  if (usuario) return <Navigate to="/" replace />

  function handleChange(evento) {
    setForm({ ...form, [evento.target.name]: evento.target.value })
  }

  async function handleSubmit(evento) {
    evento.preventDefault()
    const novosErros = validar(form)
    setErros(novosErros)
    setErroGeral('')
    if (Object.keys(novosErros).length > 0) return

    setEnviando(true)
    try {
      const { precisaConfirmar } = await cadastrar(form.nome.trim(), form.email, form.senha)
      if (precisaConfirmar) {
        setAguardandoConfirmacao(true)
      } else {
        toast.sucesso('Conta criada. Bem-vinda(o) ao Partilha!')
        navigate('/')
      }
    } catch (e) {
      setErroGeral(mensagemDeErro(e))
    } finally {
      setEnviando(false)
    }
  }

  if (aguardandoConfirmacao) {
    return (
      <TelaAcesso>
        <h1>Confira seu e-mail</h1>
        <p className="acesso__sub">
          Enviamos um link de confirmação para <strong>{form.email}</strong>. Depois de confirmar, é só entrar.
        </p>
        <Link className="botao botao--primario" to="/login">
          Ir para o login
        </Link>
      </TelaAcesso>
    )
  }

  return (
    <TelaAcesso>
      <h1>Criar conta</h1>
      <p className="acesso__sub">Com a conta você registra doações e acompanha cada entrega.</p>
      <form onSubmit={handleSubmit} noValidate className="form">
        <Campo rotulo="Nome completo" name="nome" autoComplete="name" value={form.nome} erro={erros.nome} onChange={handleChange} />
        <Campo rotulo="E-mail" type="email" name="email" autoComplete="email" value={form.email} erro={erros.email} onChange={handleChange} />
        <Campo
          rotulo="Senha"
          type="password"
          name="senha"
          autoComplete="new-password"
          value={form.senha}
          erro={erros.senha}
          dica="Mínimo de 6 caracteres."
          onChange={handleChange}
        />
        <Campo
          rotulo="Confirme a senha"
          type="password"
          name="confirmacao"
          autoComplete="new-password"
          value={form.confirmacao}
          erro={erros.confirmacao}
          onChange={handleChange}
        />
        {erroGeral && (
          <p className="alerta alerta--erro" role="alert">
            {erroGeral}
          </p>
        )}
        <Botao type="submit" carregando={enviando} textoCarregando="Criando conta…">
          Criar conta
        </Botao>
      </form>
      <p className="acesso__troca">
        Já tem conta? <Link to="/login">Entrar</Link>
      </p>
    </TelaAcesso>
  )
}

export default Cadastro
