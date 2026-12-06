// Regras compartilhadas pelos formulários de doação (nova e edição).
// O banco aplica as mesmas regras de novo, no servidor.

export function hojeISO() {
  const agora = new Date()
  agora.setMinutes(agora.getMinutes() - agora.getTimezoneOffset()) // data local, não UTC
  return agora.toISOString().slice(0, 10)
}

export function validarItens(itens) {
  const erros = {}
  const hoje = hojeISO()
  itens.forEach((item, i) => {
    if (item.descricao.trim().length < 2) erros[`${i}.descricao`] = 'Diga qual é o alimento.'
    if (!(Number(item.quantidade) > 0)) erros[`${i}.quantidade`] = 'Use um número maior que zero.'
    if (item.validade && item.validade < hoje) erros[`${i}.validade`] = 'Este alimento já venceu.'
  })
  return erros
}

// Uma campanha só recebe doações se estiver ativa e dentro do período.
export function campanhaRecebeDoacoes(campanha) {
  if (!campanha || campanha.status !== 'ativa') return false
  const hoje = hojeISO()
  return campanha.data_inicio <= hoje && hoje <= campanha.data_fim
}
