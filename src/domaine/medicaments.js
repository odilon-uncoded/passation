import { HEURE } from './temps'
import { FENETRE_24H, UNITES_DOSE, idDoliprane, parseDose, santeConservees } from './sante'

// Les médicaments d'un enfant, saisis par l'utilisateur d'après l'ordonnance
// ou le PAI. Aucun nom, aucune dose, aucun intervalle dans le code (le site
// est public) : tout vient de la fiche. L'app note les prises, additionne sur
// 24 h et affiche les réglages saisis avec l'heure qui en découle. Elle ne dit
// jamais quelle dose donner, ni si on peut en redonner.
//
// Collection `ps-medicaments`, une fiche par médicament :
// { id, enfantId, nom, unite, dose?, intervalleH?, maxPrises?, creeLe }
// - nom et unite : obligatoires ;
// - dose : la dose habituelle, pour la noter en un tap (facultatif) ;
// - intervalleH : l'intervalle minimum entre deux prises, en heures (facultatif) ;
// - maxPrises : le nombre de prises sur 24 h indiqué (facultatif).

export const CLE_MEDICAMENTS = 'ps-medicaments'
// L'ancien réglage, un par enfant, repris une fois en fiche « Doliprane ».
export const CLE_DOLIPRANE = 'ps-doliprane'

export const INTERVALLE_H_MAX = 24
export const PRISES_MAX = 12
export const NOM_MAX = 40
export const MEDICAMENTS_MAX = 8

const entier = (n, min, max) => Number.isInteger(n) && n >= min && n <= max

export const idMedicament = () => `m-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`

export function medicamentValide(m) {
  if (!m || typeof m.id !== 'string' || typeof m.enfantId !== 'string' || !UNITES_DOSE.includes(m.unite)) return null
  const nom = typeof m.nom === 'string' ? m.nom.trim() : ''
  if (!nom || nom.length > NOM_MAX) return null
  const out = { id: m.id, enfantId: m.enfantId, nom, unite: m.unite, creeLe: Number.isFinite(m.creeLe) ? m.creeLe : 0 }
  if (m.dose != null) {
    if (parseDose(String(m.dose), m.unite) !== m.dose) return null
    out.dose = m.dose
  }
  if (m.intervalleH != null) {
    if (!entier(m.intervalleH, 1, INTERVALLE_H_MAX)) return null
    out.intervalleH = m.intervalleH
  }
  if (m.maxPrises != null) {
    if (!entier(m.maxPrises, 1, PRISES_MAX)) return null
    out.maxPrises = m.maxPrises
  }
  return out
}

// Les fiches d'un enfant, dans l'ordre où elles ont été ajoutées.
export function medicamentsDeEnfant(liste, enfantId) {
  return liste
    .map(medicamentValide)
    .filter((m) => m && m.enfantId === enfantId)
    .sort((a, b) => a.creeLe - b.creeLe)
}

// L'ancien réglage Doliprane ({ id: enfantId, unite, dose?, ... }) devient une
// fiche « Doliprane », avec un identifiant qui retrouve les anciennes prises.
export function ficheDepuisReglageDoliprane(r) {
  if (!r || typeof r.id !== 'string') return null
  const { id, ...reste } = r
  return medicamentValide({ ...reste, id: idDoliprane(id), enfantId: id, nom: 'Doliprane', creeLe: 0 })
}

// Le formulaire : des textes. Vide = pas de réglage pour ce champ.
export const brouillonVide = () => ({ nom: '', unite: '', dose: '', intervalleH: '', maxPrises: '' })

export function brouillonDepuisMedicament(m) {
  if (!m) return brouillonVide()
  return {
    nom: m.nom,
    unite: m.unite,
    dose: m.dose != null ? String(m.dose).replace('.', ',') : '',
    intervalleH: m.intervalleH != null ? String(m.intervalleH) : '',
    maxPrises: m.maxPrises != null ? String(m.maxPrises) : '',
  }
}

const nombreOuVide = (t) => {
  const s = String(t).trim()
  if (s === '') return undefined
  return /^\d+$/.test(s) ? Number(s) : NaN
}

// Rend la fiche, ou null tant que le formulaire n'est pas valide (nom et
// unité remplis, et chaque champ rempli lisible).
export function medicamentDepuisBrouillon(b, { id, enfantId, creeLe }) {
  const m = { id, enfantId, nom: b.nom, unite: b.unite, creeLe }
  const dose = String(b.dose).trim()
  if (dose !== '') {
    const d = parseDose(dose, b.unite)
    if (d === null) return null
    m.dose = d
  }
  const h = nombreOuVide(b.intervalleH)
  if (h !== undefined) m.intervalleH = h
  const p = nombreOuVide(b.maxPrises)
  if (p !== undefined) m.maxPrises = p
  return medicamentValide(m)
}

// Ce qu'on sait d'un médicament, en faits : la dernière prise, le total des
// dernières 24 h, et ce que donnent les réglages saisis (heure de fin de
// l'intervalle, maximum de prises atteint ou non).
export function resumeMedicament(items, medicament, maintenant = Date.now()) {
  const toutes = santeConservees(items, maintenant)
    .filter((e) => e.type === 'medicament' && e.medicamentId === medicament.id && e.timestamp <= maintenant)
    .sort((a, b) => b.timestamp - a.timestamp)
  const dernier = toutes[0] ?? null
  const sur24h = toutes.filter((e) => e.timestamp > maintenant - FENETRE_24H)

  const finIntervalle = dernier && medicament.intervalleH ? dernier.timestamp + medicament.intervalleH * HEURE : null

  let maxAtteint = false
  let sortDesVingtQuatreH = null
  if (medicament.maxPrises && sur24h.length >= medicament.maxPrises) {
    maxAtteint = true
    const croissant = [...sur24h].sort((a, b) => a.timestamp - b.timestamp)
    sortDesVingtQuatreH = croissant[croissant.length - medicament.maxPrises].timestamp + FENETRE_24H
  }

  return {
    dernier,
    depuis: dernier ? maintenant - dernier.timestamp : null,
    prises24h: sur24h.length,
    totaux: totauxParUnite(sur24h),
    finIntervalle,
    maxAtteint,
    sortDesVingtQuatreH,
  }
}

// Des unités mélangées (une fiche modifiée en cours de route) s'additionnent
// séparément.
export function totauxParUnite(prises) {
  const parUnite = {}
  prises.forEach((e) => {
    parUnite[e.unite] = Math.round(((parUnite[e.unite] ?? 0) + e.dose) * 10) / 10
  })
  return UNITES_DOSE.filter((u) => parUnite[u] != null).map((unite) => ({ unite, total: parUnite[unite] }))
}
