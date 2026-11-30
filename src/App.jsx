import { useState } from 'react'
import { useLocalCollection } from './hooks/useLocalCollection'
import { useDeviceId } from './hooks/useDeviceId'
import { CLE_EVENEMENTS } from './domaine/evenements'
import { CLE_SANTE, santeConservees, santeDeEnfant } from './domaine/sante'
import { CLE_CRISES, CLE_PROTOCOLES, protocoleValide } from './domaine/crise'
import { CLE_DOLIPRANE, CLE_MEDICAMENTS, ficheDepuisReglageDoliprane, medicamentsDeEnfant } from './domaine/medicaments'
import { CLE_REMISES, creerRemise, remiseValide, sansMasques } from './domaine/remise'
import { CLE_BADGES, badgeDe, creerBadge } from './domaine/badge'
import {
  CLE_DERNIERS_MODULES,
  CLE_ENFANTS,
  CLE_REPRISE,
  ID_PREMIER_ENFANT,
  ITEMS_PASSATION,
  MODULES,
  creerEnfant,
  enfantsTries,
  evenementsDeEnfant,
  itemsDuModule,
  itemsValides,
  libelleEnfant,
  moduleAOuvrir,
  modulesDeEnfant,
} from './domaine/enfants'
import Accueil from './components/Accueil'
import EditeurEnfant from './components/EditeurEnfant'
import ModulePassation from './components/ModulePassation'
import ModuleSante from './components/ModuleSante'
import EcranBadge from './components/EcranBadge'

// L'ancien prénom, d'avant les enfants : repris une fois, puis plus utilisé.
const CLE_ANCIEN_PRENOM = 'ps-prenom'

function lire(cle) {
  try {
    return localStorage.getItem(cle)
  } catch {
    return null
  }
}

function ecrire(cle, valeur) {
  try {
    if (valeur) localStorage.setItem(cle, valeur)
    else localStorage.removeItem(cle)
  } catch { /* ok */ }
}

// Quelqu'un qui a déjà des saisies (ou un prénom) vient de l'app d'avant les
// enfants : ses données deviennent celles du premier enfant, sans rien
// déplacer. Une première ouverture sans rien passe par l'onboarding.
function migrerEnfants() {
  try {
    const brut = JSON.parse(lire(CLE_ENFANTS) ?? 'null')
    if (Array.isArray(brut) && enfantsTries(brut).length > 0) return true
  } catch { /* stockage illisible : on repart du dessus */ }
  const ancienPrenom = lire(CLE_ANCIEN_PRENOM) ?? ''
  if (lire(CLE_EVENEMENTS) === null && !ancienPrenom) return true
  const premier = { id: ID_PREMIER_ENFANT, prenom: ancienPrenom.trim(), items: ITEMS_PASSATION, creeLe: 0 }
  ecrire(CLE_ENFANTS, JSON.stringify([premier]))
  return true
}

// L'ancien réglage Doliprane (un par enfant) devient une fiche médicament
// « Doliprane », une seule fois, avant la première lecture. Les anciennes
// prises ne bougent pas : elles se lisent comme des prises de cette fiche.
function migrerDoliprane() {
  if (lire(CLE_MEDICAMENTS) !== null) return true
  try {
    const anciens = JSON.parse(lire(CLE_DOLIPRANE) ?? '[]')
    const fiches = Array.isArray(anciens) ? anciens.map(ficheDepuisReglageDoliprane).filter(Boolean) : []
    if (fiches.length) ecrire(CLE_MEDICAMENTS, JSON.stringify(fiches))
  } catch { /* réglage illisible : rien à reprendre */ }
  return true
}

function lireReprise() {
  try {
    const r = JSON.parse(lire(CLE_REPRISE) ?? 'null')
    return r && typeof r.enfantId === 'string' && typeof r.module === 'string' ? r : null
  } catch {
    return null
  }
}

function lireDerniersModules() {
  try {
    const o = JSON.parse(lire(CLE_DERNIERS_MODULES) ?? '{}')
    return o && typeof o === 'object' && !Array.isArray(o) ? o : {}
  } catch {
    return {}
  }
}

// Les collections sont montées ici et nulle part ailleurs : useLocalCollection
// ne partage pas son état entre deux instances.
export default function App() {
  useState(migrerEnfants)
  useState(migrerDoliprane)
  const [items, actions] = useLocalCollection(CLE_EVENEMENTS)
  const [sante, actionsSante] = useLocalCollection(CLE_SANTE)
  const [protocoles, actionsProtocoles] = useLocalCollection(CLE_PROTOCOLES)
  const [crises, actionsCrises] = useLocalCollection(CLE_CRISES)
  const [medicaments, actionsMedicaments] = useLocalCollection(CLE_MEDICAMENTS)
  const [enfantsBruts, actionsEnfants] = useLocalCollection(CLE_ENFANTS)
  const [remises, actionsRemises] = useLocalCollection(CLE_REMISES)
  const [badges, actionsBadges] = useLocalCollection(CLE_BADGES)
  const deviceId = useDeviceId()
  const [vue, setVue] = useState({ ecran: 'accueil' })
  const [reprise, setReprise] = useState(lireReprise)
  // L'enfant dont le badge est affiché en plein écran, par-dessus la vue.
  const [badgeOuvert, setBadgeOuvert] = useState(null)

  const enfants = enfantsTries(enfantsBruts)
  const premierId = enfants[0]?.id
  const parId = (id) => enfants.find((e) => e.id === id)
  const libelleDe = (enfant) => libelleEnfant(enfant, enfants.indexOf(enfant))
  const libelleModule = (id) => MODULES.find((m) => m.id === id)?.libelle

  const ouvrirModule = (enfant, module) => {
    const r = { enfantId: enfant.id, module }
    ecrire(CLE_REPRISE, JSON.stringify(r))
    setReprise(r)
    ecrire(CLE_DERNIERS_MODULES, JSON.stringify({ ...lireDerniersModules(), [enfant.id]: module }))
    setVue({ ecran: 'module', enfantId: enfant.id, module })
  }

  // Un tap sur l'enfant ouvre directement un module : le dernier utilisé pour
  // lui, sinon Passation. La bascule en haut de l'écran change de module.
  const ouvrirEnfant = (enfant) => ouvrirModule(enfant, moduleAOuvrir(enfant, lireDerniersModules()))

  // Le bouton « Reprendre » n'apparaît que si l'enfant et le module existent
  // encore (un suivi désactivé depuis ferme la porte).
  const enfantReprise = reprise && parId(reprise.enfantId)
  const repriseValide = enfantReprise && modulesDeEnfant(enfantReprise).some((m) => m.id === reprise.module)

  const accueil = () => setVue({ ecran: 'accueil' })

  // Le badge Paris Famille : un QR à présenter à la badgeuse de la crèche.
  // Le bouton n'existe que si un badge a été importé pour cet enfant.
  const badgeDeEnfant = (enfant) => badgeDe(badges, enfant.id)
  const ouvrirBadge = (enfant) => (badgeDeEnfant(enfant) ? () => setBadgeOuvert(enfant.id) : undefined)
  const enregistrerBadge = (enfant, code) => {
    if (code === null) return actionsBadges.remove(enfant.id)
    const badge = creerBadge(enfant.id, code)
    if (badge) actionsBadges.add(badge)
  }

  const enfantBadge = badgeOuvert && parId(badgeOuvert)
  const badgeAffiche = enfantBadge && badgeDeEnfant(enfantBadge)
  if (badgeAffiche) {
    return <EcranBadge code={badgeAffiche.code} libelle={libelleDe(enfantBadge)} onFermer={() => setBadgeOuvert(null)} />
  }

  // Première ouverture, sans enfant : l'onboarding.
  if (enfants.length === 0) {
    return (
      <div className="h-dvh overflow-y-auto bg-papier px-4 pt-[max(1rem,env(safe-area-inset-top))]">
        <EditeurEnfant
          accueil
          onValider={({ prenom, items: suivis }) => {
            const enfant = creerEnfant({ prenom, items: suivis, creeLe: 0 })
            if (!enfant) return
            const premier = { ...enfant, id: ID_PREMIER_ENFANT }
            actionsEnfants.add(premier)
            ouvrirModule(premier, modulesDeEnfant(premier)[0].id)
          }}
        />
      </div>
    )
  }

  if (vue.ecran === 'module') {
    const enfant = parId(vue.enfantId)
    if (enfant && vue.module === 'passation') {
      const siens = evenementsDeEnfant(items, enfant, premierId)
      const remise = remiseValide(remises.find((r) => r.id === enfant.id))
      // Annuler, c'est réécrire la remise d'avant, ou l'enlever s'il n'y en avait pas.
      const remettreAZero = () => {
        actionsRemises.add(creerRemise(enfant.id, siens))
        return () => (remise ? actionsRemises.add(remise) : actionsRemises.remove(enfant.id))
      }
      return (
        <ModulePassation
          libelle={libelleDe(enfant)}
          prenom={enfant.prenom}
          items={sansMasques(siens, remise)}
          remise={remise}
          onRemettreAZero={remettreAZero}
          actions={actions}
          deviceId={deviceId}
          enfantId={enfant.id === premierId ? undefined : enfant.id}
          actifs={itemsDuModule(enfant, 'passation')}
          onAccueil={accueil}
          modules={modulesDeEnfant(enfant)}
          onModule={(m) => ouvrirModule(enfant, m)}
          onBadge={ouvrirBadge(enfant)}
        />
      )
    }
  }

  if (vue.ecran === 'module') {
    const enfant = parId(vue.enfantId)
    if (enfant && vue.module === 'sante') {
      return (
        <ModuleSante
          libelle={libelleDe(enfant)}
          items={santeDeEnfant(santeConservees(sante), enfant.id)}
          actions={actionsSante}
          deviceId={deviceId}
          enfantId={enfant.id}
          actifs={itemsDuModule(enfant, 'sante')}
          onAccueil={accueil}
          modules={modulesDeEnfant(enfant)}
          onModule={(m) => ouvrirModule(enfant, m)}
          protocole={protocoleValide(protocoles.find((p) => p.id === enfant.id))}
          actionsProtocoles={actionsProtocoles}
          crises={crises}
          actionsCrises={actionsCrises}
          medicaments={medicamentsDeEnfant(medicaments, enfant.id)}
          actionsMedicaments={actionsMedicaments}
          onBadge={ouvrirBadge(enfant)}
        />
      )
    }
  }

  const habillage = 'h-dvh overflow-y-auto bg-papier px-4 pt-[max(1rem,env(safe-area-inset-top))]'

  if (vue.ecran === 'editeur') {
    const enfant = vue.enfantId ? parId(vue.enfantId) : null
    return (
      <div className={habillage}>
        <EditeurEnfant
          key={vue.enfantId ?? 'nouveau'}
          enfant={enfant}
          badge={enfant ? badgeDeEnfant(enfant) : null}
          onBadge={enfant ? (code) => enregistrerBadge(enfant, code) : undefined}
          onRetour={accueil}
          onValider={({ prenom, items: suivis }) => {
            if (enfant) {
              actionsEnfants.update(enfant.id, { prenom, items: itemsValides(suivis) })
              accueil()
            } else {
              const nouveau = creerEnfant({ prenom, items: suivis })
              if (!nouveau) return
              actionsEnfants.add(nouveau)
              ouvrirEnfant(nouveau)
            }
          }}
        />
      </div>
    )
  }

  return (
    <div className={habillage}>
      <Accueil
        enfants={enfants.map((e, i) => ({ ...e, prenom: e.prenom }))}
        reprise={repriseValide ? { libelle: libelleDe(enfantReprise), module: libelleModule(reprise.module) } : null}
        onReprendre={() => ouvrirModule(enfantReprise, reprise.module)}
        onOuvrir={ouvrirEnfant}
        onModifier={(enfant) => setVue({ ecran: 'editeur', enfantId: enfant.id })}
        onAjouter={() => setVue({ ecran: 'editeur', enfantId: null })}
        aUnBadge={(enfant) => Boolean(badgeDeEnfant(enfant))}
        onBadge={(enfant) => setBadgeOuvert(enfant.id)}
      />
    </div>
  )
}
