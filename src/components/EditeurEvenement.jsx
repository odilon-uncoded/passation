import { useState } from 'react'
import { valeursInitiales, patchEdition } from '../domaine/edition'
import { ChoixBiberon, ChoixHumeur, ChoixSelle } from './Choix'
import ChampHeure from './ChampHeure'
import { quantitesRapides } from '../domaine/quantites'

// Corriger une saisie de la frise. Supprimer demande un second tap : il n'y a
// pas de bandeau Annuler ici.
export default function EditeurEvenement({ evenement, onEnregistrer, onSupprimer }) {
  const [v, setV] = useState(() => valeursInitiales(evenement))
  const [confirmer, setConfirmer] = useState(false)
  const changer = (champ) => (valeur) => setV((x) => ({ ...x, [champ]: valeur }))
  const patch = patchEdition(evenement, v)
  const enCours = evenement.type === 'sommeil' && evenement.fin == null

  return (
    <div className="flex flex-col gap-4">
      {evenement.type === 'biberon' && (
        <ChoixBiberon valeur={v.quantite} quantites={quantitesRapides(evenement.quantite)} onChoisir={changer('quantite')} />
      )}
      {evenement.type === 'selle' && <ChoixSelle valeur={v.selleType} onChoisir={changer('selleType')} />}
      {evenement.type === 'humeur' && <ChoixHumeur valeur={v.humeur} onChoisir={changer('humeur')} />}
      {evenement.type === 'sommeil' ? (
        <>
          <ChampHeure libelle="De" valeur={v.heure} onChange={changer('heure')} />
          <ChampHeure libelle="À" valeur={v.fin} onChange={changer('fin')} />
          {enCours && <p className="text-doux">Laisse « À » vide si le sommeil continue.</p>}
        </>
      ) : (
        <ChampHeure libelle="À" valeur={v.heure} onChange={changer('heure')} />
      )}
      <button
        type="button"
        disabled={!patch}
        onClick={() => onEnregistrer(patch)}
        className="min-h-cible rounded-lg bg-canard text-white text-lg font-semibold disabled:opacity-30"
      >
        Enregistrer
      </button>
      <button
        type="button"
        onClick={() => (confirmer ? onSupprimer() : setConfirmer(true))}
        className="min-h-cible rounded-lg border-2 border-encre text-lg font-semibold"
      >
        {confirmer ? 'Toucher encore pour supprimer' : 'Supprimer'}
      </button>
    </div>
  )
}
