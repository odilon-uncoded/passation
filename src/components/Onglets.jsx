import { Clock, ListBullets } from '@phosphor-icons/react'

export const ONGLETS = [
  { id: 'maintenant', libelle: 'Maintenant', Icone: Clock },
  { id: 'journee', libelle: 'Journée', Icone: ListBullets },
]

// La barre des deux écrans, tout en bas, sous le pouce.
export default function Onglets({ actif, onChange }) {
  return (
    <nav
      aria-label="Écrans"
      className="grid grid-cols-2 border-t-2 border-filet bg-fond pb-[env(safe-area-inset-bottom)]"
    >
      {ONGLETS.map(({ id, libelle, Icone }) => {
        const estActif = actif === id
        return (
          <button
            key={id}
            type="button"
            aria-current={estActif ? 'page' : undefined}
            onClick={() => onChange(id)}
            className={`min-h-cible py-2 flex flex-col items-center justify-center gap-0.5 text-sm ${
              estActif ? 'font-bold text-canard' : 'text-doux'
            }`}
          >
            <span className={`px-5 py-0.5 rounded-full ${estActif ? 'bg-canardclair' : ''}`}>
              <Icone size={26} weight={estActif ? 'bold' : 'light'} />
            </span>
            {libelle}
          </button>
        )
      })}
    </nav>
  )
}
