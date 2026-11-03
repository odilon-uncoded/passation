import { useState } from 'react'
import DepuisLaDernierePrise from './DepuisLaDernierePrise'
import EcranJourneeSante from './EcranJourneeSante'
import EnteteModule from './EnteteModule'
import Onglets from './Onglets'
import ZoneSaisieSante from './ZoneSaisieSante'

// Le module Santé d'un enfant : ce qui a été donné ou mesuré, et quand. Il ne
// voit que les suivis activés pour cet enfant.
export default function ModuleSante({ libelle, items, actions, deviceId, enfantId, actifs, onAccueil }) {
  const [ecran, setEcran] = useState('maintenant')

  return (
    <div className="h-dvh flex flex-col bg-papier">
      <main className="flex-1 min-h-0 overflow-y-auto px-4 pt-[max(0.5rem,env(safe-area-inset-top))]">
        <EnteteModule libelle={libelle} module="Santé" onAccueil={onAccueil} />
        {ecran === 'maintenant' && <DepuisLaDernierePrise items={items} actifs={actifs} />}
        {ecran === 'journee' && <EcranJourneeSante items={items} actions={actions} actifs={actifs} />}
      </main>
      {ecran === 'maintenant' && (
        <ZoneSaisieSante items={items} actions={actions} deviceId={deviceId} enfantId={enfantId} actifs={actifs} />
      )}
      <Onglets actif={ecran} onChange={setEcran} />
    </div>
  )
}
