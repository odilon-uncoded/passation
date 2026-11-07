import { HUMEURS, SELLE_TYPES } from './evenements'
import { evenementsDuJour } from './journee'
import { heureCourte, formatDuree, estAvantAujourdhui, jourRelatif } from './temps'
import { dernieres24h, formatDegres, formatDose, libelleBouffees } from './sante'
import { totauxParUnite } from './medicaments'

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

function humeur(e) {
  const libelle = HUMEURS.find((h) => h.id === e.humeur)?.libelle.toLowerCase()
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

const ORDRE_PASSATION = ['biberon', 'selle', 'sommeil', 'humeur', 'dents']

// Le texte du bouton "Copier en texte", une ligne par type, prêt à coller
// dans un message. Humeur et dents n'ont pas de ligne quand rien n'est noté :
// « Humeur : aucune » se lirait comme un jugement, et le texte reste court.
export function texteResume(items, maintenant = Date.now(), prenom = '', actifs = ['biberon', 'selle', 'sommeil']) {
  const jour = evenementsDuJour(items, maintenant)
  const deType = (t) => jour.filter((e) => e.type === t)
  const lignes = {
    biberon: () => ligne('Biberons', deType('biberon'), biberon),
    selle: () => ligne('Selles', deType('selle'), selle, 'aucune'),
    sommeil: () => ligne('Sommeil', deType('sommeil'), (e) => sommeil(e, maintenant)),
    humeur: () => deType('humeur').length && ligne('Humeur', deType('humeur'), humeur),
    dents: () => deType('dents').length && ligne('Poussée dentaire', deType('dents'), (e) => heureCourte(e.timestamp)),
  }
  const corps = ORDRE_PASSATION.filter((t) => actifs.includes(t)).map((t) => lignes[t]()).filter(Boolean)
  return [enTete(prenom, maintenant), ...corps].join('\n')
}

// ---- Résumé du module Santé : les dernières 24 h, prêt à coller dans un
// message. Que des faits notés (heures, doses, totaux), aucun commentaire.
const heureSante = (e, maintenant) => `${jourRelatif(e.timestamp, maintenant)}${heureCourte(e.timestamp)}`

export function texteResumeSante(items, maintenant = Date.now(), prenom = '', actifs = ['ventoline', 'medicament', 'temperature']) {
  const liste = dernieres24h(items, maintenant)
  const deType = (t) => liste.filter((e) => e.type === t)
  const nom = prenom?.trim()
  const tete = `${nom ? `${nom}, ` : ''}dernières 24 h, à ${heureCourte(maintenant)}`
  const lignes = {
    ventoline: () => {
      const l = deType('ventoline')
      if (!l.length) return 'Ventoline : aucune.'
      const total = l.reduce((n, e) => n + e.bouffees, 0)
      return `Ventoline : ${l.map((e) => `${heureSante(e, maintenant)} (${e.bouffees})`).join(', ')}. Total : ${libelleBouffees(total)}.`
    },
    medicament: () => {
      const l = deType('medicament')
      if (!l.length) return ['Médicaments : aucun.']
      // Une ligne par médicament, dans l'ordre de la première prise.
      const ids = [...new Set(l.map((e) => e.medicamentId))]
      return ids.map((id) => {
        const prises = l.filter((e) => e.medicamentId === id)
        const nom = prises[prises.length - 1].nom
        const total = totauxParUnite(prises).map((t) => formatDose(t.total, t.unite)).join(' + ')
        return `${nom} : ${prises.map((e) => `${heureSante(e, maintenant)} (${formatDose(e.dose, e.unite)})`).join(', ')}. Total : ${total}.`
      })
    },
    temperature: () => {
      const l = deType('temperature')
      if (!l.length) return 'Température : aucune.'
      return `Température : ${l.map((e) => `${heureSante(e, maintenant)} (${formatDegres(e.degres)} °C)`).join(', ')}.`
    },
  }
  return [tete, ...['ventoline', 'medicament', 'temperature'].filter((t) => actifs.includes(t)).flatMap((t) => lignes[t]())].join('\n')
}
