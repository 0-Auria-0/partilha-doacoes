import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import Logo from '../components/Logo'

// Menu muda conforme o perfil: o admin enxerga as telas de gestão.
const MENU_USUARIO = [
  { para: '/', texto: 'Início', fim: true },
  { para: '/campanhas', texto: 'Campanhas' },
  { para: '/minhas-doacoes', texto: 'Minhas doações' },
]

const MENU_ADMIN = [
  { para: '/', texto: 'Painel', fim: true },
  { para: '/admin/campanhas', texto: 'Campanhas' },
  { para: '/admin/instituicoes', texto: 'Instituições' },
  { para: '/admin/doacoes', texto: 'Doações' },
  { para: '/admin/usuarios', texto: 'Usuários' },
]

function AppLayout() {
  const { perfil, isAdmin, sair } = useAuth()
  const [menuAberto, setMenuAberto] = useState(false)
  const navigate = useNavigate()
  const itens = isAdmin ? MENU_ADMIN : MENU_USUARIO

  async function handleSair() {
    await sair()
    navigate('/login')
  }

  return (
    <div className="app">
      <header className="topo">
        <div className="topo__linha">
          <Logo />
          <button
            type="button"
            className="topo__hamburguer"
            aria-expanded={menuAberto}
            aria-controls="menu-principal"
            onClick={() => setMenuAberto((aberto) => !aberto)}
          >
            {menuAberto ? 'Fechar' : 'Menu'}
          </button>
          <nav id="menu-principal" className={`topo__menu ${menuAberto ? 'topo__menu--aberto' : ''}`}>
            {itens.map((item) => (
              <NavLink key={item.para} to={item.para} end={item.fim} onClick={() => setMenuAberto(false)}>
                {item.texto}
              </NavLink>
            ))}
            <div className="topo__usuario">
              <NavLink to="/perfil" className="topo__perfil" onClick={() => setMenuAberto(false)} title="Meu perfil">
                {perfil?.nome ?? '…'}
                <small>{isAdmin ? 'Administrador' : 'Doador'} · editar</small>
              </NavLink>
              <button type="button" className="link-sair" onClick={handleSair}>
                Sair
              </button>
            </div>
          </nav>
        </div>
      </header>

      <main className="conteudo">
        <Outlet />
      </main>

      <footer className="rodape">Partilha: alimento que chega a quem precisa.</footer>
    </div>
  )
}

export default AppLayout
