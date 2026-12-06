import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'

async function listarPerfis() {
  const { data, error } = await supabase.from('perfis').select('*').order('created_at')
  if (error) throw error
  return data
}

async function alterarPerfil({ id_perfil, perfil }) {
  const { error } = await supabase.from('perfis').update({ perfil }).eq('id_perfil', id_perfil)
  if (error) throw error
}

// Qualquer pessoa logada pode trocar o PRÓPRIO nome (o RLS garante isso).
async function atualizarNome({ id_perfil, nome }) {
  const { error } = await supabase.from('perfis').update({ nome }).eq('id_perfil', id_perfil)
  if (error) throw error
}

export function useAtualizarNome() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: atualizarNome,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['perfis'] })
      queryClient.invalidateQueries({ queryKey: ['doacoes'] })
    },
  })
}

export function usePerfis() {
  return useQuery({ queryKey: ['perfis'], queryFn: listarPerfis })
}

export function useAlterarPerfil() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: alterarPerfil,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['perfis'] }),
  })
}
