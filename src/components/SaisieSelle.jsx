import { useState } from 'react'
import { libelleSaisie } from '../domaine/libelles'
import { ChoixSelle } from './Choix'

// Le type s'ajoute au récapitulatif, rien n'est enregistré avant « Confirmer »
// (2026-11-05). L'heure est celle du tap sur Confirmer, corrigeable dans le bandeau.
export default function SaisieSelle({ onEnregistrer }) {
  const [selleType, setSelleType] = useState(null)
  return (
    <div className="flex flex-col gap-3">
      <ChoixSelle valeur={selleType} onChoisir={setSelleType} />
      <div aria-label="Récapitulatif" className="shrink-0 rounded-lg bg-fond border-2 border-encre p-2 flex items-center gap-2">
        <p className="flex-1 min-w-0 text-base font-semibold leading-snug">
          {selleType ? libelleSaisie({ type: 'selle', selleType, timestamp: Date.now() }) : 'Choisis le type.'}
        </p>
        <button
          type="button"
          disabled={!selleType}
          onClick={() => onEnregistrer(selleType)}
          className="min-h-cible px-4 rounded-lg bg-canard text-white text-lg font-semibold disabled:opacity-30 shrink-0"
        >
          Confirmer
        </button>
      </div>
    </div>
  )
}
