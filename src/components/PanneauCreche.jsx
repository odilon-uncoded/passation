import { useState } from 'react'
import { timestampDepuisHeure, plageDepuisHeures } from '../domaine/temps'
import { ChoixBiberon, ChoixSelle } from './Choix'
import ChampHeure from './ChampHeure'

// Mode Crèche : l'info est dictée après coup, donc l'heure est demandée avant
// d'enregistrer. Champs vides à l'ouverture, Enregistrer grisé tant qu'il
// manque quelque chose : une valeur pré-remplie ne part jamais par erreur.
export default function PanneauCreche({ type, onEnregistrer }) {
  const [quantite, setQuantite] = useState(undefined) // undefined : pas choisie, null : "?"
  const [selleType, setSelleType] = useState(null)
  const [heure, setHeure] = useState('')
  const [de, setDe] = useState('')
  const [a, setA] = useState('')

  let champs = null
  if (type === 'biberon' && quantite !== undefined && heure) {
    champs = { quantite, timestamp: timestampDepuisHeure(heure) }
  } else if (type === 'selle' && selleType && heure) {
    champs = { selleType, timestamp: timestampDepuisHeure(heure) }
  } else if (type === 'sommeil') {
    champs = plageDepuisHeures(de, a)
  }

  return (
    <div className="flex flex-col gap-4">
      {type === 'biberon' && <ChoixBiberon valeur={quantite} onChoisir={setQuantite} />}
      {type === 'selle' && <ChoixSelle valeur={selleType} onChoisir={setSelleType} />}
      {type === 'sommeil' ? (
        <>
          <ChampHeure libelle="De" valeur={de} onChange={setDe} />
          <ChampHeure libelle="À" valeur={a} onChange={setA} />
        </>
      ) : (
        <ChampHeure libelle="À" valeur={heure} onChange={setHeure} />
      )}
      <button
        type="button"
        disabled={!champs}
        onClick={() => onEnregistrer(champs)}
        className="min-h-cible rounded-lg bg-encre text-fond text-lg font-semibold disabled:opacity-30"
      >
        Enregistrer
      </button>
    </div>
  )
}
