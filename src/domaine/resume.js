import { SELLE_TYPES } from './evenements'
import { evenementsDuJour } from './journee'
import { heureCourte, formatDuree, estAvantAujourdhui } from './temps'

function enTete(prenom, maintenant) {
  const date = new Date(maintenant).toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
  const nom = prenom?.trim()
  return nom ? `${nom}, ${date}` : date.charAt(0).toUpperCase() + date.slice(1)
}

function biberon(e) {
  return e.quantite ? `${heureCourte(e.timestamp)} (${e.quantite} ml)` : heureCourte(e.timestamp)
}

function selle(e) {
  const libelle = SELLE_TYPES.find((s) => s.id === e.selleType)?.libelle.toLowerCase()
  return `${heureCourte(e.timestamp)} (${libelle})`
}

function sommeil(e, maintenant) {
  const debut = (estAvantAujourdhui(e.timestamp, maintenant) ? 'hier ' : '') + heureCourte(e.timestamp)
  if (e.fin == null) return `${debut}, en cours (${formatDuree(maintenant - e.timestamp)})`
  return `${debut} à ${heureCourte(e.fin)} (${formatDuree(e.fin - e.timestamp)})`
}

function ligne(titre, liste, format, vide = 'aucun') {
  return `${titre} : ${liste.length ? liste.map(format).join(', ') : vide}.`
}

// Le texte du bouton "Copier en texte", une ligne par type, prêt à coller
// dans un message.
export function texteResume(items, maintenant = Date.now(), prenom = '', actifs = ['biberon', 'selle', 'sommeil']) {
  const jour = evenementsDuJour(items, maintenant)
  const deType = (t) => jour.filter((e) => e.type === t)
  const lignes = {
    biberon: () => ligne('Biberons', deType('biberon'), biberon),
    selle: () => ligne('Selles', deType('selle'), selle, 'aucune'),
    sommeil: () => ligne('Sommeil', deType('sommeil'), (e) => sommeil(e, maintenant)),
  }
  return [enTete(prenom, maintenant), ...['biberon', 'selle', 'sommeil'].filter((t) => actifs.includes(t)).map((t) => lignes[t]())].join('\n')
}
