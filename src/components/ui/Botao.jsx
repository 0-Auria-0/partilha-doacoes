// Botão reutilizável. "variante" muda a cor; "carregando" desabilita e mostra o texto de espera.
function Botao({ variante = 'primario', carregando = false, textoCarregando, children, className = '', ...props }) {
  return (
    <button
      className={`botao botao--${variante} ${className}`}
      disabled={carregando || props.disabled}
      {...props}
    >
      {carregando ? (textoCarregando ?? 'Aguarde…') : children}
    </button>
  )
}

export default Botao
