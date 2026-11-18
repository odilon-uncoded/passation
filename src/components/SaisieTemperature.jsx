import { useState } from 'react'
import { DEGRES_MAX, DEGRES_MIN, libelleSaisieSante, parseDegres } from '../domaine/sante'
import ChoixQuand, { tsDepuisQuand } from './ChoixQuand'
import Recapitulatif from './Recapitulatif'

// Comme toutes les saisies : l'heure (Maintenant d'office), la valeur, puis le
// récapitulatif à confirmer. Avec « Maintenant », l'heure est celle du tap sur
// Confirmer, corrigeable dans le bandeau.
export default function SaisieTemperature({ onMaintenant, onEnregistrer }) {
  const [quand, setQuand] = useState('maintenant')
  const [heure, setHeure] = useState('')
  const [texte, setTexte] = useState('')
  const degres = parseDegres(texte)
  const ts = tsDepuisQuand(quand, heure)
  const pret = degres !== null && ts !== null
  const invalide = texte.trim() !== '' && degres === null
  const confirmer = () => (quand === 'maintenant' ? onMaintenant(degres) : onEnregistrer(degres, ts))

  return (
    <div className="flex flex-col gap-3 flex-1 min-h-0">
      <div className="flex flex-col gap-3 overflow-y-auto min-h-0 [&>*]:shrink-0">
        <ChoixQuand quand={quand} heure={heure} onQuand={setQuand} onHeure={setHeure} />
        <label className="flex items-center gap-3">
          <span className="font-semibold shrink-0">Degrés</span>
          <input
            type="text"
            inputMode="decimal"
            autoComplete="off"
            placeholder="38,4"
            aria-label="Température en degrés"
            aria-invalid={invalide}
            value={texte}
            onChange={(e) => setTexte(e.target.value)}
            className="flex-1 min-w-0 min-h-cible rounded-xl border-2 border-filet px-3 text-lg bg-fond"
          />
          <span className="text-lg text-doux">°C</span>
        </label>
        {invalide && (
          <p role="alert" className="text-temp font-semibold">
            Entre {DEGRES_MIN} et {DEGRES_MAX}, avec une décimale au plus.
          </p>
        )}
      </div>
      <Recapitulatif
        pret={pret}
        onConfirmer={confirmer}
        texte={
          pret
            ? libelleSaisieSante({ type: 'temperature', degres, timestamp: ts })
            : ts === null
              ? 'Choisis l’heure et tape la température.'
              : 'Tape la température.'
        }
      />
    </div>
  )
}
