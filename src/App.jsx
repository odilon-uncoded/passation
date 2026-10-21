import { useState } from 'react'
import { useLocalCollection } from './hooks/useLocalCollection'
import { useDeviceId } from './hooks/useDeviceId'
import { CLE_EVENEMENTS, SOURCES } from './domaine/evenements'
import ZoneSaisie from './components/ZoneSaisie'
import DepuisLeDernier from './components/DepuisLeDernier'
import EcranJournee from './components/EcranJournee'
import EcranResume from './components/EcranResume'
import Onglets from './components/Onglets'

const CLE_SOURCE = 'ps-source'
// Le prénom a sa propre clé : il n'entre jamais dans un événement ni dans
// l'export.
const CLE_PRENOM = 'ps-prenom'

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

function lireSource() {
  const s = lire(CLE_SOURCE)
  return SOURCES.includes(s) ? s : 'maison'
}

// La collection est montée ici et nulle part ailleurs : useLocalCollection ne
// partage pas son état entre deux instances.
export default function App() {
  const [items, actions] = useLocalCollection(CLE_EVENEMENTS)
  const deviceId = useDeviceId()
  const [source, setSource] = useState(lireSource)
  const [prenom, setPrenom] = useState(() => lire(CLE_PRENOM) ?? '')
  const [ecran, setEcran] = useState('maintenant')

  const changerSource = (s) => {
    setSource(s)
    ecrire(CLE_SOURCE, s)
  }

  const changerPrenom = (p) => {
    setPrenom(p)
    ecrire(CLE_PRENOM, p.trim() ? p : null)
  }

  // La saisie et les onglets restent collés en bas, à portée du pouce. Quand
  // un panneau s'ouvre, c'est le haut qui rétrécit et défile, jamais les gros
  // boutons.
  return (
    <div className="h-dvh flex flex-col">
      <main className="flex-1 min-h-0 overflow-y-auto px-4 pt-[max(1rem,env(safe-area-inset-top))]">
        {ecran === 'maintenant' && <DepuisLeDernier items={items} />}
        {ecran === 'journee' && <EcranJournee items={items} actions={actions} />}
        {ecran === 'resume' && <EcranResume items={items} prenom={prenom} onPrenom={changerPrenom} />}
      </main>
      {ecran === 'maintenant' && (
        <ZoneSaisie
          items={items}
          actions={actions}
          source={source}
          onSource={changerSource}
          deviceId={deviceId}
        />
      )}
      <Onglets actif={ecran} onChange={setEcran} />
    </div>
  )
}
