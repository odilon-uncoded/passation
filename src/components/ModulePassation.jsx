import { useState } from 'react'
import DepuisLeDernier from './DepuisLeDernier'
import EcranJournee from './EcranJournee'
import EnteteModule from './EnteteModule'
import Onglets from './Onglets'
import ZoneSaisie from './ZoneSaisie'

// Le module Passation d'un enfant : « Depuis le dernier... » et la saisie, la
// journée et le résumé. Il ne voit que les saisies de cet enfant et que les
// suivis activés pour lui.
export default function ModulePassation({ libelle, prenom, items, actions, deviceId, enfantId, actifs, onAccueil, modules, onModule, remise, onRemettreAZero, onBadge }) {
  const [ecran, setEcran] = useState('maintenant')

  // La saisie et les onglets restent collés en bas, à portée du pouce. Quand
  // un panneau s'ouvre, c'est le haut qui rétrécit et défile, jamais les gros
  // boutons.
  return (
    <div className="h-dvh flex flex-col bg-papier">
      <main className="flex-1 min-h-0 overflow-y-auto px-4">
        {/* Collé en haut quand on fait défiler : changer de module reste à un
            tap. Pendant une saisie, la zone rétrécit et il laisse la place. */}
        <div className="sticky top-0 z-10 -mx-4 px-4 bg-papier pt-[max(0.5rem,env(safe-area-inset-top))]">
          <EnteteModule libelle={libelle} module="Passation" modules={modules} onModule={onModule} onAccueil={onAccueil} onBadge={onBadge} />
        </div>
        {ecran === 'maintenant' && <DepuisLeDernier items={items} actifs={actifs} />}
        {ecran === 'journee' && <EcranJournee items={items} actions={actions} prenom={prenom} actifs={actifs} remise={remise} onRemettreAZero={onRemettreAZero} />}
      </main>
      {ecran === 'maintenant' && (
        <ZoneSaisie items={items} actions={actions} deviceId={deviceId} enfantId={enfantId} actifs={actifs} />
      )}
      <Onglets actif={ecran} onChange={setEcran} />
    </div>
  )
}
