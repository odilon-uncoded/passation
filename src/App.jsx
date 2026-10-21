import { useState } from 'react'
import { useLocalCollection } from './hooks/useLocalCollection'
import { useDeviceId } from './hooks/useDeviceId'
import { CLE_EVENEMENTS, SOURCES } from './domaine/evenements'
import ZoneSaisie from './components/ZoneSaisie'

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

  return (
    <div className="min-h-dvh flex flex-col">
      {/* "Depuis le dernier..." arrive avec la tranche (c). */}
      <main className="flex-1 p-4">
        <h1 className="text-2xl font-bold">Passation</h1>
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
