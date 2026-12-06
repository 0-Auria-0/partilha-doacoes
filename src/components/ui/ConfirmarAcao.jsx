import Modal from './Modal'
import Botao from './Botao'

// Pede confirmação antes de uma ação que não dá para desfazer (excluir, cancelar...).
function ConfirmarAcao({ aberto, titulo, mensagem, textoBotao, carregando, onConfirmar, onFechar }) {
  return (
    <Modal aberto={aberto} titulo={titulo} onFechar={onFechar}>
      <p>{mensagem}</p>
      <div className="form__acoes">
        <Botao variante="secundario" type="button" onClick={onFechar}>
          Voltar
        </Botao>
        <Botao variante="perigo" type="button" carregando={carregando} onClick={onConfirmar}>
          {textoBotao}
        </Botao>
      </div>
    </Modal>
  )
}

export default ConfirmarAcao
