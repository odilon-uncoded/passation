import { MINUTE, heureCourte } from './temps'
import { BOUFFEES_MAX } from './sante'

// Le protocole de crise et le suivi d'une crise en cours.
//
// Le protocole est saisi par Odilon, à partir du PAI ou de l'ordonnance :
// l'app n'en contient aucune valeur, ni dans le code (public) ni par défaut.
// Elle ne fait que de l'arithmétique sur ces chiffres : « 3 bouffées toutes
// les 10 min », « prévue à 16h30 ». Elle ne dit jamais si une crise va
// mieux, ni quoi faire.
//
// Un protocole (collection `ps-protocoles`, un par enfant) :
// { id: enfantId, scenarios: [{ id, nom, paliers: [{ apresMin, bouffees, intervalleMin, consigne }] }] }
// Un palier s'applique à partir de `apresMin` minutes après le début de la
// crise. Le premier commence à 0.
//
// Une crise (collection `ps-crises`) garde une copie des paliers au moment du
// départ : modifier le protocole pendant une crise ne change pas son suivi.
// { id, enfantId, nom, paliers, debut, fin? }

export const CLE_PROTOCOLES = 'ps-protocoles'
export const CLE_CRISES = 'ps-crises'

export const SCENARIOS_MAX = 4
export const PALIERS_MAX = 6
export const NOM_MAX = 40
export const CONSIGNE_MAX = 400
export const INTERVALLE_MAX_MIN = 720
export const APRES_MAX_MIN = 1440

export const idLocal = (prefixe) => `${prefixe}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`

const entier = (n, min, max) => Number.isInteger(n) && n >= min && n <= max

// Un palier valide, ou null. `consigne` est un texte libre, facultatif, montré
// tel quel.
export function palierValide(p) {
  if (!p || typeof p !== 'object') return null
  if (!entier(p.apresMin, 0, APRES_MAX_MIN)) return null
  if (!entier(p.bouffees, 1, BOUFFEES_MAX)) return null
  if (!entier(p.intervalleMin, 1, INTERVALLE_MAX_MIN)) return null
  const consigne = typeof p.consigne === 'string' ? p.consigne.trim() : ''
  if (consigne.length > CONSIGNE_MAX) return null
  return { apresMin: p.apresMin, bouffees: p.bouffees, intervalleMin: p.intervalleMin, consigne }
}

// Des paliers valides, du plus tôt au plus tard, le premier à 0 et sans deux
// départs identiques. Null sinon.
export function paliersValides(paliers) {
  if (!Array.isArray(paliers) || paliers.length === 0 || paliers.length > PALIERS_MAX) return null
  const propres = paliers.map(palierValide)
  if (propres.some((p) => p === null)) return null
  if (propres[0].apresMin !== 0) return null
  for (let i = 1; i < propres.length; i += 1) {
    if (propres[i].apresMin <= propres[i - 1].apresMin) return null
  }
  return propres
}

export function scenarioValide(s) {
  if (!s || typeof s !== 'object' || typeof s.id !== 'string' || !s.id) return null
  const nom = typeof s.nom === 'string' ? s.nom.trim() : ''
  if (nom.length === 0 || nom.length > NOM_MAX) return null
  const paliers = paliersValides(s.paliers)
  return paliers ? { id: s.id, nom, paliers } : null
}

// Le protocole d'un enfant, ou null s'il n'est pas utilisable.
export function protocoleValide(p) {
  if (!p || typeof p.id !== 'string' || !Array.isArray(p.scenarios)) return null
  if (p.scenarios.length === 0 || p.scenarios.length > SCENARIOS_MAX) return null
  const scenarios = p.scenarios.map(scenarioValide)
  if (scenarios.some((s) => s === null)) return null
  if (new Set(scenarios.map((s) => s.id)).size !== scenarios.length) return null
  return { id: p.id, scenarios }
}

// ---- Le formulaire : des textes, pour pouvoir taper et effacer librement.

export const palierVide = (premier = false) => ({
  cle: idLocal('p'),
  apresMin: premier ? '0' : '',
  bouffees: '',
  intervalleMin: '',
  consigne: '',
})

export const scenarioVide = () => ({ id: idLocal('s'), nom: '', paliers: [palierVide(true)] })

export const brouillonVide = () => ({ scenarios: [scenarioVide()] })

export function brouillonDepuisProtocole(p) {
  if (!p) return brouillonVide()
  return {
    scenarios: p.scenarios.map((s) => ({
      id: s.id,
      nom: s.nom,
      paliers: s.paliers.map((x) => ({
        cle: idLocal('p'),
        apresMin: String(x.apresMin),
        bouffees: String(x.bouffees),
        intervalleMin: String(x.intervalleMin),
        consigne: x.consigne ?? '',
      })),
    })),
  }
}

const nombre = (t) => (/^\d+$/.test(String(t).trim()) ? Number(String(t).trim()) : NaN)

// Le brouillon saisi vers un protocole valide, ou null tant qu'il manque
// quelque chose. Les paliers se rangent par heure de départ.
export function protocoleDepuisBrouillon(brouillon, enfantId) {
  const scenarios = brouillon.scenarios.map((s) => ({
    id: s.id,
    nom: s.nom,
    paliers: s.paliers
      .map((p) => ({
        apresMin: nombre(p.apresMin),
        bouffees: nombre(p.bouffees),
        intervalleMin: nombre(p.intervalleMin),
        consigne: p.consigne,
      }))
      .sort((a, b) => a.apresMin - b.apresMin),
  }))
  return protocoleValide({ id: enfantId, scenarios })
}

// ---- Une crise

export function creerCrise({ enfantId, scenario, debut = Date.now() }) {
  const s = scenarioValide(scenario)
  if (!s || typeof enfantId !== 'string' || !enfantId || !Number.isFinite(debut)) return null
  return { id: idLocal('c'), enfantId, nom: s.nom, paliers: s.paliers, debut }
}

export function criseValide(c) {
  if (!c || typeof c.id !== 'string' || typeof c.enfantId !== 'string' || !Number.isFinite(c.debut)) return null
  if (c.fin != null && (!Number.isFinite(c.fin) || c.fin < c.debut)) return null
  const paliers = paliersValides(c.paliers)
  return paliers ? { ...c, paliers } : null
}

export function criseEnCours(crises, enfantId, maintenant = Date.now()) {
  return (
    crises
      .map(criseValide)
      .filter((c) => c && c.enfantId === enfantId && c.fin == null && c.debut <= maintenant)
      .sort((a, b) => b.debut - a.debut)[0] ?? null
  )
}

export function derniereCriseTerminee(crises, enfantId, maintenant = Date.now()) {
  return (
    crises
      .map(criseValide)
      .filter((c) => c && c.enfantId === enfantId && c.fin != null && c.fin <= maintenant)
      .sort((a, b) => b.fin - a.fin)[0] ?? null
  )
}

// Où en est-on : le palier en cours d'après le temps écoulé, et le suivant.
export function etatCrise(crise, maintenant = Date.now()) {
  const ecoule = Math.max(0, maintenant - crise.debut)
  const min = ecoule / MINUTE
  let index = 0
  crise.paliers.forEach((p, i) => {
    if (p.apresMin <= min) index = i
  })
  const suivant = crise.paliers[index + 1]
  return {
    ecoule,
    palier: crise.paliers[index],
    index,
    suivant: suivant ? { palier: suivant, dans: suivant.apresMin * MINUTE - ecoule } : null,
  }
}

// Les prises de Ventoline notées pendant la crise, de la première à la
// dernière.
export function prisesDeLaCrise(sante, crise, maintenant = Date.now()) {
  const fin = crise.fin ?? maintenant
  return sante
    .filter(
      (e) => e.type === 'ventoline' && e.enfantId === crise.enfantId && e.timestamp >= crise.debut && e.timestamp <= fin
    )
    .sort((a, b) => a.timestamp - b.timestamp)
}

// L'heure prévue d'après l'intervalle saisi pour le palier, ou null tant
// qu'aucune prise n'est notée.
export function prochainePrise(prises, palier) {
  const derniere = prises[prises.length - 1]
  return derniere ? derniere.timestamp + palier.intervalleMin * MINUTE : null
}

export const totalBouffees = (prises) => prises.reduce((n, e) => n + e.bouffees, 0)

export const resumePalier = (p) => `${p.bouffees} bouffée${p.bouffees > 1 ? 's' : ''} toutes les ${p.intervalleMin} min`

export const heuresPrises = (prises) => prises.map((e) => `${heureCourte(e.timestamp)} (${e.bouffees})`).join(', ')
