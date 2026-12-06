import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { queryClient } from '../lib/queryClient'

const AuthContext = createContext(null)

// Guarda a sessão do usuário logado e o perfil dele (admin ou usuario).
export function AuthProvider({ children }) {
  const [sessao, setSessao] = useState(null)
  const [perfil, setPerfil] = useState(null)
  const [carregando, setCarregando] = useState(true)
  const [perfilCarregando, setPerfilCarregando] = useState(false)

  // Busca a linha da tabela "perfis" do usuário logado.
  async function carregarPerfil(userId) {
    if (!userId) {
      setPerfil(null)
      return
    }
    setPerfilCarregando(true)
    const { data } = await supabase
      .from('perfis')
      .select('id_perfil, nome, perfil')
      .eq('user_id', userId)
      .maybeSingle()
    setPerfil(data)
    setPerfilCarregando(false)
  }

  useEffect(() => {
    // 1) Sessão salva no navegador (se a pessoa já tinha entrado antes)
    supabase.auth.getSession().then(async ({ data }) => {
      setSessao(data.session)
      await carregarPerfil(data.session?.user.id)
      setCarregando(false)
    })

    // 2) Fica ouvindo login, logout e renovação de token
    const { data: ouvinte } = supabase.auth.onAuthStateChange((_evento, novaSessao) => {
      setSessao(novaSessao)
      // setTimeout evita chamar o Supabase dentro do próprio callback de auth
      setTimeout(() => carregarPerfil(novaSessao?.user.id), 0)
    })

    return () => ouvinte.subscription.unsubscribe()
  }, [])

  async function entrar(email, senha) {
    const { error } = await supabase.auth.signInWithPassword({ email, password: senha })
    if (error) throw error
  }

  async function cadastrar(nome, email, senha) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password: senha,
      options: { data: { nome } }, // o gatilho do banco usa este nome para criar o perfil
    })
    if (error) throw error
    return { precisaConfirmar: !data.session }
  }

  async function sair() {
    await supabase.auth.signOut()
    queryClient.clear() // limpa o cache para o próximo usuário não ver dados antigos
  }

  const valor = {
    sessao,
    usuario: sessao?.user ?? null,
    perfil,
    isAdmin: perfil?.perfil === 'admin',
    carregando,
    perfilCarregando,
    entrar,
    cadastrar,
    sair,
    recarregarPerfil: () => carregarPerfil(sessao?.user.id),
  }

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
}

// Hook próprio: qualquer componente chama useAuth() para saber quem está logado.
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext)
}
