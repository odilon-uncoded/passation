import { useState } from 'react'
import { Drop, Baby, Moon, Smiley, Tooth, X } from '@phosphor-icons/react'
import { evenementsDuJour, intervalleMoyenBiberons } from '../domaine/journee'
import { ligneFrise } from '../domaine/libelles'
import { formatDuree } from '../domaine/temps'
import { useMaintenant } from '../hooks/useMaintenant'
import EditeurEvenement from './EditeurEvenement'
import BlocResume from './BlocResume'
import RepartirDeZero from './RepartirDeZero'

const ICONES = { biberon: Drop, selle: Baby, sommeil: Moon, humeur: Smiley, dents: Tooth }
const PASTILLES = {
  biberon: 'bg-canardclair text-canard',
  selle: 'bg-selleclair text-selle',
  sommeil: 'bg-sommeilclair text-sommeil',
  humeur: 'bg-humeurclair text-humeur',
  dents: 'bg-dentsclair text-dents',
}
const TITRES = { biberon: 'Biberon', selle: 'Selle', sommeil: 'Sommeil', humeur: 'Humeur', dents: 'Poussée dentaire' }

// La journée depuis minuit, dans l'ordre. Toucher une ligne l'ouvre pour la
// corriger ou la supprimer. En bas, le résumé à copier pour l'autre parent.
export default function EcranJournee({ items, actions, prenom, actifs = ['biberon', 'sommeil', 'selle'], remise, onRemettreAZero }) {
  const [annulerRemise, setAnnulerRemise] = useState(null)
  const maintenant = useMaintenant()
  const [edite, setEdite] = useState(null)
  const jour = evenementsDuJour(items, maintenant)
  const intervalle = actifs.includes('biberon') ? intervalleMoyenBiberons(items, maintenant) : null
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
      <h1 id="journee-titre" className="text-2xl font-bold">
        Aujourd'hui
      </h1>
      {intervalle != null && (
        <p className="text-xl rounded-2xl bg-canardclair text-encre p-3">
          Entre deux biberons : <strong>{formatDuree(intervalle)}</strong> en moyenne
        </p>
      )}
      {jour.length === 0 ? (
        <p className="text-xl text-doux rounded-2xl bg-fond border-2 border-dashed border-filet p-4">Rien de noté aujourd'hui.</p>
      ) : (
        <ol className="flex flex-col rounded-2xl bg-fond border-2 border-filet p-1 shadow-sm">
          {jour.map((e) => {
            const { heure, texte } = ligneFrise(e, maintenant)
            const Icone = ICONES[e.type]
            return (
              <li key={e.id} className="border-b border-filet last:border-b-0">
                <button
                  type="button"
                  onClick={() => setEdite(e.id)}
                  className="w-full min-h-cible flex items-center gap-2 py-2 px-2 text-left rounded-xl"
                >
                  <span className="w-[5.2rem] shrink-0 text-base font-bold tabular-nums leading-tight">{heure}</span>
                  <span className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center ${PASTILLES[e.type]}`}>
                    <Icone size={22} weight="bold" aria-hidden />
                  </span>
                  <span className="text-base flex-1 min-w-0 leading-snug">{texte}</span>
                </button>
              </li>
            )
          })}
        </ol>
      )}
      <BlocResume items={items} prenom={prenom} actifs={actifs} />
      {onRemettreAZero && (
        <RepartirDeZero
          remise={remise}
          onRemettre={() => setAnnulerRemise(() => onRemettreAZero())}
          onAnnuler={() => annulerRemise?.()}
        />
      )}
    </section>
  )
}
