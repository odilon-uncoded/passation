import { useState } from 'react'
import { libelleSaisie } from '../domaine/libelles'
import { ChoixBiberon } from './Choix'
import ChoixQuand, { tsDepuisQuand } from './ChoixQuand'
import Recapitulatif from './Recapitulatif'
import { quantitesRapides } from '../domaine/quantites'

// La quantité s'ajoute au récapitulatif, rien n'est enregistré avant
// « Confirmer », même avec « Maintenant » (décision du 2026-11-05 : sans
// bouton de confirmation, on ne sait pas si c'est enregistré).
// La dernière quantité connue est choisie d'office et les choix se centrent
// dessus (2026-11-28) : un biberon habituel, c'est Biberon puis Confirmer.
// Avec « Maintenant », l'heure est prise au moment de Confirmer, et le bandeau
// permet encore de la corriger.
export default function SaisieBiberon({ derniere = null, onMaintenant, onEnregistrer }) {
  const [quand, setQuand] = useState('maintenant')
  const [heure, setHeure] = useState('')
  const [quantites] = useState(() => quantitesRapides(derniere))
  const [quantite, setQuantite] = useState(derniere ?? undefined) // undefined : pas choisie, null : "?"
  const ts = tsDepuisQuand(quand, heure)
  const pret = quantite !== undefined && ts !== null

  const confirmer = () => (quand === 'maintenant' ? onMaintenant(quantite) : onEnregistrer(quantite, ts))

  return (
    <div className="flex flex-col gap-3 flex-1 min-h-0">
      <div className="flex flex-col gap-3 overflow-y-auto min-h-0 [&>*]:shrink-0">
        <ChoixQuand quand={quand} heure={heure} onQuand={setQuand} onHeure={setHeure} />
        <ChoixBiberon valeur={quantite} quantites={quantites} onChoisir={setQuantite} />
      </div>
      <Recapitulatif
        pret={pret}
        onConfirmer={confirmer}
        texte={
          pret
            ? libelleSaisie({ type: 'biberon', quantite, timestamp: ts })
            : ts === null
              ? 'Choisis l’heure et la quantité.'
              : 'Choisis la quantité.'
        }
      />
    </div>
  )
}
