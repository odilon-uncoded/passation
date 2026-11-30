import { useState } from 'react'
import { Check } from '@phosphor-icons/react'
import { ITEMS, MODULES, itemsValides } from '../domaine/enfants'
import ImportBadge from './ImportBadge'

// Le prénom (facultatif) et ce qu'on veut suivre. Sert à l'arrivée dans l'app
// (onboarding), à l'ajout d'un enfant et à la modification : chaque enfant
// n'a que les suivis dont il a besoin.
export default function EditeurEnfant({ enfant, accueil = false, onValider, onRetour, badge, onBadge }) {
  const [prenom, setPrenom] = useState(enfant?.prenom ?? '')
  const [choisis, setChoisis] = useState(() => itemsValides(enfant?.items ?? []))
  const valide = choisis.length > 0

  const basculer = (id) =>
    setChoisis((liste) => (liste.includes(id) ? liste.filter((x) => x !== id) : itemsValides([...liste, id])))

  return (
    <section aria-labelledby="enfant-titre" className="flex flex-col gap-5 pb-6">
      <h1 id="enfant-titre" className="text-2xl font-bold">
        {accueil ? 'Bienvenue' : enfant ? 'Modifier' : 'Ajouter un enfant'}
      </h1>
      {accueil && <p className="text-lg text-doux">Choisis ce que tu veux noter. Tu pourras le changer plus tard.</p>}

      <div className="flex flex-col gap-2">
        <label htmlFor="prenom" className="font-semibold">
          Prénom (facultatif)
        </label>
        <input
          id="prenom"
          type="text"
          value={prenom}
          onChange={(e) => setPrenom(e.target.value)}
          autoComplete="off"
          className="min-h-cible rounded-xl border-2 border-filet bg-fond px-3 text-lg"
        />
        <p className="text-doux">Il reste sur ce téléphone et n'apparaît que dans le résumé.</p>
      </div>

      <div className="flex flex-col gap-4">
        <p className="font-semibold">Ce qu'on suit</p>
        {MODULES.map((m) => (
          <div key={m.id} role="group" aria-label={m.libelle} className="flex flex-col gap-2">
            <p className="text-sm font-bold uppercase tracking-wide text-doux">{m.libelle}</p>
            {ITEMS.filter((i) => i.module === m.id).map(({ id, libelle }) => {
              const actif = choisis.includes(id)
              return (
                <button
                  key={id}
                  type="button"
                  role="checkbox"
                  aria-checked={actif}
                  onClick={() => basculer(id)}
                  className={`min-h-cible rounded-xl border-2 px-4 flex items-center justify-between text-lg font-semibold ${
                    actif ? 'bg-canardclair border-canard text-canard' : 'bg-fond border-filet text-encre'
                  }`}
                >
                  {libelle}
                  <span
                    aria-hidden
                    className={`w-8 h-8 rounded-full border-2 flex items-center justify-center ${
                      actif ? 'bg-canard border-canard text-white' : 'border-filet bg-fond'
                    }`}
                  >
                    {actif && <Check size={20} weight="bold" />}
                  </span>
                </button>
              )
            })}
          </div>
        ))}
      </div>

      {/* Seulement pour un enfant qui existe déjà : le badge lui est rattaché. */}
      {enfant && onBadge && <ImportBadge badge={badge} onBadge={onBadge} />}

      <button
        type="button"
        disabled={!valide}
        onClick={() => onValider({ prenom: prenom.trim(), items: choisis })}
        className="min-h-cible rounded-2xl bg-canard text-white text-lg font-semibold disabled:opacity-30 shadow-sm"
      >
        Valider
      </button>
      {!accueil && (
        <button type="button" onClick={onRetour} className="min-h-cible rounded-2xl border-2 border-filet bg-fond text-lg font-semibold">
          Retour
        </button>
      )}
    </section>
  )
}
