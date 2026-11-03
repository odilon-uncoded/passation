import { useState } from 'react'
import { DEGRES_MAX, DEGRES_MIN, libelleSaisieSante, parseDegres } from '../domaine/sante'
import ChoixQuand, { tsDepuisQuand } from './ChoixQuand'

// Combien et à quelle heure. Une valeur tapée se vérifie : toujours un
// récapitulatif à confirmer, même pour « maintenant ».
export default function SaisieTemperature({ onEnregistrer }) {
  const [quand, setQuand] = useState('maintenant')
  const [heure, setHeure] = useState('')
  const [texte, setTexte] = useState('')
  const degres = parseDegres(texte)
  const ts = tsDepuisQuand(quand, heure)
  const pret = degres !== null && ts !== null
  const invalide = texte.trim() !== '' && degres === null

  return (
    <div className="flex flex-col gap-3 flex-1 min-h-0">
      <div className="flex flex-col gap-3 overflow-y-auto min-h-0">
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
      <div aria-label="Récapitulatif" className="shrink-0 rounded-lg bg-fond border-2 border-encre p-2 flex items-center gap-2">
        <p className="flex-1 min-w-0 text-base font-semibold leading-snug">
          {pret ? libelleSaisieSante({ type: 'temperature', degres, timestamp: ts }) : 'Tape la température.'}
        </p>
        <button
          type="button"
          disabled={!pret}
          onClick={() => onEnregistrer(degres, ts)}
          className="min-h-cible px-4 rounded-lg bg-temp text-white text-lg font-semibold disabled:opacity-30 shrink-0"
        >
          Confirmer
        </button>
      </div>
    </div>
  )
}
