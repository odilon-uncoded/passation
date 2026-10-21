import { House, Buildings } from '@phosphor-icons/react'

const OPTIONS = [
  { id: 'maison', libelle: 'Maison', Icone: House },
  { id: 'creche', libelle: 'Crèche', Icone: Buildings },
]

// Qui me donne l'info : je l'ai vu (maison), ou la crèche me la dicte.
export default function Interrupteur({ source, onChange }) {
  return (
    <div role="radiogroup" aria-label="Source des saisies" className="flex rounded-lg bg-surface p-1">
      {OPTIONS.map(({ id, libelle, Icone }) => {
        const actif = source === id
        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={actif}
            onClick={() => onChange(id)}
            className={`flex-1 min-h-cible flex items-center justify-center gap-2 rounded-md font-semibold ${
              actif ? 'bg-encre text-fond' : 'text-encre'
            }`}
          >
            <Icone size={22} weight={actif ? 'bold' : 'regular'} />
            {libelle}
          </button>
        )
      })}
    </div>
  )
}
