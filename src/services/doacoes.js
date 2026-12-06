import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'

const CAMPOS = `
  *,
  campanhas ( id_campanha, titulo, instituicoes ( nome ) ),
  perfis ( nome ),
  itens_doacoes ( id_item_doacao, descricao, quantidade, validade )
`

// O RLS do banco decide o que volta: o usuário comum recebe só as próprias
// doações; o admin recebe todas. A mesma consulta serve para os dois perfis.
async function listarDoacoes({ status }) {
  let consulta = supabase.from('doacoes').select(CAMPOS).order('data_doacao', { ascending: false })
  if (status) consulta = consulta.eq('status', status)
  const { data, error } = await consulta
  if (error) throw error
  return data
}

// Cria a doação (cabeçalho) e depois os itens.
async function registrarDoacao({ id_campanha, itens }) {
  const { data: doacao, error } = await supabase
    .from('doacoes')
    .insert({ id_campanha })
    .select('id_doacao')
    .single()
  if (error) throw error

  const linhas = itens.map((item) => ({
    id_doacao: doacao.id_doacao,
    descricao: item.descricao.trim(),
    quantidade: Number(item.quantidade),
    validade: item.validade || null,
  }))
  const { error: erroItens } = await supabase.from('itens_doacoes').insert(linhas)
  if (erroItens) {
    // Se os itens falharem, desfaz a doação para não ficar uma doação vazia.
    await supabase.from('doacoes').delete().eq('id_doacao', doacao.id_doacao)
    throw erroItens
  }
  return doacao
}

async function buscarDoacao(id) {
  const { data, error } = await supabase.from('doacoes').select(CAMPOS).eq('id_doacao', id).maybeSingle()
  if (error) throw error
  return data
}

// Edição do doador: troca a lista de itens de uma doação pendente.
// Primeiro grava os itens novos e só depois apaga os antigos:
// se a gravação falhar, a doação continua com os itens de antes.
async function editarItens({ id_doacao, itensAntigos, itens }) {
  const linhas = itens.map((item) => ({
    id_doacao,
    descricao: item.descricao.trim(),
    quantidade: Number(item.quantidade),
    validade: item.validade || null,
  }))
  const { error } = await supabase.from('itens_doacoes').insert(linhas)
  if (error) throw error

  const ids = itensAntigos.map((item) => item.id_item_doacao)
  if (ids.length > 0) {
    const { error: erroExcluir } = await supabase.from('itens_doacoes').delete().in('id_item_doacao', ids)
    if (erroExcluir) throw erroExcluir
  }
}

async function alterarStatus({ id_doacao, status }) {
  const { error } = await supabase.from('doacoes').update({ status }).eq('id_doacao', id_doacao)
  if (error) throw error
}

export function useDoacoes(filtros = {}) {
  return useQuery({ queryKey: ['doacoes', filtros], queryFn: () => listarDoacoes(filtros) })
}

export function useDoacao(id) {
  return useQuery({ queryKey: ['doacoes', 'detalhe', id], queryFn: () => buscarDoacao(id), enabled: Boolean(id) })
}

export function useEditarDoacao() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: editarItens,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['doacoes'] }),
  })
}

export function useRegistrarDoacao() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: registrarDoacao,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doacoes'] })
      queryClient.invalidateQueries({ queryKey: ['resumo'] })
    },
  })
}

export function useAlterarStatusDoacao() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: alterarStatus,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doacoes'] })
      queryClient.invalidateQueries({ queryKey: ['resumo'] })
    },
  })
}
