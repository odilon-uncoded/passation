import { useState } from 'react'
import { LIBELLES_UNITE, formatDose, libelleSaisieSante, parseDose } from '../domaine/sante'
import ChoixQuand, { tsDepuisQuand } from './ChoixQuand'

const bouton = (actif) =>
  `min-h-cible rounded-xl text-lg font-semibold border-2 ${
    actif ? 'bg-doli text-white border-doli' : 'bg-fond text-encre border-filet'
  }`

// La dose s'ajoute au récapitulatif, rien n'est enregistré avant « Confirmer »,
// même avec « Maintenant » (2026-11-05). Avec « Maintenant », l'heure est celle
// du tap sur Confirmer (bandeau Annuler). La dose habituelle vient de la
// fiche ; on peut toujours taper une autre dose.
export default function SaisieMedicament({ medicament: reglage, onMaintenant, onEnregistrer }) {
  const [quand, setQuand] = useState('maintenant')
  const [heure, setHeure] = useState('')
  const [dose, setDose] = useState(null)
  const [libre, setLibre] = useState('')

  const unite = reglage.unite
  const ts = tsDepuisQuand(quand, heure)
  const libreValide = parseDose(libre, unite)
  const pret = dose != null && ts !== null
  const confirmer = () => (quand === 'maintenant' ? onMaintenant(dose) : onEnregistrer(dose, ts))

  return (
    <div className="flex flex-col gap-3 flex-1 min-h-0">
      <div className="flex flex-col gap-3 overflow-y-auto min-h-0">
        <ChoixQuand quand={quand} heure={heure} onQuand={setQuand} onHeure={setHeure} />
        {reglage.dose != null && (
          <button
            type="button"
            aria-label={`Dose habituelle ${formatDose(reglage.dose, unite)}`}
            aria-pressed={dose === reglage.dose}
            onClick={() => setDose(reglage.dose)}
            className={bouton(dose === reglage.dose)}
          >
            {formatDose(reglage.dose, unite)}
          </button>
        )}
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            if (libreValide !== null) setDose(libreValide)
          }}
        >
          <input
            type="text"
            inputMode="decimal"
            autoComplete="off"
            placeholder="Autre dose"
            aria-label={`Autre dose en ${LIBELLES_UNITE[unite]}`}
            value={libre}
            onChange={(e) => setLibre(e.target.value)}
            className="flex-1 min-w-0 min-h-cible rounded-xl border-2 border-filet px-3 text-lg bg-fond"
          />
          <button
            type="submit"
            disabled={libreValide === null}
            className={`${bouton(libreValide !== null && dose === libreValide && libreValide !== reglage.dose)} px-5 disabled:opacity-30`}
          >
            OK
          </button>
        </form>
      </div>
      <div aria-label="Récapitulatif" className="shrink-0 rounded-lg bg-fond border-2 border-encre p-2 flex items-center gap-2">
        <p className="flex-1 min-w-0 text-base font-semibold leading-snug">
          {pret
            ? libelleSaisieSante({ type: 'medicament', nom: reglage.nom, dose, unite, timestamp: ts })
            : ts === null
              ? 'Choisis l’heure et la dose.'
              : 'Choisis la dose.'}
        </p>
        <button
          type="button"
          disabled={!pret}
          onClick={confirmer}
          className="min-h-cible px-4 rounded-lg bg-doli text-white text-lg font-semibold disabled:opacity-30 shrink-0"
        >
          Confirmer
        </button>
      </div>
    </div>
  )
}
