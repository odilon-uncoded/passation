import { matriceQr } from '../domaine/badge'

// Le QR du badge, redessiné en SVG : net à toute taille, noir sur blanc, avec
// la marge blanche de 4 cases qu'attend un lecteur.
export default function QrBadge({ code, className = '', label = 'QR code du badge' }) {
  const matrice = matriceQr(code)
  const marge = 4
  const cote = matrice.length + 2 * marge
  const chemin = matrice
    .flatMap((ligne, r) => ligne.map((noir, c) => (noir ? `M${c + marge} ${r + marge}h1v1h-1z` : '')))
    .join('')
  return (
    <svg role="img" aria-label={label} viewBox={`0 0 ${cote} ${cote}`} shapeRendering="crispEdges" className={className}>
      <rect width={cote} height={cote} fill="#fff" />
      <path d={chemin} fill="#000" />
    </svg>
  )
}
