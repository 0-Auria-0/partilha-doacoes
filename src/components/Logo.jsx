import { Link } from 'react-router-dom'

// Marca da aplicação: uma tigela com grãos, desenhada em SVG.
function Logo({ claro = false }) {
  return (
    <Link to="/" className={`logo ${claro ? 'logo--claro' : ''}`} aria-label="Partilha, página inicial">
      <svg viewBox="0 0 64 64" width="34" height="34" aria-hidden="true">
        <rect width="64" height="64" rx="14" fill="#1F4D3A" />
        <path d="M14 30h36a18 18 0 0 1-36 0z" fill="#F2B705" />
        <circle cx="24" cy="24" r="5" fill="#F5F7F2" />
        <circle cx="34" cy="21" r="5" fill="#F5F7F2" />
        <circle cx="43" cy="25" r="4" fill="#F5F7F2" />
      </svg>
      <span>Partilha</span>
    </Link>
  )
}

export default Logo
