import qrcode from 'qrcode-generator'

// Le badge Paris Famille : un QR code à présenter à la badgeuse de la crèche,
// à chaque dépose et chaque récupération. On l'importe une fois depuis le PDF
// du portail. L'app ne garde que le texte du QR (pas le PDF) et le redessine,
// net, à la demande.
//
// Collection `ps-badges`, un par enfant : { id: enfantId, code, le }
// Le code identifie l'enfant auprès de la Ville : il reste sur le téléphone,
// jamais dans le dépôt ni dans les tests (codes fictifs seulement).

export const CLE_BADGES = 'ps-badges'

// Un QR de badge tient en quelques dizaines de caractères. La borne écarte un
// QR qui n'en serait pas un (une adresse, un texte long), pas un badge réel.
const LONGUEUR_MAX = 200

export function codeBadgeValide(code) {
  if (typeof code !== 'string') return null
  const net = code.trim()
  if (!net || net.length > LONGUEUR_MAX) return null
  // Pas de caractère de contrôle : un QR de badge est du texte simple.
  if ([...net].some((c) => c.charCodeAt(0) < 32)) return null
  return net
}

export function badgeValide(r) {
  if (!r || typeof r.id !== 'string') return null
  const code = codeBadgeValide(r.code)
  if (!code) return null
  return { id: r.id, code, le: Number.isFinite(r.le) ? r.le : 0 }
}

export function creerBadge(enfantId, code, maintenant = Date.now()) {
  const net = codeBadgeValide(code)
  return net ? { id: enfantId, code: net, le: maintenant } : null
}

export function badgeDe(badges, enfantId) {
  return badgeValide(badges.find((b) => b?.id === enfantId))
}

// Les zones où chercher un QR dans la page rendue. La planche Paris Famille en
// répète plusieurs : sur la page entière, un lecteur peut s'y perdre. On
// essaie donc la page, puis des fenêtres de plus en plus petites, qui se
// chevauchent de moitié pour qu'un QR ne soit jamais coupé par toutes.
const GRILLES = [
  [1, 1],
  [2, 2],
  [2, 3],
  [3, 3],
  [3, 4],
  [4, 5],
]

export function zonesDeRecherche(largeur, hauteur) {
  const zones = []
  for (const [colonnes, lignes] of GRILLES) {
    const l = Math.floor(largeur / colonnes)
    const h = Math.floor(hauteur / lignes)
    if (l < 40 || h < 40) continue
    const pasX = colonnes === 1 ? l : Math.floor(l / 2)
    const pasY = lignes === 1 ? h : Math.floor(h / 2)
    for (let y = 0; y + h <= hauteur; y += pasY) {
      for (let x = 0; x + l <= largeur; x += pasX) zones.push({ x, y, l, h })
    }
  }
  return zones
}

// `lire(zone)` rend le texte du QR trouvé dans la zone, ou null. Le premier
// code valide gagne : la planche ne porte qu'un seul code, répété.
export function chercherCode(largeur, hauteur, lire) {
  for (const zone of zonesDeRecherche(largeur, hauteur)) {
    const code = codeBadgeValide(lire(zone))
    if (code) return code
  }
  return null
}

// Le QR à afficher, en cases noires (true) et blanches (false). La librairie
// lit un caractère comme un octet : on lui passe les octets UTF-8, pour qu'un
// accent éventuel soit relu tel quel par la badgeuse.
const enOctets = (texte) => String.fromCharCode(...new TextEncoder().encode(texte))

export function matriceQr(code) {
  const qr = qrcode(0, 'M')
  qr.addData(enOctets(code))
  qr.make()
  const n = qr.getModuleCount()
  return Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => qr.isDark(r, c)))
}
