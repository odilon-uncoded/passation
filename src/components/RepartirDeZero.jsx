import { useState } from 'react'
import { heureCourte } from '../domaine/temps'

// En bas de la Journée, loin de la saisie : une action rare, pour reprendre
// après des jours sans rien noter. Second tap pour confirmer, Annuler ensuite.
export default function RepartirDeZero({ remise, onRemettre, onAnnuler }) {
  const [armee, setArmee] = useState(false)
  const [faite, setFaite] = useState(false)

  if (faite && remise) {
    return (
      <div role="status" className="rounded-2xl border-2 border-canard bg-canardclair p-3 flex items-center justify-between gap-3 mb-4">
        <p className="text-lg font-semibold">Reparti de zéro à {heureCourte(remise.le)}</p>
        <button
          type="button"
          onClick={() => {
            onAnnuler()
            setFaite(false)
          }}
          className="min-h-cible px-4 rounded-xl border-2 border-canard bg-fond text-canard font-semibold shrink-0"
        >
          Annuler
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2 pb-6">
      {armee && <p className="text-lg">Tout ce qui est noté jusqu'ici sera masqué. Rien n'est effacé.</p>}
      <button
        type="button"
        onClick={() => {
          if (!armee) return setArmee(true)
          onRemettre()
          setArmee(false)
          setFaite(true)
        }}
        className="min-h-cible rounded-2xl border-2 border-encre text-lg font-semibold"
      >
        {armee ? 'Toucher encore pour repartir de zéro' : 'Repartir de zéro'}
      </button>
    </div>
  )
}
