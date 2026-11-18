import { useState } from 'react'
import { libelleSaisie } from '../domaine/libelles'
import { ChoixSelle } from './Choix'
import ChoixQuand, { tsDepuisQuand } from './ChoixQuand'
import Recapitulatif from './Recapitulatif'

// Comme toutes les saisies : l'heure (Maintenant d'office), le type, puis le
// récapitulatif à confirmer. Avec « Maintenant », l'heure est celle du tap sur
// Confirmer, corrigeable dans le bandeau.
export default function SaisieSelle({ onMaintenant, onEnregistrer }) {
  const [quand, setQuand] = useState('maintenant')
  const [heure, setHeure] = useState('')
  const [selleType, setSelleType] = useState(null)
  const ts = tsDepuisQuand(quand, heure)
  const pret = selleType != null && ts !== null
  const confirmer = () => (quand === 'maintenant' ? onMaintenant(selleType) : onEnregistrer(selleType, ts))

  return (
    <div className="flex flex-col gap-3 flex-1 min-h-0">
      <div className="flex flex-col gap-3 overflow-y-auto min-h-0 [&>*]:shrink-0">
        <ChoixQuand quand={quand} heure={heure} onQuand={setQuand} onHeure={setHeure} />
        <ChoixSelle valeur={selleType} onChoisir={setSelleType} />
      </div>
      <Recapitulatif
        pret={pret}
        onConfirmer={confirmer}
        texte={
          pret
            ? libelleSaisie({ type: 'selle', selleType, timestamp: ts })
            : ts === null
              ? 'Choisis l’heure et le type.'
              : 'Choisis le type.'
        }
      />
    </div>
  )
}
