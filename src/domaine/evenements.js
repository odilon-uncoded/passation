// Schéma d'un événement, pensé pour être exporté tel quel :
// { id, type, timestamp, fin?, quantite?, selleType?, humeur?, source, deviceId, enfantId? }
//
// `enfantId` n'existe que pour les enfants suivants : les saisies du premier
// enfant n'en ont pas, comme avant l'arrivée des enfants.
//
// - Biberon : `quantite` en ml, ou null quand on ne la connaît pas ("?").
// - Selle : `selleType` parmi SELLE_TYPES.
// - Sommeil : `timestamp` est l'endormissement, `fin` le réveil. Sans `fin`,
//   le sommeil est en cours.
// - Humeur : `humeur` parmi HUMEURS, ce que la crèche ou le parent raconte.
// - Dents : une poussée dentaire signalée, rien d'autre que l'heure.

export const TYPES = ['biberon', 'selle', 'sommeil', 'humeur', 'dents']
export const SOURCES = ['maison', 'creche']
export const QUANTITES_RAPIDES = [90, 120, 150, 180]
export const QUANTITE_MAX = 500

// Rangées par consistance. Pas de "normale" : ce serait une norme.
export const SELLE_TYPES = [
  { id: 'liquide', libelle: 'Liquide' },
  { id: 'molle', libelle: 'Molle' },
  { id: 'moulee', libelle: 'Moulée' },
]

// Les mots de la passation, choisis par le parent : l'app ne les juge pas et
// ne les range pas. Tous épicènes, puisqu'on ne connaît pas l'enfant
// (« Espiègle » plutôt que « Taquin·e »).
export const HUMEURS = [
  { id: 'bonne', libelle: 'Bonne humeur' },
  { id: 'calme', libelle: 'Calme' },
  { id: 'espiegle', libelle: 'Espiègle' },
  { id: 'ronchon', libelle: 'Ronchon' },
]

export const CLE_EVENEMENTS = 'ps-evenements'

// Reprise de naïko : deux saisies dans la même milliseconde gardent deux
// identifiants distincts.
export const idEvenement = (ts) => `${ts}-${Math.random().toString(36).slice(2, 8)}`

function base(type, { timestamp, source, deviceId, enfantId }) {
  const e = { id: idEvenement(timestamp), type, timestamp, source, deviceId }
  if (enfantId) e.enfantId = enfantId
  return e
}

export function creerBiberon({ quantite = null, ...champs }) {
  return estValide({ ...base('biberon', champs), quantite })
}

export function creerSelle({ selleType, ...champs }) {
  return estValide({ ...base('selle', champs), selleType })
}

export function creerSommeil({ fin, ...champs }) {
  const e = base('sommeil', champs)
  return estValide(fin === undefined ? e : { ...e, fin })
}

export function creerHumeur({ humeur, ...champs }) {
  return estValide({ ...base('humeur', champs), humeur })
}

export function creerDents(champs) {
  return estValide(base('dents', champs))
}

function quantiteValide(q) {
  return q === null || (Number.isInteger(q) && q > 0 && q <= QUANTITE_MAX)
}

// Rend l'événement s'il est valide, null sinon. Utilisé à la création, et
// pour écarter à la lecture ce qui serait corrompu dans le stockage.
export function estValide(e) {
  if (!e || typeof e.id !== 'string' || !TYPES.includes(e.type)) return null
  if (!Number.isFinite(e.timestamp) || !SOURCES.includes(e.source)) return null
  if (e.type === 'biberon' && !quantiteValide(e.quantite ?? null)) return null
  if (e.type === 'selle' && !SELLE_TYPES.some((s) => s.id === e.selleType)) return null
  if (e.type === 'humeur' && !HUMEURS.some((h) => h.id === e.humeur)) return null
  if (e.type === 'sommeil' && e.fin !== undefined && e.fin !== null) {
    if (!Number.isFinite(e.fin) || e.fin <= e.timestamp) return null
  }
  return e
}
