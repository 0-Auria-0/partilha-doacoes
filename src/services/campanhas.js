import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'

// "instituicoes(nome)" traz o nome da instituição junto (JOIN pela chave estrangeira).
const CAMPOS = '*, instituicoes(id_instituicao, nome, telefone, endereco)'

async function listarCampanhas({ status }) {
  let consulta = supabase.from('campanhas').select(CAMPOS).order('data_inicio', { ascending: false })
  if (status) consulta = consulta.eq('status', status)
  const { data, error } = await consulta
  if (error) throw error
  return data
}

async function buscarCampanha(id) {
  const { data, error } = await supabase.from('campanhas').select(CAMPOS).eq('id_campanha', id).maybeSingle()
  if (error) throw error
  return data
}

async function salvarCampanha({ id_campanha, ...dados }) {
  const consulta = id_campanha
    ? supabase.from('campanhas').update(dados).eq('id_campanha', id_campanha)
    : supabase.from('campanhas').insert(dados)
  const { error } = await consulta
  if (error) throw error
}

async function excluirCampanha(id) {
  const { error } = await supabase.from('campanhas').delete().eq('id_campanha', id)
  if (error) throw error
}

export function useCampanhas(filtros = {}) {
  return useQuery({ queryKey: ['campanhas', filtros], queryFn: () => listarCampanhas(filtros) })
}

export function useCampanha(id) {
  return useQuery({ queryKey: ['campanhas', 'detalhe', id], queryFn: () => buscarCampanha(id), enabled: Boolean(id) })
}

export function useSalvarCampanha() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: salvarCampanha,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['campanhas'] }),
  })
}

export function useExcluirCampanha() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: excluirCampanha,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['campanhas'] }),
  })
}
