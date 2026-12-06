import { useState } from 'react'
import Campo from './ui/Campo'
import Botao from './ui/Botao'

const VAZIO = { nome: '', documento: '', telefone: '', endereco: '', ativo: true }

// Formulário de instituição. Serve para criar (sem "inicial") e editar (com "inicial").
function InstituicaoForm({ inicial, salvando, onSalvar, onCancelar }) {
  const [form, setForm] = useState(inicial ?? VAZIO)
  const [erros, setErros] = useState({})

  function handleChange(evento) {
    const { name, value, type, checked } = evento.target
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value })
  }

  function handleSubmit(evento) {
    evento.preventDefault()
    const novosErros = {}
    if (form.nome.trim().length < 3) novosErros.nome = 'Informe o nome da instituição.'
    if (form.documento.replace(/\D/g, '').length !== 14) novosErros.documento = 'O CNPJ precisa ter 14 números.'
    setErros(novosErros)
    if (Object.keys(novosErros).length > 0) return

    onSalvar({
      id_instituicao: form.id_instituicao,
      nome: form.nome.trim(),
      documento: form.documento.trim(),
      telefone: form.telefone?.trim() || null,
      endereco: form.endereco?.trim() || null,
      ativo: form.ativo,
    })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="form">
      <Campo rotulo="Nome" name="nome" value={form.nome} erro={erros.nome} onChange={handleChange} />
      <Campo
        rotulo="CNPJ"
        name="documento"
        placeholder="00.000.000/0000-00"
        value={form.documento}
        erro={erros.documento}
        onChange={handleChange}
      />
      <Campo rotulo="Telefone" name="telefone" type="tel" value={form.telefone ?? ''} onChange={handleChange} />
      <Campo rotulo="Endereço de entrega" name="endereco" como="textarea" rows={2} value={form.endereco ?? ''} onChange={handleChange} />
      <label className="checkbox">
        <input type="checkbox" name="ativo" checked={form.ativo} onChange={handleChange} />
        Instituição ativa (aparece para os doadores)
      </label>
      <div className="form__acoes">
        <Botao type="button" variante="secundario" onClick={onCancelar}>
          Cancelar
        </Botao>
        <Botao type="submit" carregando={salvando} textoCarregando="Salvando…">
          Salvar instituição
        </Botao>
      </div>
    </form>
  )
}

export default InstituicaoForm
