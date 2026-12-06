import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useCampanhas } from '../services/campanhas'
import { Carregando, EstadoVazio, MensagemErro } from '../components/ui/Estados'
import CabecalhoPagina from '../components/ui/CabecalhoPagina'
import CampanhaCard from '../components/CampanhaCard'

const FILTROS = [
  { valor: '', texto: 'Todas' },
  { valor: 'ativa', texto: 'Abertas' },
  { valor: 'encerrada', texto: 'Encerradas' },
]

function Campanhas() {
  // O filtro fica na URL (?status=ativa): recarregar a página mantém a escolha.
  const [params, setParams] = useSearchParams()
  const status = params.get('status') ?? ''
  const [busca, setBusca] = useState('')
  const { data, isLoading, isError, error, refetch } = useCampanhas({ status })

  const termo = busca.trim().toLowerCase()
  const filtradas = (data ?? []).filter(
    (c) => !termo || c.titulo.toLowerCase().includes(termo) || c.instituicoes?.nome?.toLowerCase().includes(termo),
  )

  return (
    <>
      <CabecalhoPagina titulo="Campanhas" descricao="Escolha uma campanha aberta para registrar sua doação." />

      <div className="filtros">
        <div className="abas" role="group" aria-label="Filtrar por situação">
          {FILTROS.map((f) => (
            <button
              key={f.valor}
              type="button"
              className={status === f.valor ? 'ativa' : ''}
              aria-pressed={status === f.valor}
              onClick={() => setParams(f.valor ? { status: f.valor } : {})}
            >
              {f.texto}
            </button>
          ))}
        </div>
        <input
          type="search"
          className="busca"
          placeholder="Buscar por campanha ou instituição"
          aria-label="Buscar campanhas"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
      </div>

      {isLoading && <Carregando texto="Buscando campanhas…" />}
      {isError && <MensagemErro erro={error} onTentarNovamente={refetch} />}
      {data && filtradas.length === 0 && (
        <EstadoVazio titulo="Nenhuma campanha encontrada.">
          <p>Tente outro filtro ou limpe a busca.</p>
        </EstadoVazio>
      )}
      <div className="grade-campanhas">
        {filtradas.map((c) => (
          <CampanhaCard key={c.id_campanha} campanha={c} />
        ))}
      </div>
    </>
  )
}

export default Campanhas
