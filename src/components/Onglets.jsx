import { Clock, ListBullets, TextAlignLeft } from '@phosphor-icons/react'

export const ONGLETS = [
  { id: 'maintenant', libelle: 'Maintenant', Icone: Clock },
  { id: 'journee', libelle: 'Journée', Icone: ListBullets },
  { id: 'resume', libelle: 'Résumé', Icone: TextAlignLeft },
]

// La barre des trois écrans, tout en bas, sous le pouce.
export default function Onglets({ actif, onChange }) {
  return (
    <nav
      aria-label="Écrans"
      className="grid grid-cols-3 border-t-2 border-filet bg-fond pb-[env(safe-area-inset-bottom)]"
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
              estActif ? 'font-bold text-encre' : 'text-doux'
            }`}
          >
            <Icone size={26} weight={estActif ? 'bold' : 'light'} />
            {libelle}
          </button>
        )
      })}
    </nav>
  )
}
