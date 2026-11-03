import { useState } from 'react'
import { formatDose, libelleSaisieSante, parseDose } from '../domaine/sante'
import ChoixQuand, { tsDepuisQuand } from './ChoixQuand'

const bouton = (actif) =>
  `min-h-cible rounded-xl text-lg font-semibold border-2 ${
    actif ? 'bg-doli text-white border-doli' : 'bg-fond text-encre border-filet'
  }`

// Maintenant : choisir la dose enregistre tout de suite (bandeau Annuler).
// Une autre heure : récapitulatif à confirmer. La dose habituelle vient du
// réglage saisi ; on peut toujours taper une autre dose.
export default function SaisieDoliprane({ reglage, onMaintenant, onEnregistrer, onRegler }) {
  const [quand, setQuand] = useState('maintenant')
  const [heure, setHeure] = useState('')
  const [dose, setDose] = useState(null)
  const [libre, setLibre] = useState('')

  if (!reglage) {
    return (
      <div className="flex flex-col gap-3">
        <p className="text-lg">Choisis d'abord l'unité de la dose (mg ou ml), d'après l'ordonnance.</p>
        <button type="button" onClick={onRegler} className="min-h-cible rounded-xl bg-doli text-white text-lg font-semibold">
          Régler le Doliprane
        </button>
      </div>
    )
  }

  const unite = reglage.unite
  const manuel = quand !== 'maintenant'
  const ts = tsDepuisQuand(quand, heure)
  const libreValide = parseDose(libre, unite)
  const pret = manuel && dose != null && ts !== null

  const changerQuand = (q) => {
    setQuand(q)
    if (q === 'maintenant') setDose(null)
  }
  const choisir = (n) => (manuel ? setDose(n) : onMaintenant(n))

  return (
    <div className="flex flex-col gap-3 flex-1 min-h-0">
      <div className="flex flex-col gap-3 overflow-y-auto min-h-0">
        <ChoixQuand quand={quand} heure={heure} onQuand={changerQuand} onHeure={setHeure} />
        {reglage.dose != null && (
          <button
            type="button"
            aria-label={`Dose habituelle ${formatDose(reglage.dose, unite)}`}
            aria-pressed={dose === reglage.dose}
            onClick={() => choisir(reglage.dose)}
            className={bouton(dose === reglage.dose)}
          >
            {formatDose(reglage.dose, unite)}
          </button>
        )}
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            if (libreValide !== null) choisir(libreValide)
          }}
        >
          <input
            type="text"
            inputMode="decimal"
            autoComplete="off"
            placeholder={`Autre dose (${unite})`}
            aria-label={`Autre dose en ${unite}`}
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
      {manuel && (
        <div aria-label="Récapitulatif" className="shrink-0 rounded-lg bg-fond border-2 border-encre p-2 flex items-center gap-2">
          <p className="flex-1 min-w-0 text-base font-semibold leading-snug">
            {pret ? libelleSaisieSante({ type: 'doliprane', dose, unite, timestamp: ts }) : 'Choisis l’heure et la dose.'}
          </p>
          <button
            type="button"
            disabled={!pret}
            onClick={() => onEnregistrer(dose, ts)}
            className="min-h-cible px-4 rounded-lg bg-doli text-white text-lg font-semibold disabled:opacity-30 shrink-0"
          >
            Confirmer
          </button>
        </div>
      )}
    </div>
  )
}
