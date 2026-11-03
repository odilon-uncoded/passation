import { useState } from 'react'
import { formatDuree, plageDepuisHeures, timestampDepuisHeure } from '../domaine/temps'
import { libelleSaisie } from '../domaine/libelles'
import ChampHeure from './ChampHeure'

// "Il dort maintenant" en un tap, ou une plage racontée après coup : "de 16h
// à 17h30". Sans heure de fin, le sommeil est en cours depuis l'heure du
// début. Rien n'est enregistré avant « Confirmer ».
export default function SaisieSommeil({ onMaintenant, onEnregistrer }) {
  const [de, setDe] = useState('')
  const [a, setA] = useState('')

  let champs = null
  if (de && a) champs = plageDepuisHeures(de, a)
  else if (de) champs = { timestamp: timestampDepuisHeure(de) }

  let recap = 'Heure de début ?'
  if (champs) {
    recap = libelleSaisie({ type: 'sommeil', ...champs })
    recap += champs.fin ? ` (${formatDuree(champs.fin - champs.timestamp)})` : ', en cours'
  }

  return (
    <div className="flex flex-col gap-3 flex-1 min-h-0">
      <div className="flex flex-col gap-4 overflow-y-auto min-h-0">
        <button
          type="button"
          onClick={onMaintenant}
          className="min-h-cible rounded-lg bg-canard text-white text-lg font-semibold"
        >
          Il dort maintenant
        </button>
        <p className="text-doux">Ou une heure racontée après coup :</p>
        <ChampHeure libelle="De" valeur={de} onChange={setDe} />
        <ChampHeure libelle="À" valeur={a} onChange={setA} />
      </div>
      <div aria-label="Récapitulatif" className="shrink-0 rounded-lg bg-fond border-2 border-encre p-2 flex items-center gap-2">
        <p className="flex-1 min-w-0 text-base font-semibold leading-snug">{recap}</p>
        <button
          type="button"
          disabled={!champs}
          onClick={() => onEnregistrer(champs)}
          className="min-h-cible px-4 rounded-lg bg-canard text-white text-lg font-semibold disabled:opacity-30 shrink-0"
        >
          Confirmer
        </button>
      </div>
    </div>
  )
}
