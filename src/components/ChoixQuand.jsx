import { ilYa, timestampDepuisHeure } from '../domaine/temps'

const MINUTES = [
  { min: 15, libelle: '15 min' },
  { min: 30, libelle: '30 min' },
  { min: 60, libelle: '1 h' },
]

const bouton = (actif) =>
  `min-h-cible rounded-full border-2 font-semibold ${
    actif ? 'bg-canard text-white border-encre' : 'bg-fond text-encre border-filet'
  }`

// L'heure d'une saisie : `quand` vaut 'maintenant', un nombre de minutes
// ("il y a 15 min") ou 'autre' (l'heure tapée dans `heure`). Null tant que
// 'autre' n'a pas d'heure.
export function tsDepuisQuand(quand, heure, maintenant = Date.now()) {
  if (quand === 'maintenant') return maintenant
  if (quand === 'autre') return heure ? timestampDepuisHeure(heure, maintenant) : null
  return ilYa(quand, maintenant)
}

// "Maintenant" est choisi d'office, mais toujours visible : on voit à quelle
// heure la saisie va tomber avant de la faire.
export default function ChoixQuand({ quand, heure, onQuand, onHeure }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          aria-pressed={quand === 'maintenant'}
          onClick={() => onQuand('maintenant')}
          className={bouton(quand === 'maintenant')}
        >
          Maintenant
        </button>
        <button
          type="button"
          aria-pressed={quand === 'autre'}
          onClick={() => onQuand('autre')}
          className={bouton(quand === 'autre')}
        >
          Autre heure
        </button>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-doux shrink-0">il y a</span>
        {MINUTES.map(({ min, libelle }) => (
          <button
            key={min}
            type="button"
            aria-pressed={quand === min}
            onClick={() => onQuand(min)}
            className={`flex-1 ${bouton(quand === min)}`}
          >
            {libelle}
          </button>
        ))}
      </div>
      {quand === 'autre' && (
        <input
          type="time"
          aria-label="Heure"
          value={heure}
          onChange={(e) => onHeure(e.target.value)}
          className="min-h-cible rounded-lg border-2 border-filet px-3 text-lg bg-fond"
        />
      )}
    </div>
  )
}
