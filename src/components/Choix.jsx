import { useState } from 'react'
import { HUMEURS, QUANTITE_MAX, SELLE_TYPES } from '../domaine/evenements'

// Le même bouton de choix partout, Passation et Santé : canard quand il est
// choisi.
export const bouton = (actif) =>
  `min-h-cible rounded-lg text-lg font-semibold border-2 ${
    actif ? 'bg-canard text-white border-encre' : 'bg-fond text-encre border-encre'
  }`

// Les quantités viennent de `quantitesRapides` (centrées sur le dernier
// biberon). Le "?" vaut null : la quantité n'est pas connue.
// Une quantité libre (135) s'affiche dans le champ.
export function ChoixBiberon({ valeur, quantites, onChoisir }) {
  const [libre, setLibre] = useState(valeur != null && !quantites.includes(valeur) ? String(valeur) : '')
  const q = parseInt(libre, 10)
  const libreValide = Number.isInteger(q) && q > 0 && q <= QUANTITE_MAX

  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-5 gap-2">
        {quantites.map((v) => (
          <button key={v} type="button" aria-pressed={valeur === v} onClick={() => onChoisir(v)} className={bouton(valeur === v)}>
            {v}
          </button>
        ))}
      </div>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          if (libreValide) onChoisir(q)
        }}
      >
        <input
          type="number"
          inputMode="numeric"
          min="1"
          max={QUANTITE_MAX}
          placeholder="Autre (ml)"
          aria-label="Autre quantité en ml"
          value={libre}
          onChange={(e) => setLibre(e.target.value)}
          className="flex-1 min-w-0 min-h-cible rounded-lg border-2 border-filet px-3 text-lg"
        />
        <button
          type="submit"
          disabled={!libreValide}
          className={`${bouton(libreValide && valeur === q && !quantites.includes(q))} px-5 disabled:opacity-30`}
        >
          OK
        </button>
        <button
          type="button"
          aria-label="Quantité inconnue"
          aria-pressed={valeur === null}
          onClick={() => onChoisir(null)}
          className={`${bouton(valeur === null)} w-cible shrink-0`}
        >
          ?
        </button>
      </form>
    </div>
  )
}

export function ChoixSelle({ valeur, onChoisir }) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {SELLE_TYPES.map((s) => (
        <button key={s.id} type="button" onClick={() => onChoisir(s.id)} className={bouton(valeur === s.id)}>
          {s.libelle}
        </button>
      ))}
    </div>
  )
}

export function ChoixHumeur({ valeur, onChoisir }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {HUMEURS.map((h) => (
        <button key={h.id} type="button" onClick={() => onChoisir(h.id)} className={bouton(valeur === h.id)}>
          {h.libelle}
        </button>
      ))}
    </div>
  )
}
