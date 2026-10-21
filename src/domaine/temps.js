// Fonctions de temps pures. Toutes prennent `maintenant` en paramètre pour
// rester testables sans horloge simulée.

export const MINUTE = 60 * 1000
export const HEURE = 60 * MINUTE

// "8h10", la forme qu'on dit à voix haute.
export function heureCourte(ts) {
  const d = new Date(ts)
  return `${d.getHours()}h${String(d.getMinutes()).padStart(2, '0')}`
}

// "08:10", la valeur d'un <input type="time">.
export function heureInput(ts) {
  const d = new Date(ts)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

export function debutJournee(maintenant = Date.now()) {
  const d = new Date(maintenant)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

// Reprise de naïko. Une heure saisie sans date est celle du jour. Si elle est
// dans le futur, c'est qu'on note quelque chose d'avant minuit : on recule
// d'un jour. setDate plutôt qu'une soustraction de 24 h, pour les nuits de
// changement d'heure.
export function timestampDepuisHeure(heureStr, maintenant = Date.now()) {
  if (!heureStr) return maintenant
  const [h, m] = heureStr.split(':').map(Number)
  const d = new Date(maintenant)
  d.setHours(h, m, 0, 0)
  if (d.getTime() > maintenant) d.setDate(d.getDate() - 1)
  return d.getTime()
}

// Un sommeil raconté après coup : "de 20h10 à 7h05". La fin se place comme
// une heure seule, le début se place le même jour que la fin, ou la veille
// s'il tombe après elle. Deux heures identiques ne font pas un sommeil.
export function plageDepuisHeures(deStr, aStr, maintenant = Date.now()) {
  if (!deStr || !aStr || deStr === aStr) return null
  const fin = timestampDepuisHeure(aStr, maintenant)
  const [h, m] = deStr.split(':').map(Number)
  const d = new Date(fin)
  d.setHours(h, m, 0, 0)
  if (d.getTime() > fin) d.setDate(d.getDate() - 1)
  return { timestamp: d.getTime(), fin }
}

// Les pastilles "il y a 15 / 30 / 60 min".
export function ilYa(minutes, maintenant = Date.now()) {
  return maintenant - minutes * MINUTE
}

// "45 min", "2 h", "2 h 10".
export function formatDuree(ms) {
  const min = Math.floor(ms / MINUTE)
  if (min < 1) return "moins d'une minute"
  if (min < 60) return `${min} min`
  const h = Math.floor(min / 60)
  const reste = min % 60
  return reste ? `${h} h ${String(reste).padStart(2, '0')}` : `${h} h`
}

export function estAvantAujourdhui(ts, maintenant = Date.now()) {
  return ts < debutJournee(maintenant)
}

// "", "hier " ou "lundi " devant une heure, selon le jour où elle tombe.
// La veille se calcule avec setDate, pour les nuits de changement d'heure.
export function jourRelatif(ts, maintenant = Date.now()) {
  const aujourdhui = debutJournee(maintenant)
  if (ts >= aujourdhui) return ''
  const veille = new Date(aujourdhui)
  veille.setDate(veille.getDate() - 1)
  if (ts >= veille.getTime()) return 'hier '
  return `${new Date(ts).toLocaleDateString('fr-FR', { weekday: 'long' })} `
}
