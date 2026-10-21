import { useState } from 'react'
import { useLocalCollection } from './hooks/useLocalCollection'
import { useDeviceId } from './hooks/useDeviceId'
import { CLE_EVENEMENTS, SOURCES } from './domaine/evenements'
import ZoneSaisie from './components/ZoneSaisie'
import DepuisLeDernier from './components/DepuisLeDernier'

const CLE_SOURCE = 'ps-source'

function lireSource() {
  try {
    const s = localStorage.getItem(CLE_SOURCE)
    return SOURCES.includes(s) ? s : 'maison'
  } catch {
    return 'maison'
  }
}

// La collection est montée ici et nulle part ailleurs : useLocalCollection ne
// partage pas son état entre deux instances.
export default function App() {
  const [items, actions] = useLocalCollection(CLE_EVENEMENTS)
  const deviceId = useDeviceId()
  const [source, setSource] = useState(lireSource)

  const changerSource = (s) => {
    setSource(s)
    try { localStorage.setItem(CLE_SOURCE, s) } catch { /* ok */ }
  }

  // La saisie reste collée en bas, à portée du pouce. Quand un panneau
  // s'ouvre, c'est le haut qui rétrécit et défile, jamais les gros boutons.
  return (
    <div className="h-dvh flex flex-col">
      <main className="flex-1 min-h-0 overflow-y-auto px-4 pt-[max(1rem,env(safe-area-inset-top))]">
        <DepuisLeDernier items={items} />
      </main>
      <ZoneSaisie
        items={items}
        actions={actions}
        source={source}
        onSource={changerSource}
        deviceId={deviceId}
      />
    </div>
  )
}
