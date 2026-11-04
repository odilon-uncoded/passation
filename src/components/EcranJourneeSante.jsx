import { useState } from 'react'
import { Pill, Thermometer, Wind, X } from '@phosphor-icons/react'
import { dernieres24h, ligneFriseSante } from '../domaine/sante'
import { useMaintenant } from '../hooks/useMaintenant'
import EditeurSante from './EditeurSante'
import BlocResumeSante from './BlocResumeSante'

const ICONES = { ventoline: Wind, medicament: Pill, temperature: Thermometer }
const PASTILLES = {
  ventoline: 'bg-ventolineclair text-ventoline',
  medicament: 'bg-doliclair text-doli',
  temperature: 'bg-tempclair text-temp',
}
const TITRES = { ventoline: 'Ventoline', medicament: 'Médicament', temperature: 'Température' }

// Les dernières 24 h, dans l'ordre. Toucher une ligne l'ouvre pour la
// corriger ou la supprimer.
export default function EcranJourneeSante({ items, actions, actifs, prenom }) {
  const maintenant = useMaintenant()
  const [edite, setEdite] = useState(null)
  const liste = dernieres24h(items, maintenant).filter((e) => actifs.includes(e.type))
  const evenementEdite = edite && items.find((e) => e.id === edite)

  if (evenementEdite) {
    return (
      <section aria-label={`Modifier : ${evenementEdite.nom ?? TITRES[evenementEdite.type]}`} className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">{evenementEdite.nom ?? TITRES[evenementEdite.type]}</h1>
          <button
            type="button"
            aria-label="Fermer"
            onClick={() => setEdite(null)}
            className="w-cible h-cible -m-2 flex items-center justify-center"
          >
            <X size={26} />
          </button>
        </div>
        <EditeurSante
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
    <section aria-labelledby="journee-sante-titre" className="flex flex-col gap-4">
      <h1 id="journee-sante-titre" className="text-2xl font-bold">
        Dernières 24 h
      </h1>
      {liste.length === 0 ? (
        <p className="text-xl text-doux rounded-2xl bg-fond border-2 border-dashed border-filet p-4">
          Rien de noté sur les dernières 24 h.
        </p>
      ) : (
        <ol className="flex flex-col rounded-2xl bg-fond border-2 border-filet p-1 shadow-sm">
          {liste.map((e) => {
            const { heure, texte } = ligneFriseSante(e, maintenant)
            const Icone = ICONES[e.type]
            return (
              <li key={e.id} className="border-b border-filet last:border-b-0">
                <button
                  type="button"
                  onClick={() => setEdite(e.id)}
                  className="w-full min-h-cible flex items-center gap-2 py-2 px-2 text-left rounded-xl"
                >
                  <span className="w-[4.3rem] shrink-0 text-[15px] font-bold tabular-nums leading-tight">{heure}</span>
                  <span className={`w-9 h-9 shrink-0 rounded-full flex items-center justify-center ${PASTILLES[e.type]}`}>
                    <Icone size={20} weight="bold" aria-hidden />
                  </span>
                  <span className="text-[15px] flex-1 min-w-0 leading-snug">{texte}</span>
                </button>
              </li>
            )
          })}
        </ol>
      )}
      <BlocResumeSante items={items} prenom={prenom} actifs={actifs} />
    </section>
  )
}
