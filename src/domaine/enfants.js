// Les enfants suivis et ce qu'on suit pour chacun. Pensé pour l'onboarding :
// chaque enfant n'a que les suivis dont il a besoin.
//
// Un enfant : { id, prenom, items, creeLe }
// - `prenom` est facultatif et reste dans cette collection : il n'entre jamais
//   dans un événement ni dans l'export.
// - `items` est la liste des suivis activés (ITEMS).

export const CLE_ENFANTS = 'ps-enfants'
export const CLE_REPRISE = 'ps-reprise'
// Le dernier module ouvert, par enfant : { [enfantId]: moduleId }.
export const CLE_DERNIERS_MODULES = 'ps-derniers-modules'

// Les suivis qu'on peut activer. Chacun appartient à un module.
export const ITEMS = [
  { id: 'biberon', libelle: 'Biberon', module: 'passation' },
  { id: 'sommeil', libelle: 'Sommeil', module: 'passation' },
  { id: 'selle', libelle: 'Selle', module: 'passation' },
  { id: 'humeur', libelle: 'Humeur', module: 'passation' },
  { id: 'ventoline', libelle: 'Ventoline', module: 'sante' },
  { id: 'medicament', libelle: 'Médicaments', module: 'sante' },
  { id: 'temperature', libelle: 'Température', module: 'sante' },
]

export const MODULES = [
  { id: 'passation', libelle: 'Passation' },
  { id: 'sante', libelle: 'Santé' },
]

// Les suivis du premier enfant à la migration : ceux de l'app d'avant les
// enfants. L'humeur s'active dans la fiche (2026-11-07).
export const ITEMS_PASSATION = ['biberon', 'sommeil', 'selle']

const idItems = ITEMS.map((i) => i.id)

export const idEnfant = () => `e-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`

// Les anciens noms de suivis : « doliprane » est devenu « medicament ».
const ALIAS = { doliprane: 'medicament' }

// Ne garde que des suivis connus, sans doublon, dans l'ordre du catalogue.
export function itemsValides(items) {
  if (!Array.isArray(items)) return []
  const ids = items.map((id) => ALIAS[id] ?? id)
  return idItems.filter((id) => ids.includes(id))
}

export function creerEnfant({ prenom = '', items, creeLe = Date.now() }) {
  const valides = itemsValides(items)
  if (valides.length === 0) return null
  return { id: idEnfant(), prenom: String(prenom).trim(), items: valides, creeLe }
}

export function estEnfantValide(e) {
  return !!e && typeof e.id === 'string' && Array.isArray(e.items) && itemsValides(e.items).length > 0
}

// Dans l'ordre de création : le premier enfant est celui des saisies
// existantes, sans `enfantId`.
export function enfantsTries(enfants) {
  return enfants
    .filter(estEnfantValide)
    .map((e) => ({ ...e, items: itemsValides(e.items), prenom: e.prenom ?? '' }))
    .sort((a, b) => (a.creeLe ?? 0) - (b.creeLe ?? 0))
}

export function libelleEnfant(enfant, index) {
  return enfant.prenom?.trim() || (index === 0 ? 'Bébé' : `Enfant ${index + 1}`)
}

export function libelleItems(enfant) {
  return itemsValides(enfant.items)
    .map((id) => ITEMS.find((i) => i.id === id).libelle.toLowerCase())
    .join(', ')
}

// Les modules qui ont au moins un suivi activé.
export function modulesDeEnfant(enfant) {
  return MODULES.filter((m) => ITEMS.some((i) => i.module === m.id && enfant.items.includes(i.id)))
}

// Le module qui s'ouvre quand on touche l'enfant : le dernier ouvert pour lui,
// s'il existe encore, sinon le premier (Passation).
export function moduleAOuvrir(enfant, derniers = {}) {
  const modules = modulesDeEnfant(enfant)
  const dernier = derniers?.[enfant.id]
  return modules.some((m) => m.id === dernier) ? dernier : modules[0]?.id
}

export function itemsDuModule(enfant, module) {
  return ITEMS.filter((i) => i.module === module && enfant.items.includes(i.id)).map((i) => i.id)
}

// Les saisies d'avant les enfants n'ont pas d'`enfantId` : elles sont au
// premier enfant.
export function evenementsDeEnfant(evenements, enfant, premierId) {
  return evenements.filter((e) => (e.enfantId ?? premierId) === enfant.id)
}

// Identifiant du premier enfant : ses saisies restent sans `enfantId`, pour
// que les données existantes et l'export ne changent pas.
export const ID_PREMIER_ENFANT = 'enfant-1'
