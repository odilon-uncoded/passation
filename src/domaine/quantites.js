import { QUANTITE_MAX } from './evenements'
import { evenementsConserves } from './journee'

// Les quantités proposées pour un biberon suivent le bébé : cinq valeurs par
// pas de 30 ml autour du dernier biberon connu. Ce sont des raccourcis de
// saisie, pas une recommandation.
export const PAS_QUANTITE = 30
const NB_QUANTITES = 5
const CENTRE_PAR_DEFAUT = 150

// La quantité du biberon le plus récent (7 jours conservés). Un « ? » ne compte pas.
export function derniereQuantite(items, maintenant = Date.now()) {
  const connus = evenementsConserves(items, maintenant)
    .filter((e) => e.type === 'biberon' && e.quantite != null && e.timestamp <= maintenant)
    .sort((a, b) => b.timestamp - a.timestamp)
  return connus[0]?.quantite ?? null
}

// Cinq quantités centrées sur `centre` arrondi au multiple de 30, tenues entre
// 30 et le maximum de saisie.
export function quantitesRapides(centre) {
  const c = centre == null ? CENTRE_PAR_DEFAUT : Math.round(centre / PAS_QUANTITE) * PAS_QUANTITE
  const dernierDebut = Math.floor(QUANTITE_MAX / PAS_QUANTITE) * PAS_QUANTITE - (NB_QUANTITES - 1) * PAS_QUANTITE
  const debut = Math.min(Math.max(PAS_QUANTITE, c - 2 * PAS_QUANTITE), dernierDebut)
  return Array.from({ length: NB_QUANTITES }, (_, i) => debut + i * PAS_QUANTITE)
}
