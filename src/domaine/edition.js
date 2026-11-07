import { estValide } from './evenements'
import { heureInput, timestampDepuisHeure, plageDepuisHeures } from './temps'

// Le formulaire d'édition de la frise part des valeurs enregistrées. Ici,
// pré-remplir est voulu : on corrige une saisie, on ne la crée pas.
export function valeursInitiales(e) {
  return {
    heure: heureInput(e.timestamp),
    fin: e.fin != null ? heureInput(e.fin) : '',
    quantite: e.quantite ?? null,
    selleType: e.selleType ?? null,
    humeur: e.humeur ?? null,
  }
}

// Le patch à écrire, ou null si le formulaire ne donne pas un événement
// valide. Les heures se replacent dans les dernières 24 h, comme à la saisie.
// Un sommeil terminé le reste : vider son réveil n'est pas permis, pour ne
// jamais créer deux sommeils en cours.
export function patchEdition(e, v, maintenant = Date.now()) {
  if (!v.heure) return null
  let patch
  if (e.type === 'sommeil') {
    if (v.fin) patch = plageDepuisHeures(v.heure, v.fin, maintenant)
    else if (e.fin == null) patch = { timestamp: timestampDepuisHeure(v.heure, maintenant) }
    if (!patch) return null
  } else {
    patch = { timestamp: timestampDepuisHeure(v.heure, maintenant) }
    if (e.type === 'biberon') patch.quantite = v.quantite
    else if (e.type === 'selle') patch.selleType = v.selleType
    else if (e.type === 'humeur') patch.humeur = v.humeur
  }
  return estValide({ ...e, ...patch }) ? patch : null
}
