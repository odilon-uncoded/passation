import { useState } from 'react'
import CarteCrise from './CarteCrise'
import DepuisLaDernierePrise from './DepuisLaDernierePrise'
import EditeurMedicament from './EditeurMedicament'
import EditeurProtocole from './EditeurProtocole'
import EcranJourneeSante from './EcranJourneeSante'
import EnteteModule from './EnteteModule'
import Onglets from './Onglets'
import ZoneSaisieSante from './ZoneSaisieSante'
import { creerCrise, criseEnCours, etatCrise } from '../domaine/crise'
import { useMaintenant } from '../hooks/useMaintenant'

// Le module Santé d'un enfant : ce qui a été donné ou mesuré, et quand. Il ne
// voit que les suivis activés pour cet enfant.
export default function ModuleSante({
  libelle,
  items,
  actions,
  deviceId,
  enfantId,
  actifs,
  onAccueil,
  modules,
  onModule,
  protocole,
  actionsProtocoles,
  crises,
  actionsCrises,
  medicaments,
  actionsMedicaments,
  onBadge,
}) {
  const [ecran, setEcran] = useState('maintenant')
  // La fiche ouverte dans l'éditeur : un identifiant, ou 'nouveau'.
  const [fiche, setFiche] = useState(null)
  // Redessiné chaque minute : le bouton « Noter N bouffées » suit le palier.
  const maintenant = useMaintenant()
  const crise = criseEnCours(crises, enfantId, maintenant)
  const avecCrise = actifs.includes('ventoline')

  const demarrer = (scenario) => {
    const c = creerCrise({ enfantId, scenario })
    if (c) actionsCrises.add(c)
  }
  const terminer = () => actionsCrises.update(crise.id, { fin: Date.now() })

  const ouvrirFiche = (id) => {
    setFiche(id)
    setEcran('medicament')
  }
  const retour = () => {
    setFiche(null)
    setEcran('maintenant')
  }

  if (ecran === 'medicament') {
    const medicament = medicaments.find((m) => m.id === fiche) ?? null
    return (
      <div className="h-dvh overflow-y-auto bg-papier px-4 pt-[max(0.5rem,env(safe-area-inset-top))]">
        <EnteteModule libelle={libelle} module="Santé" onAccueil={onAccueil} />
        <EditeurMedicament
          key={fiche}
          medicament={medicament}
          enfantId={enfantId}
          onRetour={retour}
          onEnregistrer={(m) => {
            actionsMedicaments.add(m)
            retour()
          }}
          onSupprimer={() => {
            actionsMedicaments.remove(medicament.id)
            retour()
          }}
        />
      </div>
    )
  }

  if (ecran === 'protocole') {
    return (
      <div className="h-dvh overflow-y-auto bg-papier px-4 pt-[max(0.5rem,env(safe-area-inset-top))]">
        <EnteteModule libelle={libelle} module="Santé" onAccueil={onAccueil} />
        <EditeurProtocole
          protocole={protocole}
          enfantId={enfantId}
          onRetour={() => setEcran('maintenant')}
          onEnregistrer={(p) => {
            actionsProtocoles.add(p)
            setEcran('maintenant')
          }}
        />
      </div>
    )
  }

  return (
    <div className="h-dvh flex flex-col bg-papier">
      <main className="flex-1 min-h-0 overflow-y-auto px-4">
        {/* Collé en haut quand on fait défiler : changer de module reste à un
            tap. Pendant une saisie, la zone rétrécit et il laisse la place. */}
        <div className="sticky top-0 z-10 -mx-4 px-4 bg-papier pt-[max(0.5rem,env(safe-area-inset-top))]">
          <EnteteModule libelle={libelle} module="Santé" modules={modules} onModule={onModule} onAccueil={onAccueil} onBadge={onBadge} />
        </div>
        {ecran === 'maintenant' && (
          <div className="flex flex-col gap-4 pb-4">
            {avecCrise && (
              <CarteCrise
                protocole={protocole}
                crise={crise}
                crises={crises}
                sante={items}
                enfantId={enfantId}
                onDemarrer={demarrer}
                onProtocole={() => setEcran('protocole')}
              />
            )}
            <DepuisLaDernierePrise
              items={items}
              actifs={actifs}
              medicaments={medicaments}
              onModifierMedicament={(m) => ouvrirFiche(m.id)}
              onAjouterMedicament={() => ouvrirFiche('nouveau')}
            />
          </div>
        )}
        {ecran === 'journee' && <EcranJourneeSante items={items} actions={actions} actifs={actifs} prenom={libelle} />}
      </main>
      {ecran === 'maintenant' && (
        <ZoneSaisieSante
          items={items}
          actions={actions}
          deviceId={deviceId}
          enfantId={enfantId}
          actifs={actifs}
          crise={crise ? { bouffees: etatCrise(crise, maintenant).palier.bouffees, onFin: terminer } : null}
          medicaments={medicaments}
          onAjouterMedicament={() => ouvrirFiche('nouveau')}
        />
      )}
      <Onglets actif={ecran} onChange={setEcran} />
    </div>
  )
}
