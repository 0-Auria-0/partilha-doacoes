import { useState } from 'react'
import Campo from './ui/Campo'
import Botao from './ui/Botao'
import { STATUS_CAMPANHA } from '../lib/formatos'

const VAZIO = { id_instituicao: '', titulo: '', descricao: '', data_inicio: '', data_fim: '', status: 'ativa' }

// Recebe a lista de instituições por props para montar o <select>.
function CampanhaForm({ inicial, instituicoes, salvando, onSalvar, onCancelar }) {
  const [form, setForm] = useState(inicial ?? VAZIO)
  const [erros, setErros] = useState({})

  function handleChange(evento) {
    setForm({ ...form, [evento.target.name]: evento.target.value })
  }

  function handleSubmit(evento) {
    evento.preventDefault()
    const novosErros = {}
    if (!form.id_instituicao) novosErros.id_instituicao = 'Escolha a instituição.'
    if (form.titulo.trim().length < 3) novosErros.titulo = 'Dê um título à campanha.'
    if (!form.data_inicio) novosErros.data_inicio = 'Informe o início.'
    if (!form.data_fim) novosErros.data_fim = 'Informe o término.'
    if (form.data_inicio && form.data_fim && form.data_fim < form.data_inicio)
      novosErros.data_fim = 'O término deve ser depois do início.'
    setErros(novosErros)
    if (Object.keys(novosErros).length > 0) return

    onSalvar({
      id_campanha: form.id_campanha,
      id_instituicao: Number(form.id_instituicao),
      titulo: form.titulo.trim(),
      descricao: form.descricao?.trim() || null,
      data_inicio: form.data_inicio,
      data_fim: form.data_fim,
      status: form.status,
    })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="form">
      <Campo rotulo="Instituição" como="select" name="id_instituicao" value={form.id_instituicao} erro={erros.id_instituicao} onChange={handleChange}>
        <option value="">Selecione…</option>
        {instituicoes.map((inst) => (
          <option key={inst.id_instituicao} value={inst.id_instituicao}>
            {inst.nome}
            {!inst.ativo && ' (inativa)'}
          </option>
        ))}
      </Campo>
      <Campo rotulo="Título" name="titulo" value={form.titulo} erro={erros.titulo} onChange={handleChange} />
      <Campo rotulo="Descrição" como="textarea" rows={3} name="descricao" value={form.descricao ?? ''} onChange={handleChange} />
      <div className="form__dupla">
        <Campo rotulo="Início" type="date" name="data_inicio" value={form.data_inicio} erro={erros.data_inicio} onChange={handleChange} />
        <Campo rotulo="Término" type="date" name="data_fim" value={form.data_fim} erro={erros.data_fim} onChange={handleChange} />
      </div>
      <Campo rotulo="Situação" como="select" name="status" value={form.status} onChange={handleChange}>
        {Object.entries(STATUS_CAMPANHA).map(([valor, texto]) => (
          <option key={valor} value={valor}>
            {texto}
          </option>
        ))}
      </Campo>
      <div className="form__acoes">
        <Botao type="button" variante="secundario" onClick={onCancelar}>
          Cancelar
        </Botao>
        <Botao type="submit" carregando={salvando} textoCarregando="Salvando…">
          Salvar campanha
        </Botao>
      </div>
    </form>
  )
}

export default CampanhaForm
