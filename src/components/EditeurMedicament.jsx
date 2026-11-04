import { useState } from 'react'
import {
  INTERVALLE_H_MAX,
  NOM_MAX,
  PRISES_MAX,
  brouillonDepuisMedicament,
  idMedicament,
  medicamentDepuisBrouillon,
} from '../domaine/medicaments'
import { LIBELLES_UNITE, UNITES_DOSE } from '../domaine/sante'

const champ = 'min-h-cible rounded-xl border-2 border-filet bg-fond px-3 text-lg w-full'

// Une fiche médicament, saisie d'après l'ordonnance ou le PAI. Le nom et
// l'unité sont obligatoires ; tout le reste est facultatif et vide au départ :
// l'app ne propose aucune dose ni aucun intervalle.
export default function EditeurMedicament({ medicament, enfantId, onEnregistrer, onSupprimer, onRetour }) {
  const [b, setB] = useState(() => brouillonDepuisMedicament(medicament))
  const [ident] = useState(() => ({
    id: medicament?.id ?? idMedicament(),
    enfantId,
    creeLe: medicament?.creeLe ?? Date.now(),
  }))
  const [supprimer, setSupprimer] = useState(false)
  const resultat = medicamentDepuisBrouillon(b, ident)
  const maj = (patch) => setB((x) => ({ ...x, ...patch }))

  return (
    <section aria-labelledby="medicament-titre" className="flex flex-col gap-5 pb-6">
      <h1 id="medicament-titre" className="text-2xl font-bold">
        {medicament ? medicament.nom : 'Ajouter un médicament'}
      </h1>
      <p className="text-lg text-doux">
        Recopie ce qui est écrit sur l'ordonnance ou le PAI. L'app ne propose aucune valeur et ne conseille rien : elle
        note les prises, additionne sur 24 h et affiche tes réglages.
      </p>

      <label className="flex flex-col gap-1">
        <span className="font-semibold">Nom</span>
        <input
          type="text"
          autoComplete="off"
          aria-label="Nom du médicament"
          maxLength={NOM_MAX}
          value={b.nom}
          onChange={(e) => maj({ nom: e.target.value })}
          className={champ}
        />
      </label>

      <div role="radiogroup" aria-label="Unité de la dose" className="flex flex-col gap-2">
        <p className="font-semibold">Unité de la dose</p>
        <div className="grid grid-cols-2 gap-2">
          {UNITES_DOSE.map((u) => {
            const actif = b.unite === u
            return (
              <button
                key={u}
                type="button"
                role="radio"
                aria-checked={actif}
                onClick={() => maj({ unite: u, dose: '' })}
                className={`min-h-cible rounded-xl border-2 text-lg font-semibold ${
                  actif ? 'bg-doli border-doli text-white' : 'bg-fond border-filet text-encre'
                }`}
              >
                {LIBELLES_UNITE[u]}
              </button>
            )
          })}
        </div>
      </div>

      <label className="flex flex-col gap-1">
        <span className="font-semibold">Dose habituelle (facultatif)</span>
        <span className="flex items-center gap-2">
          <input
            type="text"
            inputMode="decimal"
            autoComplete="off"
            aria-label="Dose habituelle"
            value={b.dose}
            onChange={(e) => maj({ dose: e.target.value })}
            className={champ}
          />
          <span className="text-lg text-doux shrink-0">{b.unite && LIBELLES_UNITE[b.unite]}</span>
        </span>
        <span className="text-doux">Pour la noter en un tap.</span>
      </label>

      <label className="flex flex-col gap-1">
        <span className="font-semibold">Intervalle minimum entre deux prises (facultatif)</span>
        <span className="flex items-center gap-2">
          <input
            type="text"
            inputMode="numeric"
            autoComplete="off"
            aria-label="Intervalle en heures"
            value={b.intervalleH}
            onChange={(e) => maj({ intervalleH: e.target.value })}
            className={champ}
          />
          <span className="text-lg text-doux w-8">h</span>
        </span>
        <span className="text-doux">De 1 à {INTERVALLE_H_MAX} heures.</span>
      </label>

      <label className="flex flex-col gap-1">
        <span className="font-semibold">Nombre de prises sur 24 h indiqué (facultatif)</span>
        <input
          type="text"
          inputMode="numeric"
          autoComplete="off"
          aria-label="Prises sur 24 heures"
          value={b.maxPrises}
          onChange={(e) => maj({ maxPrises: e.target.value })}
          className={champ}
        />
        <span className="text-doux">De 1 à {PRISES_MAX}.</span>
      </label>

      <button
        type="button"
        disabled={!resultat}
        onClick={() => onEnregistrer(resultat)}
        className="min-h-cible rounded-2xl bg-canard text-white text-lg font-semibold disabled:opacity-30 shadow-sm"
      >
        Enregistrer
      </button>
      <button type="button" onClick={onRetour} className="min-h-cible rounded-2xl border-2 border-filet bg-fond text-lg font-semibold">
        Retour
      </button>
      {medicament && (
        <>
          {supprimer && <p className="text-lg">Les prises déjà notées restent, avec leur nom.</p>}
          <button
            type="button"
            onClick={() => (supprimer ? onSupprimer() : setSupprimer(true))}
            className="min-h-cible rounded-2xl border-2 border-encre bg-fond text-lg font-semibold"
          >
            {supprimer ? 'Toucher encore pour supprimer' : 'Supprimer ce médicament'}
          </button>
        </>
      )}
    </section>
  )
}
