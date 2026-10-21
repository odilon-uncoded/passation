import { ilYa, heureInput } from '../domaine/temps'

export const PASTILLES = [
  { min: 15, libelle: '15 min' },
  { min: 30, libelle: '30 min' },
  { min: 60, libelle: '1 h' },
]

// La rangée "il y a 15 min / 30 min / 1 h". `estPermise` grise une pastille
// qui donnerait une heure impossible (un réveil avant l'endormissement).
export function Pastilles({ onChoisir, estPermise = () => true }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-doux shrink-0">il y a</span>
      {PASTILLES.map(({ min, libelle }) => (
        <button
          key={min}
          type="button"
          disabled={!estPermise(min)}
          onClick={() => onChoisir(min)}
          className="flex-1 min-h-cible rounded-full bg-fond border-2 border-filet font-semibold disabled:opacity-30"
        >
          {libelle}
        </button>
      ))}
    </div>
  )
}

// Un champ d'heure natif (la roue iOS), vide à l'ouverture, avec les pastilles
// pour le remplir d'un tap.
export default function ChampHeure({ libelle, valeur, onChange }) {
  return (
    <div className="flex flex-col gap-2">
      <label className="flex items-center gap-3">
        <span className="w-12 font-semibold">{libelle}</span>
        <input
          type="time"
          value={valeur}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 min-w-0 min-h-cible rounded-lg border-2 border-filet px-3 text-lg bg-fond"
        />
      </label>
      <Pastilles onChoisir={(min) => onChange(heureInput(ilYa(min)))} />
    </div>
  )
}
