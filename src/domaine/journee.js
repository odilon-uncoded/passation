import { debutJournee } from './temps'
import { estValide } from './evenements'

export const RETENTION_MS = 7 * 24 * 60 * 60 * 1000

// Rétention de 7 jours, appliquée à la lecture seulement, comme le filtre 48 h
// de naïko : aucune version purgée n'est réécrite dans le stockage depuis un
// effet. Un sommeil compte jusqu'à son réveil. Un sommeil jamais terminé
// compte depuis son endormissement, pour qu'un oubli ne survive pas indéfiniment.
export function evenementsConserves(items, maintenant = Date.now()) {
  const limite = maintenant - RETENTION_MS
  return items.filter((e) => estValide(e) && (e.fin ?? e.timestamp) > limite)
}

function finEffective(e, maintenant) {
  if (e.type !== 'sommeil') return e.timestamp
  return e.fin ?? maintenant
}

// La journée commence à minuit. Un sommeil commencé la veille et qui déborde
// sur aujourd'hui en fait partie : c'est la nuit qu'on raconte au dépôt.
export function evenementsDuJour(items, maintenant = Date.now()) {
  const debut = debutJournee(maintenant)
  return evenementsConserves(items, maintenant)
    .filter((e) => finEffective(e, maintenant) >= debut && e.timestamp <= maintenant)
    .sort((a, b) => a.timestamp - b.timestamp)
}

export function sommeilEnCours(items, maintenant = Date.now()) {
  return (
    evenementsConserves(items, maintenant)
      .filter((e) => e.type === 'sommeil' && e.fin == null)
      .sort((a, b) => b.timestamp - a.timestamp)[0] ?? null
  )
}

function plusRecent(items, type, maintenant) {
  return (
    evenementsConserves(items, maintenant)
      .filter((e) => e.type === type && e.timestamp <= maintenant)
      .sort((a, b) => b.timestamp - a.timestamp)[0] ?? null
  )
}

function dernierReveil(items, maintenant) {
  return (
    evenementsConserves(items, maintenant)
      .filter((e) => e.type === 'sommeil' && e.fin != null && e.fin <= maintenant)
      .sort((a, b) => b.fin - a.fin)[0] ?? null
  )
}

// Ce qu'affiche le haut de l'écran Maintenant. `depuis` est en ms.
export function depuisLeDernier(items, maintenant = Date.now()) {
  const biberon = plusRecent(items, 'biberon', maintenant)
  const selle = plusRecent(items, 'selle', maintenant)
  const enCours = sommeilEnCours(items, maintenant)
  const reveil = enCours ? null : dernierReveil(items, maintenant)

  let sommeil = null
  if (enCours) sommeil = { etat: 'dort', depuis: maintenant - enCours.timestamp, evenement: enCours }
  else if (reveil) sommeil = { etat: 'eveille', depuis: maintenant - reveil.fin, evenement: reveil }

  return {
    biberon: biberon && { depuis: maintenant - biberon.timestamp, evenement: biberon },
    selle: selle && { depuis: maintenant - selle.timestamp, evenement: selle },
    sommeil,
  }
}

// Moyenne des écarts entre biberons consécutifs d'aujourd'hui, en ms. Factuel :
// rien n'est comparé à une norme. Null sous deux biberons.
export function intervalleMoyenBiberons(items, maintenant = Date.now()) {
  const debut = debutJournee(maintenant)
  const ts = evenementsConserves(items, maintenant)
    .filter((e) => e.type === 'biberon' && e.timestamp >= debut && e.timestamp <= maintenant)
    .map((e) => e.timestamp)
    .sort((a, b) => a - b)
  if (ts.length < 2) return null
  return (ts[ts.length - 1] - ts[0]) / (ts.length - 1)
}
