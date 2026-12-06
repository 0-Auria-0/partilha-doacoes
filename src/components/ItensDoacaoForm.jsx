import Campo from './ui/Campo'
import Botao from './ui/Botao'
import { ITEM_VAZIO } from '../lib/formatos'

// Lista dinâmica de alimentos. O estado fica no componente pai (NovaDoacao),
// que passa "itens", "erros" e "onChange" por props.
function ItensDoacaoForm({ itens, erros = {}, onChange }) {
  function alterar(indice, campo, valor) {
    onChange(itens.map((item, i) => (i === indice ? { ...item, [campo]: valor } : item)))
  }

  function adicionar() {
    onChange([...itens, { ...ITEM_VAZIO }])
  }

  function remover(indice) {
    onChange(itens.filter((_, i) => i !== indice))
  }

  return (
    <fieldset className="itens-form">
      <legend>Alimentos que você vai doar</legend>
      {itens.map((item, indice) => (
        <div className="itens-form__linha" key={indice}>
          <Campo
            rotulo="Alimento"
            placeholder="Ex.: Arroz tipo 1, pacote 5 kg"
            value={item.descricao}
            erro={erros[`${indice}.descricao`]}
            onChange={(e) => alterar(indice, 'descricao', e.target.value)}
          />
          <Campo
            rotulo="Quantidade"
            type="number"
            min="0.01"
            step="0.01"
            inputMode="decimal"
            value={item.quantidade}
            erro={erros[`${indice}.quantidade`]}
            onChange={(e) => alterar(indice, 'quantidade', e.target.value)}
          />
          <Campo
            rotulo="Validade"
            type="date"
            value={item.validade}
            erro={erros[`${indice}.validade`]}
            onChange={(e) => alterar(indice, 'validade', e.target.value)}
          />
          <Botao
            type="button"
            variante="texto"
            className="itens-form__remover"
            onClick={() => remover(indice)}
            disabled={itens.length === 1}
            aria-label={`Remover alimento ${indice + 1}`}
          >
            Remover
          </Botao>
        </div>
      ))}
      <Botao type="button" variante="secundario" onClick={adicionar}>
        Adicionar outro alimento
      </Botao>
    </fieldset>
  )
}

export default ItensDoacaoForm
