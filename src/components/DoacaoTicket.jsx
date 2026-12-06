import StatusSelo from './ui/StatusSelo'
import { formatarData, formatarQuantidade } from '../lib/formatos'

// Comprovante da doação, no formato de cupom de papel.
// "acoes" é opcional: cada tela decide quais botões mostrar (cancelar, receber...).
function DoacaoTicket({ doacao, mostrarDoador = false, acoes }) {
  const itens = doacao.itens_doacoes ?? []
  return (
    <article className={`ticket ticket--${doacao.status}`}>
      <header>
        <div className="ticket__linha">
          <p className="ticket__numero">Doação nº {String(doacao.id_doacao).padStart(4, '0')}</p>
          <StatusSelo status={doacao.status} />
        </div>
        <h3>{doacao.campanhas?.titulo ?? 'Campanha'}</h3>
        <p className="ticket__meta">
          {doacao.campanhas?.instituicoes?.nome && <>{doacao.campanhas.instituicoes.nome}<br /></>}
          Registrada em {formatarData(doacao.data_doacao)}
          {mostrarDoador && doacao.perfis?.nome && <> por <strong>{doacao.perfis.nome}</strong></>}
        </p>
      </header>

      <table className="ticket__itens">
        <caption className="sr-only">Itens doados</caption>
        <thead>
          <tr>
            <th scope="col">Item</th>
            <th scope="col">Qtd.</th>
            <th scope="col">Validade</th>
          </tr>
        </thead>
        <tbody>
          {itens.map((item) => (
            <tr key={item.id_item_doacao}>
              <td>{item.descricao}</td>
              <td>{formatarQuantidade(item.quantidade)}</td>
              <td>{formatarData(item.validade)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="ticket__total">
        {itens.length} {itens.length === 1 ? 'item' : 'itens'}
      </p>

      {acoes && <footer className="ticket__acoes">{acoes}</footer>}
    </article>
  )
}

export default DoacaoTicket
