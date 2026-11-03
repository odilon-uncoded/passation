import { useState } from 'react'
import { BOUFFEES_MAX, BOUFFEES_RAPIDES, libelleSaisieSante } from '../domaine/sante'
import ChoixQuand, { tsDepuisQuand } from './ChoixQuand'

const bouton = (actif) =>
  `min-h-cible rounded-xl text-lg font-semibold border-2 ${
    actif ? 'bg-ventoline text-white border-ventoline' : 'bg-fond text-encre border-filet'
  }`

// Le nombre de bouffées : des choix rapides et un champ libre. Les nombres
// proposés ne sont pas des conseils, juste des raccourcis de saisie.
export function ChoixBouffees({ valeur, onChoisir }) {
  const [libre, setLibre] = useState(valeur != null && !BOUFFEES_RAPIDES.includes(valeur) ? String(valeur) : '')
  const n = parseInt(libre, 10)
  const libreValide = Number.isInteger(n) && n > 0 && n <= BOUFFEES_MAX

  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-6 gap-2">
        {BOUFFEES_RAPIDES.map((q) => (
          <button
            key={q}
            type="button"
            aria-label={`${q} bouffée${q > 1 ? 's' : ''}`}
            onClick={() => onChoisir(q)}
            className={bouton(valeur === q)}
          >
            {q}
          </button>
        ))}
      </div>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          if (libreValide) onChoisir(n)
        }}
      >
        <input
          type="number"
          inputMode="numeric"
          min="1"
          max={BOUFFEES_MAX}
          placeholder="Autre nombre"
          aria-label="Autre nombre de bouffées"
          value={libre}
          onChange={(e) => setLibre(e.target.value)}
          className="flex-1 min-w-0 min-h-cible rounded-xl border-2 border-filet px-3 text-lg bg-fond"
        />
        <button
          type="submit"
          disabled={!libreValide}
          className={`${bouton(libreValide && valeur === n && !BOUFFEES_RAPIDES.includes(n))} px-5 disabled:opacity-30`}
        >
          OK
        </button>
      </form>
    </div>
  )
}

// Maintenant : le nombre de bouffées enregistre tout de suite, le bandeau
// permet de corriger. Une autre heure : récapitulatif à confirmer.
export default function SaisieVentoline({ onMaintenant, onEnregistrer }) {
  const [quand, setQuand] = useState('maintenant')
  const [heure, setHeure] = useState('')
  const [bouffees, setBouffees] = useState(null)
  const manuel = quand !== 'maintenant'
  const ts = tsDepuisQuand(quand, heure)
  const pret = manuel && bouffees != null && ts !== null

  const changerQuand = (q) => {
    setQuand(q)
    if (q === 'maintenant') setBouffees(null)
  }
  const choisir = (n) => (manuel ? setBouffees(n) : onMaintenant(n))

  return (
    <div className="flex flex-col gap-3 flex-1 min-h-0">
      <div className="flex flex-col gap-3 overflow-y-auto min-h-0">
        <ChoixQuand quand={quand} heure={heure} onQuand={changerQuand} onHeure={setHeure} />
        <ChoixBouffees valeur={bouffees} onChoisir={choisir} />
      </div>
      {manuel && (
        <div aria-label="Récapitulatif" className="shrink-0 rounded-lg bg-fond border-2 border-encre p-2 flex items-center gap-2">
          <p className="flex-1 min-w-0 text-base font-semibold leading-snug">
            {pret ? libelleSaisieSante({ type: 'ventoline', bouffees, timestamp: ts }) : 'Choisis l’heure et le nombre de bouffées.'}
          </p>
          <button
            type="button"
            disabled={!pret}
            onClick={() => onEnregistrer(bouffees, ts)}
            className="min-h-cible px-4 rounded-lg bg-ventoline text-white text-lg font-semibold disabled:opacity-30 shrink-0"
          >
            Confirmer
          </button>
        </div>
      )}
    </div>
  )
}
