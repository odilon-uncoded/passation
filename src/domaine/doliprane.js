import { HEURE } from './temps'
import { FENETRE_24H, UNITES_DOSE, parseDose, santeConservees } from './sante'

// Le réglage Doliprane d'un enfant, saisi par Odilon à partir de l'ordonnance.
// Aucune valeur n'est proposée ni préremplie, et aucune n'est dans le code
// (le site est public). L'app note les prises, additionne sur 24 h et affiche
// ces réglages avec l'heure qui en découle. Elle ne dit jamais quelle dose
// donner, ni si on peut en redonner.
//
// Collection `ps-doliprane`, un réglage par enfant :
// { id: enfantId, unite: 'mg' | 'ml', dose?, intervalleH?, maxPrises? }
// - unite : celle de l'ordonnance, obligatoire pour noter une prise ;
// - dose : la dose habituelle, pour la noter en un tap (facultatif) ;
// - intervalleH : l'intervalle minimum entre deux prises, en heures (facultatif) ;
// - maxPrises : le nombre de prises sur 24 h indiqué (facultatif).

export const CLE_DOLIPRANE = 'ps-doliprane'
export const INTERVALLE_H_MAX = 24
export const PRISES_MAX = 12

const entier = (n, min, max) => Number.isInteger(n) && n >= min && n <= max

export function reglageValide(r) {
  if (!r || typeof r.id !== 'string' || !UNITES_DOSE.includes(r.unite)) return null
  const out = { id: r.id, unite: r.unite }
  if (r.dose != null) {
    if (parseDose(String(r.dose), r.unite) !== r.dose) return null
    out.dose = r.dose
  }
  if (r.intervalleH != null) {
    if (!entier(r.intervalleH, 1, INTERVALLE_H_MAX)) return null
    out.intervalleH = r.intervalleH
  }
  if (r.maxPrises != null) {
    if (!entier(r.maxPrises, 1, PRISES_MAX)) return null
    out.maxPrises = r.maxPrises
  }
  return out
}

// Le formulaire : des textes. Vide = pas de réglage pour ce champ.
export const brouillonVide = () => ({ unite: '', dose: '', intervalleH: '', maxPrises: '' })

export function brouillonDepuisReglage(r) {
  if (!r) return brouillonVide()
  return {
    unite: r.unite,
    dose: r.dose != null ? String(r.dose).replace('.', ',') : '',
    intervalleH: r.intervalleH != null ? String(r.intervalleH) : '',
    maxPrises: r.maxPrises != null ? String(r.maxPrises) : '',
  }
}

const nombreOuVide = (t) => {
  const s = String(t).trim()
  if (s === '') return undefined
  return /^\d+$/.test(s) ? Number(s) : NaN
}

// Rend le réglage, ou null tant que le formulaire n'est pas valide (unité
// choisie, et chaque champ rempli lisible).
export function reglageDepuisBrouillon(b, enfantId) {
  const r = { id: enfantId, unite: b.unite }
  const dose = String(b.dose).trim()
  if (dose !== '') {
    const d = parseDose(dose, b.unite)
    if (d === null) return null
    r.dose = d
  }
  const h = nombreOuVide(b.intervalleH)
  if (h !== undefined) r.intervalleH = h
  const m = nombreOuVide(b.maxPrises)
  if (m !== undefined) r.maxPrises = m
  return reglageValide(r)
}

// Ce qu'on sait du Doliprane, en faits : la dernière prise, le total des
// dernières 24 h, et ce que donnent les réglages saisis (heure de fin de
// l'intervalle, maximum de prises atteint ou non).
export function resumeDoliprane(items, reglage, maintenant = Date.now()) {
  const toutes = santeConservees(items, maintenant)
    .filter((e) => e.type === 'doliprane' && e.timestamp <= maintenant)
    .sort((a, b) => b.timestamp - a.timestamp)
  const dernier = toutes[0] ?? null
  const sur24h = toutes.filter((e) => e.timestamp > maintenant - FENETRE_24H)

  const parUnite = {}
  sur24h.forEach((e) => {
    parUnite[e.unite] = Math.round(((parUnite[e.unite] ?? 0) + e.dose) * 10) / 10
  })
  const totaux = UNITES_DOSE.filter((u) => parUnite[u] != null).map((unite) => ({ unite, total: parUnite[unite] }))

  const finIntervalle = dernier && reglage?.intervalleH ? dernier.timestamp + reglage.intervalleH * HEURE : null

  let maxAtteint = false
  let sortDesVingtQuatreH = null
  if (reglage?.maxPrises && sur24h.length >= reglage.maxPrises) {
    maxAtteint = true
    const croissant = [...sur24h].sort((a, b) => a.timestamp - b.timestamp)
    sortDesVingtQuatreH = croissant[croissant.length - reglage.maxPrises].timestamp + FENETRE_24H
  }

  return {
    dernier,
    depuis: dernier ? maintenant - dernier.timestamp : null,
    prises24h: sur24h.length,
    totaux,
    finIntervalle,
    maxAtteint,
    sortDesVingtQuatreH,
  }
}
