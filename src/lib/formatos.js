// Funções pequenas de formatação usadas em várias telas.

export function formatarData(valor) {
  if (!valor) return '—'
  // Datas "AAAA-MM-DD" vêm sem fuso; tratamos como data local.
  const data = /^\d{4}-\d{2}-\d{2}$/.test(valor) ? new Date(`${valor}T00:00:00`) : new Date(valor)
  return data.toLocaleDateString('pt-BR')
}

export function formatarQuantidade(valor) {
  return Number(valor).toLocaleString('pt-BR', { maximumFractionDigits: 2 })
}

export const STATUS_CAMPANHA = {
  planejada: 'Planejada',
  ativa: 'Ativa',
  encerrada: 'Encerrada',
}

export const STATUS_DOACAO = {
  pendente: 'Aguardando entrega',
  recebida: 'Recebida',
  cancelada: 'Cancelada',
}

// Traduz os erros mais comuns do Supabase para mensagens claras.
export function mensagemDeErro(erro) {
  const texto = erro?.message ?? String(erro ?? '')
  if (texto.includes('Invalid login credentials')) return 'E-mail ou senha incorretos.'
  if (texto.includes('Email not confirmed')) return 'Confirme seu e-mail pelo link que enviamos antes de entrar.'
  if (texto.includes('User already registered')) return 'Já existe uma conta com este e-mail.'
  if (texto.includes('Password should be')) return 'A senha precisa ter pelo menos 6 caracteres.'
  if (texto.toLowerCase().includes('rate limit')) return 'Muitos cadastros em pouco tempo. Aguarde alguns minutos e tente de novo.'
  if (texto.includes('row-level security')) return 'Seu perfil não tem permissão para esta ação.'
  if (texto.includes('duplicate key') && texto.includes('documento')) return 'Já existe uma instituição com este CNPJ.'
  if (texto.includes('violates foreign key') || texto.includes('still referenced'))
    return 'Este registro está ligado a outros dados e não pode ser excluído.'
  if (texto.includes('campanha_datas_validas')) return 'A data de término deve ser igual ou posterior à de início.'
  if (texto.includes('Failed to fetch')) return 'Sem conexão com o servidor. Verifique sua internet.'
  return texto || 'Algo deu errado. Tente novamente.'
}

// Linha em branco da lista de alimentos no formulário de doação.
export const ITEM_VAZIO = { descricao: '', quantidade: '1', validade: '' }
