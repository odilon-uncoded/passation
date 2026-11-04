import { evenementsConserves } from './journee'

// « Repartir de zéro » dans Passation, après des jours sans saisie (un
// week-end, un oubli) : tout ce qui est noté jusque-là disparaît de
// « Depuis le dernier... », de la Journée et du résumé. Rien n'est effacé :
// on retient la liste des saisies masquées, pour qu'Annuler les rende.
//
// On masque des saisies, pas une période : la nuit racontée juste après la
// remise à zéro (« de 20h à 7h ») reste visible, même si elle commence avant.
//
// Collection `ps-remises`, une par enfant : { id: enfantId, le, masques: [id] }

export const CLE_REMISES = 'ps-remises'

export function remiseValide(r) {
  if (!r || typeof r.id !== 'string' || !Number.isFinite(r.le) || !Array.isArray(r.masques)) return null
  return { id: r.id, le: r.le, masques: r.masques.filter((x) => typeof x === 'string') }
}

export function creerRemise(enfantId, evenements, maintenant = Date.now()) {
  return { id: enfantId, le: maintenant, masques: evenementsConserves(evenements, maintenant).map((e) => e.id) }
}

export function sansMasques(evenements, remise) {
  if (!remise) return evenements
  const masques = new Set(remise.masques)
  return evenements.filter((e) => !masques.has(e.id))
}
