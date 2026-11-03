import { useState } from 'react'
import { libelleSaisie } from '../domaine/libelles'
import { ChoixBiberon } from './Choix'
import ChoixQuand, { tsDepuisQuand } from './ChoixQuand'

// Maintenant : la quantité enregistre tout de suite, le bandeau permet de
// corriger. Une autre heure (celle que raconte la crèche) : la quantité
// s'ajoute au récapitulatif, rien n'est enregistré avant « Confirmer ».
export default function SaisieBiberon({ onMaintenant, onEnregistrer }) {
  const [quand, setQuand] = useState('maintenant')
  const [heure, setHeure] = useState('')
  const [quantite, setQuantite] = useState(undefined) // undefined : pas choisie, null : "?"
  const manuel = quand !== 'maintenant'
  const ts = tsDepuisQuand(quand, heure)
  const pret = manuel && quantite !== undefined && ts !== null

  const changerQuand = (q) => {
    setQuand(q)
    if (q === 'maintenant') setQuantite(undefined)
  }
  const choisir = (q) => (manuel ? setQuantite(q) : onMaintenant(q))

  return (
    <div className="flex flex-col gap-3 flex-1 min-h-0">
      <div className="flex flex-col gap-3 overflow-y-auto min-h-0">
        <ChoixQuand quand={quand} heure={heure} onQuand={changerQuand} onHeure={setHeure} />
        <ChoixBiberon valeur={quantite} onChoisir={choisir} />
      </div>
      {manuel && (
        <div aria-label="Récapitulatif" className="shrink-0 rounded-lg bg-fond border-2 border-encre p-2 flex items-center gap-2">
          <p className="flex-1 min-w-0 text-base font-semibold leading-snug">
            {pret ? libelleSaisie({ type: 'biberon', quantite, timestamp: ts }) : 'Choisis l’heure et la quantité.'}
          </p>
          <button
            type="button"
            disabled={!pret}
            onClick={() => onEnregistrer(quantite, ts)}
            className="min-h-cible px-4 rounded-lg bg-canard text-white text-lg font-semibold disabled:opacity-30 shrink-0"
          >
            Confirmer
          </button>
        </div>
      )}
    </div>
  )
}
