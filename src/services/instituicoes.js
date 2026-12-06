import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'

// ---- Funções que falam com o Supabase ----

async function listarInstituicoes() {
  const { data, error } = await supabase.from('instituicoes').select('*').order('nome')
  if (error) throw error
  return data
}

async function salvarInstituicao({ id_instituicao, ...dados }) {
  const consulta = id_instituicao
    ? supabase.from('instituicoes').update(dados).eq('id_instituicao', id_instituicao)
    : supabase.from('instituicoes').insert(dados)
  const { error } = await consulta
  if (error) throw error
}

async function excluirInstituicao(id) {
  const { error } = await supabase.from('instituicoes').delete().eq('id_instituicao', id)
  if (error) throw error
}

// ---- Hooks do TanStack Query usados pelas páginas ----

export function useInstituicoes() {
  return useQuery({ queryKey: ['instituicoes'], queryFn: listarInstituicoes })
}

export function useSalvarInstituicao() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: salvarInstituicao,
    // Depois de gravar, marca a lista como desatualizada para buscar de novo.
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['instituicoes'] })
      queryClient.invalidateQueries({ queryKey: ['campanhas'] })
    },
  })
}

export function useExcluirInstituicao() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: excluirInstituicao,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['instituicoes'] }),
  })
}
