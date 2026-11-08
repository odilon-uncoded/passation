import { useState } from 'react'
import { libelleSaisie } from '../domaine/libelles'
import { ChoixHumeur } from './Choix'

// Comme la selle : le mot choisi s'ajoute au récapitulatif, rien n'est
// enregistré avant « Confirmer ». L'heure est celle du tap, corrigeable dans
// le bandeau.
export default function SaisieHumeur({ onEnregistrer }) {
  const [humeur, setHumeur] = useState(null)
  return (
    <div className="flex flex-col gap-3">
      <ChoixHumeur valeur={humeur} onChoisir={setHumeur} />
      <div aria-label="Récapitulatif" className="shrink-0 rounded-lg bg-fond border-2 border-encre p-2 flex items-center gap-2">
        <p className="flex-1 min-w-0 text-base font-semibold leading-snug">
          {humeur ? libelleSaisie({ type: 'humeur', humeur, timestamp: Date.now() }) : 'Choisis un mot.'}
        </p>
        <button
          type="button"
          disabled={!humeur}
          onClick={() => onEnregistrer(humeur)}
          className="min-h-cible px-4 rounded-lg bg-canard text-white text-lg font-semibold disabled:opacity-30 shrink-0"
        >
          Confirmer
        </button>
      </div>
    </div>
  )
}
