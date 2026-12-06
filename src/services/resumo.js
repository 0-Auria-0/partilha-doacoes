import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'

// Conta registros sem baixar as linhas (head: true + count: 'exact').
async function contar(tabela, filtro) {
  let consulta = supabase.from(tabela).select('*', { count: 'exact', head: true })
  if (filtro) consulta = filtro(consulta)
  const { count, error } = await consulta
  if (error) throw error
  return count ?? 0
}

// Números da página inicial. Como o RLS filtra por perfil, o usuário comum
// recebe a contagem das próprias doações e o admin recebe a de todas.
async function buscarResumo() {
  const [campanhasAtivas, pendentes, recebidas, instituicoes] = await Promise.all([
    contar('campanhas', (c) => c.eq('status', 'ativa')),
    contar('doacoes', (c) => c.eq('status', 'pendente')),
    contar('doacoes', (c) => c.eq('status', 'recebida')),
    contar('instituicoes', (c) => c.eq('ativo', true)),
  ])
  return { campanhasAtivas, pendentes, recebidas, instituicoes }
}

export function useResumo() {
  return useQuery({ queryKey: ['resumo'], queryFn: buscarResumo })
}
