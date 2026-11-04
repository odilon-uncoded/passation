import { useState } from 'react'
import { LIBELLES_UNITE, parseDegres, parseDose, patchEditionSante, valeursInitialesSante } from '../domaine/sante'
import { ChoixBouffees } from './SaisieVentoline'
import ChampHeure from './ChampHeure'

// Corriger une saisie de la frise. Supprimer demande un second tap.
export default function EditeurSante({ evenement, onEnregistrer, onSupprimer }) {
  const [v, setV] = useState(() => valeursInitialesSante(evenement))
  const [confirmer, setConfirmer] = useState(false)
  const changer = (champ) => (valeur) => setV((x) => ({ ...x, [champ]: valeur }))
  const patch = patchEditionSante(evenement, v)
  const invalide = evenement.type === 'temperature' && v.degres.trim() !== '' && parseDegres(v.degres) === null

  return (
    <div className="flex flex-col gap-4">
      {evenement.type === 'ventoline' && <ChoixBouffees valeur={v.bouffees} onChoisir={changer('bouffees')} />}
      {evenement.type === 'medicament' && (
        <label className="flex items-center gap-3">
          <span className="font-semibold shrink-0">Dose</span>
          <input
            type="text"
            inputMode="decimal"
            autoComplete="off"
            aria-label={`Dose en ${LIBELLES_UNITE[evenement.unite]}`}
            aria-invalid={v.dose.trim() !== '' && parseDose(v.dose, evenement.unite) === null}
            value={v.dose}
            onChange={(e) => changer('dose')(e.target.value)}
            className="flex-1 min-w-0 min-h-cible rounded-xl border-2 border-filet px-3 text-lg bg-fond"
          />
          <span className="text-lg text-doux">{LIBELLES_UNITE[evenement.unite]}</span>
        </label>
      )}
      {evenement.type === 'temperature' && (
        <label className="flex items-center gap-3">
          <span className="font-semibold shrink-0">Degrés</span>
          <input
            type="text"
            inputMode="decimal"
            autoComplete="off"
            aria-label="Température en degrés"
            aria-invalid={invalide}
            value={v.degres}
            onChange={(e) => changer('degres')(e.target.value)}
            className="flex-1 min-w-0 min-h-cible rounded-xl border-2 border-filet px-3 text-lg bg-fond"
          />
          <span className="text-lg text-doux">°C</span>
        </label>
      )}
      <ChampHeure libelle="À" valeur={v.heure} onChange={changer('heure')} />
      <button
        type="button"
        disabled={!patch}
        onClick={() => onEnregistrer(patch)}
        className="min-h-cible rounded-2xl bg-canard text-white text-lg font-semibold disabled:opacity-30 shadow-sm"
      >
        Enregistrer
      </button>
      <button
        type="button"
        onClick={() => (confirmer ? onSupprimer() : setConfirmer(true))}
        className="min-h-cible rounded-2xl border-2 border-encre bg-fond text-lg font-semibold"
      >
        {confirmer ? 'Toucher encore pour supprimer' : 'Supprimer'}
      </button>
    </div>
  )
}
