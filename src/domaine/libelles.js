import { SELLE_TYPES } from './evenements'
import { heureCourte } from './temps'

// Le texte du bandeau qui confirme une saisie. `champ` dit ce qui vient d'être
// saisi sur un sommeil : son début, ou son réveil.
export function libelleSaisie(e, champ = 'timestamp') {
  if (!e) return ''
  const h = heureCourte(e.timestamp)
  if (e.type === 'biberon') return e.quantite ? `Biberon ${e.quantite} ml à ${h}` : `Biberon à ${h}`
  if (e.type === 'selle') {
    const libelle = SELLE_TYPES.find((s) => s.id === e.selleType)?.libelle.toLowerCase()
    return `Selle ${libelle} à ${h}`
  }
  if (champ === 'fin') return `Réveil à ${heureCourte(e.fin)}`
  if (e.fin != null) return `Sommeil de ${h} à ${heureCourte(e.fin)}`
  return `Sommeil depuis ${h}`
}
