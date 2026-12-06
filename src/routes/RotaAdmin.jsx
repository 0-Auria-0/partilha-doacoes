import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { Carregando } from '../components/ui/Estados'

// Só deixa passar o perfil admin. Isso controla a TELA;
// quem protege os dados de verdade são as políticas RLS no Supabase.
function RotaAdmin() {
  const { perfil, isAdmin, perfilCarregando } = useAuth()

  // Espera o perfil chegar; se não vier (erro ou sem perfil), trata como não-admin.
  if (!perfil && perfilCarregando) return <Carregando texto="Carregando seu perfil…" />
  if (!isAdmin) return <Navigate to="/" replace />

  return <Outlet />
}

export default RotaAdmin
