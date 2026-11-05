import { useState } from 'react'
import { libelleSaisie } from '../domaine/libelles'
import { ChoixBiberon } from './Choix'
import ChoixQuand, { tsDepuisQuand } from './ChoixQuand'

// La quantité s'ajoute au récapitulatif, rien n'est enregistré avant
// « Confirmer », même avec « Maintenant » (décision du 2026-11-05 : sans
// bouton de confirmation, on ne sait pas si c'est enregistré).
// Avec « Maintenant », l'heure est prise au moment de Confirmer, et le bandeau
// permet encore de la corriger.
export default function SaisieBiberon({ onMaintenant, onEnregistrer }) {
  const [quand, setQuand] = useState('maintenant')
  const [heure, setHeure] = useState('')
  const [quantite, setQuantite] = useState(undefined) // undefined : pas choisie, null : "?"
  const ts = tsDepuisQuand(quand, heure)
  const pret = quantite !== undefined && ts !== null

  const confirmer = () => (quand === 'maintenant' ? onMaintenant(quantite) : onEnregistrer(quantite, ts))

  return (
    <div className="flex flex-col gap-3 flex-1 min-h-0">
      <div className="flex flex-col gap-3 overflow-y-auto min-h-0">
        <ChoixQuand quand={quand} heure={heure} onQuand={setQuand} onHeure={setHeure} />
        <ChoixBiberon valeur={quantite} onChoisir={setQuantite} />
      </div>
      <div aria-label="Récapitulatif" className="shrink-0 rounded-lg bg-fond border-2 border-encre p-2 flex items-center gap-2">
        <p className="flex-1 min-w-0 text-base font-semibold leading-snug">
          {pret
            ? libelleSaisie({ type: 'biberon', quantite, timestamp: ts })
            : ts === null
              ? 'Choisis l’heure et la quantité.'
              : 'Choisis la quantité.'}
        </p>
        <button
          type="button"
          disabled={!pret}
          onClick={confirmer}
          className="min-h-cible px-4 rounded-lg bg-canard text-white text-lg font-semibold disabled:opacity-30 shrink-0"
        >
          Confirmer
        </button>
      </div>
    </div>
  )
}
