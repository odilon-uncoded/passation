import { useEffect, useState } from 'react'
import { libelleSaisie } from '../domaine/libelles'
import { ilYa, timestampDepuisHeure } from '../domaine/temps'
import { Pastilles } from './ChampHeure'

export const DUREE_BANDEAU = 5000

// Le bandeau qui suit une saisie : ce qui vient d'être noté, Annuler, et en
// mode Maison de quoi corriger l'heure. Il se ferme seul après 5 s sans
// interaction. Toucher le bandeau relance le délai, et il reste ouvert tant
// que le champ "Autre heure" est affiché.
export default function Bandeau({ evenement, champ, reglable, onAnnuler, onRegler, onFermer, libelle }) {
  const [interaction, setInteraction] = useState(0)
  const [autreHeure, setAutreHeure] = useState(null)

  useEffect(() => {
    if (autreHeure !== null) return
    const t = setTimeout(onFermer, DUREE_BANDEAU)
    return () => clearTimeout(t)
  }, [interaction, autreHeure, onFermer])

  if (!evenement) return null

  // Un réveil ne peut pas précéder l'endormissement.
  const permis = (ts) => champ !== 'fin' || ts > evenement.timestamp
  const regler = (ts) => {
    if (!permis(ts)) return
    onRegler(ts)
    setInteraction((n) => n + 1)
  }
  const tsAutre = autreHeure ? timestampDepuisHeure(autreHeure) : null

  return (
    <div
      role="status"
      onPointerDown={() => setInteraction((n) => n + 1)}
      className="rounded-2xl border-2 border-canard bg-canardclair p-3 flex flex-col gap-3 shadow-md"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-lg font-semibold">{libelle ?? libelleSaisie(evenement, champ)}</p>
        <button
          type="button"
          onClick={onAnnuler}
          className="min-h-cible px-4 rounded-xl border-2 border-canard bg-fond text-canard font-semibold shrink-0"
        >
          Annuler
        </button>
      </div>

      {reglable && autreHeure === null && (
        <div className="flex flex-col gap-2">
          <Pastilles onChoisir={(min) => regler(ilYa(min))} estPermise={(min) => permis(ilYa(min))} />
          <button
            type="button"
            onClick={() => setAutreHeure('')}
            className="min-h-cible rounded-full bg-fond border-2 border-filet font-semibold"
          >
            Autre heure
          </button>
        </div>
      )}

      {reglable && autreHeure !== null && (
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            if (tsAutre === null || !permis(tsAutre)) return
            regler(tsAutre)
            setAutreHeure(null)
          }}
        >
          <input
            type="time"
            aria-label="Heure"
            autoFocus
            value={autreHeure}
            onChange={(e) => setAutreHeure(e.target.value)}
            className="flex-1 min-w-0 min-h-cible rounded-lg border-2 border-filet px-3 text-lg bg-fond"
          />
          <button
            type="submit"
            disabled={tsAutre === null || !permis(tsAutre)}
            className="min-h-cible px-5 rounded-lg bg-canard text-white font-semibold disabled:opacity-30"
          >
            OK
          </button>
        </form>
      )}
    </div>
  )
}
