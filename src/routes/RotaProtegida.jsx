import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { Carregando } from '../components/ui/Estados'

// Só deixa passar quem está logado. Quem não está vai para /login.
function RotaProtegida() {
  const { usuario, carregando } = useAuth()
  const location = useLocation()

  if (carregando) return <Carregando texto="Verificando sua sessão…" />
  if (!usuario) return <Navigate to="/login" replace state={{ de: location.pathname }} />

  return <Outlet />
}

export default RotaProtegida
