import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import AppLayout from './layouts/AppLayout'
import RotaProtegida from './routes/RotaProtegida'
import RotaAdmin from './routes/RotaAdmin'
import { Carregando } from './components/ui/Estados'
import Login from './pages/Login'
import Cadastro from './pages/Cadastro'
import Inicio from './pages/Inicio'

// Divisão de código (code splitting): as páginas abaixo só são baixadas
// quando a pessoa entra nelas. O doador nunca baixa o código das telas de admin.
const Campanhas = lazy(() => import('./pages/Campanhas'))
const CampanhaDetalhe = lazy(() => import('./pages/CampanhaDetalhe'))
const NovaDoacao = lazy(() => import('./pages/NovaDoacao'))
const MinhasDoacoes = lazy(() => import('./pages/MinhasDoacoes'))
const EditarDoacao = lazy(() => import('./pages/EditarDoacao'))
const MeuPerfil = lazy(() => import('./pages/MeuPerfil'))
const NaoEncontrada = lazy(() => import('./pages/NaoEncontrada'))
const Instituicoes = lazy(() => import('./pages/admin/Instituicoes'))
const CampanhasAdmin = lazy(() => import('./pages/admin/CampanhasAdmin'))
const DoacoesAdmin = lazy(() => import('./pages/admin/DoacoesAdmin'))
const Usuarios = lazy(() => import('./pages/admin/Usuarios'))

// Mapa de rotas da aplicação.
// Públicas: /login e /cadastro.
// Protegidas (precisa estar logado): todas dentro de <RotaProtegida>.
// Só admin: as que começam com /admin, dentro de <RotaAdmin>.
function App() {
  return (
    <Suspense fallback={<Carregando texto="Abrindo a página…" />}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/cadastro" element={<Cadastro />} />

        <Route element={<RotaProtegida />}>
          <Route element={<AppLayout />}>
            <Route index element={<Inicio />} />
            <Route path="campanhas" element={<Campanhas />} />
            <Route path="campanhas/:id" element={<CampanhaDetalhe />} />
            <Route path="campanhas/:id/doar" element={<NovaDoacao />} />
            <Route path="minhas-doacoes" element={<MinhasDoacoes />} />
            <Route path="minhas-doacoes/:id/editar" element={<EditarDoacao />} />
            <Route path="perfil" element={<MeuPerfil />} />

            <Route path="admin" element={<RotaAdmin />}>
              <Route path="campanhas" element={<CampanhasAdmin />} />
              <Route path="instituicoes" element={<Instituicoes />} />
              <Route path="doacoes" element={<DoacoesAdmin />} />
              <Route path="usuarios" element={<Usuarios />} />
            </Route>

            <Route path="*" element={<NaoEncontrada />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  )
}

export default App
