import { useState } from 'react'
import { libelleSaisie } from '../domaine/libelles'
import { ChoixHumeur } from './Choix'
import ChoixQuand, { tsDepuisQuand } from './ChoixQuand'
import Recapitulatif from './Recapitulatif'

// Comme toutes les saisies : l'heure (Maintenant d'office), le mot, puis le
// récapitulatif à confirmer. Avec « Maintenant », l'heure est celle du tap sur
// Confirmer, corrigeable dans le bandeau.
export default function SaisieHumeur({ onMaintenant, onEnregistrer }) {
  const [quand, setQuand] = useState('maintenant')
  const [heure, setHeure] = useState('')
  const [humeur, setHumeur] = useState(null)
  const ts = tsDepuisQuand(quand, heure)
  const pret = humeur != null && ts !== null
  const confirmer = () => (quand === 'maintenant' ? onMaintenant(humeur) : onEnregistrer(humeur, ts))

  return (
    <div className="flex flex-col gap-3 flex-1 min-h-0">
      <div className="flex flex-col gap-3 overflow-y-auto min-h-0 [&>*]:shrink-0">
        <ChoixQuand quand={quand} heure={heure} onQuand={setQuand} onHeure={setHeure} />
        <ChoixHumeur valeur={humeur} onChoisir={setHumeur} />
      </div>
      <Recapitulatif
        pret={pret}
        onConfirmer={confirmer}
        texte={
          pret
            ? libelleSaisie({ type: 'humeur', humeur, timestamp: ts })
            : ts === null
              ? 'Choisis l’heure et un mot.'
              : 'Choisis un mot.'
        }
      />
    </div>
  )
}
