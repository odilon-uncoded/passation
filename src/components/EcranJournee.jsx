import { useState } from 'react'
import { Drop, Baby, Moon, X } from '@phosphor-icons/react'
import { evenementsDuJour, intervalleMoyenBiberons } from '../domaine/journee'
import { ligneFrise } from '../domaine/libelles'
import { formatDuree } from '../domaine/temps'
import { useMaintenant } from '../hooks/useMaintenant'
import EditeurEvenement from './EditeurEvenement'
import BlocResume from './BlocResume'

const ICONES = { biberon: Drop, selle: Baby, sommeil: Moon }
const TITRES = { biberon: 'Biberon', selle: 'Selle', sommeil: 'Sommeil' }

// La journée depuis minuit, dans l'ordre. Toucher une ligne l'ouvre pour la
// corriger ou la supprimer. En bas, le résumé à copier pour l'autre parent.
export default function EcranJournee({ items, actions, prenom, onPrenom }) {
  const maintenant = useMaintenant()
  const [edite, setEdite] = useState(null)
  const jour = evenementsDuJour(items, maintenant)
  const intervalle = intervalleMoyenBiberons(items, maintenant)
  const evenementEdite = edite && items.find((e) => e.id === edite)

  if (evenementEdite) {
    return (
      <section aria-label={`Modifier : ${TITRES[evenementEdite.type]}`} className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">{TITRES[evenementEdite.type]}</h1>
          <button
            type="button"
            aria-label="Fermer"
            onClick={() => setEdite(null)}
            className="w-cible h-cible -m-2 flex items-center justify-center"
          >
            <X size={26} />
          </button>
        </div>
        <EditeurEvenement
          key={evenementEdite.id}
          evenement={evenementEdite}
          onEnregistrer={(patch) => {
            actions.update(evenementEdite.id, patch)
            setEdite(null)
          }}
          onSupprimer={() => {
            actions.remove(evenementEdite.id)
            setEdite(null)
          }}
        />
      </section>
    )
  }

  return (
    <section aria-labelledby="journee-titre" className="flex flex-col gap-4">
      <h1 id="journee-titre" className="text-lg font-semibold text-doux">
        Aujourd'hui
      </h1>
      {intervalle != null && (
        <p className="text-xl">
          Entre deux biberons : <strong>{formatDuree(intervalle)}</strong> en moyenne
        </p>
      )}
      {jour.length === 0 ? (
        <p className="text-xl text-doux">Rien de noté aujourd'hui.</p>
      ) : (
        <ol className="flex flex-col border-l-2 border-filet ml-2">
          {jour.map((e) => {
            const { heure, texte } = ligneFrise(e, maintenant)
            const Icone = ICONES[e.type]
            return (
              <li key={e.id} className="-ml-px">
                <button
                  type="button"
                  onClick={() => setEdite(e.id)}
                  className="w-full min-h-cible flex items-center gap-3 py-2 pl-4 text-left"
                >
                  <span className="w-24 shrink-0 text-lg font-bold tabular-nums">{heure}</span>
                  <Icone size={24} weight="bold" aria-hidden className="shrink-0" />
                  <span className="text-lg">{texte}</span>
                </button>
              </li>
            )
          })}
        </ol>
      )}
      <BlocResume items={items} prenom={prenom} onPrenom={onPrenom} />
    </section>
  )
}
