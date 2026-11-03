import { RETENTION_MS } from './journee'
import { HEURE, heureCourte, jourRelatif, timestampDepuisHeure, heureInput } from './temps'
import { idEvenement } from './evenements'

// Le module Santé : des prises ponctuelles, pour savoir quoi s'est passé et
// quand pendant une crise. Aucune interprétation : l'app note et fait des
// soustractions, elle ne dit jamais ce qu'il faut donner ni à quel rythme.
//
// Schéma d'un événement (collection `ps-sante`, toujours avec l'enfant) :
// { id, type: 'ventoline' | 'temperature', timestamp, enfantId, deviceId,
//   bouffees?, degres? }

export const CLE_SANTE = 'ps-sante'
export const TYPES_SANTE = ['ventoline', 'temperature']

export const BOUFFEES_RAPIDES = [1, 2, 3, 4, 5, 6]
export const BOUFFEES_MAX = 20

// Bornes de saisie, pour écarter une faute de frappe (83,4 pour 38,4). Ce ne
// sont pas des seuils médicaux.
export const DEGRES_MIN = 34
export const DEGRES_MAX = 43

export const FENETRE_24H = 24 * HEURE

function base(type, { timestamp, deviceId, enfantId }) {
  return { id: idEvenement(timestamp), type, timestamp, enfantId, deviceId }
}

export function creerVentoline({ bouffees, ...champs }) {
  return estValideSante({ ...base('ventoline', champs), bouffees })
}

export function creerTemperature({ degres, ...champs }) {
  return estValideSante({ ...base('temperature', champs), degres })
}

// "38,4" ou "38.4" vers 38.4, ou null si ce n'est pas une température
// plausible. Une décimale au plus.
export function parseDegres(texte) {
  if (typeof texte !== 'string') return null
  const t = texte.trim().replace(',', '.')
  if (!/^\d{2}(\.\d)?$/.test(t)) return null
  const d = Number(t)
  return d >= DEGRES_MIN && d <= DEGRES_MAX ? d : null
}

export const formatDegres = (d) => d.toFixed(1).replace('.', ',')

export function estValideSante(e) {
  if (!e || typeof e.id !== 'string' || !TYPES_SANTE.includes(e.type)) return null
  if (!Number.isFinite(e.timestamp) || typeof e.enfantId !== 'string' || !e.enfantId) return null
  if (e.type === 'ventoline' && !(Number.isInteger(e.bouffees) && e.bouffees > 0 && e.bouffees <= BOUFFEES_MAX)) return null
  if (e.type === 'temperature' && !(Number.isFinite(e.degres) && e.degres >= DEGRES_MIN && e.degres <= DEGRES_MAX)) return null
  return e
}

// Rétention de 7 jours à la lecture, comme pour Passation.
export function santeConservees(items, maintenant = Date.now()) {
  const limite = maintenant - RETENTION_MS
  return items.filter((e) => estValideSante(e) && e.timestamp > limite)
}

export const santeDeEnfant = (items, enfantId) => items.filter((e) => e.enfantId === enfantId)

// Les dernières 24 h, du plus ancien au plus récent : une crise ne s'arrête
// pas à minuit.
export function dernieres24h(items, maintenant = Date.now()) {
  return santeConservees(items, maintenant)
    .filter((e) => e.timestamp <= maintenant && e.timestamp > maintenant - FENETRE_24H)
    .sort((a, b) => a.timestamp - b.timestamp)
}

function recents(items, type, maintenant) {
  return santeConservees(items, maintenant)
    .filter((e) => e.type === type && e.timestamp <= maintenant)
    .sort((a, b) => b.timestamp - a.timestamp)
}

// Ce qu'on sait de la Ventoline, en faits : la dernière prise, l'écart avec
// celle d'avant, et le total des dernières 24 h.
export function resumeVentoline(items, maintenant = Date.now()) {
  const toutes = recents(items, 'ventoline', maintenant)
  const dernier = toutes[0] ?? null
  const sur24h = toutes.filter((e) => e.timestamp > maintenant - FENETRE_24H)
  return {
    dernier,
    depuis: dernier ? maintenant - dernier.timestamp : null,
    ecart: toutes.length > 1 ? toutes[0].timestamp - toutes[1].timestamp : null,
    prises24h: sur24h.length,
    bouffees24h: sur24h.reduce((n, e) => n + e.bouffees, 0),
  }
}

export function derniereTemperature(items, maintenant = Date.now()) {
  const dernier = recents(items, 'temperature', maintenant)[0] ?? null
  return dernier && { evenement: dernier, depuis: maintenant - dernier.timestamp }
}

const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`

export const libelleBouffees = (n) => pluriel(n, 'bouffée')

// Le texte du bandeau qui confirme une saisie.
export function libelleSaisieSante(e) {
  const h = heureCourte(e.timestamp)
  if (e.type === 'ventoline') return `Ventoline ${libelleBouffees(e.bouffees)} à ${h}`
  return `Température ${formatDegres(e.degres)} °C à ${h}`
}

// Une ligne de la frise : l'heure à gauche, ce qui s'est passé à droite.
export function ligneFriseSante(e, maintenant = Date.now()) {
  const heure = `${jourRelatif(e.timestamp, maintenant)}${heureCourte(e.timestamp)}`
  const texte =
    e.type === 'ventoline' ? `Ventoline ${libelleBouffees(e.bouffees)}` : `Température ${formatDegres(e.degres)} °C`
  return { heure, texte }
}

// Le formulaire d'édition part des valeurs enregistrées (on corrige, on ne
// crée pas). Rend le patch, ou null si ce n'est pas valide.
export function valeursInitialesSante(e) {
  return {
    heure: heureInput(e.timestamp),
    bouffees: e.bouffees ?? null,
    degres: e.degres != null ? formatDegres(e.degres) : '',
  }
}

export function patchEditionSante(e, v, maintenant = Date.now()) {
  if (!v.heure) return null
  const patch = { timestamp: timestampDepuisHeure(v.heure, maintenant) }
  if (e.type === 'ventoline') patch.bouffees = v.bouffees
  else patch.degres = parseDegres(v.degres)
  return estValideSante({ ...e, ...patch }) ? patch : null
}
