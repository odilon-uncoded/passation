// Ce que le bandeau "Annuler" doit défaire, décrit comme une donnée. La saisie
// est écrite tout de suite : annuler, c'est écrire l'inverse, jamais retenir
// une écriture pendant 5 s.

export const annulationAjout = (id) => ({ type: 'ajout', id })

// Retient l'ancienne valeur de chaque champ que `patch` va toucher. Un champ
// absent avant (la `fin` d'un sommeil en cours) revient à undefined, que
// JSON.stringify retire du stockage.
export function annulationModif(evenement, patch) {
  const avant = Object.fromEntries(Object.keys(patch).map((k) => [k, evenement[k]]))
  return { type: 'modif', id: evenement.id, avant }
}

export function annuler(annulation, { remove, update }) {
  if (!annulation) return
  if (annulation.type === 'ajout') remove(annulation.id)
  else if (annulation.type === 'modif') update(annulation.id, annulation.avant)
}
