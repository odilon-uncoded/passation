import { useCallback, useState } from 'react'
import { Thermometer, Wind, X } from '@phosphor-icons/react'
import { creerTemperature, creerVentoline, libelleSaisieSante } from '../domaine/sante'
import { annulationAjout, annuler } from '../domaine/annulation'
import Bandeau from './Bandeau'
import SaisieTemperature from './SaisieTemperature'
import SaisieVentoline from './SaisieVentoline'

const TITRES = { ventoline: 'Ventoline', temperature: 'Température' }
const POINTS = { ventoline: 'bg-ventoline', temperature: 'bg-temp' }

const TEINTES = {
  ventoline: {
    plein: 'bg-ventoline text-white border-ventoline',
    ouvert: 'bg-ventolineclair text-ventoline border-ventoline',
  },
  temperature: {
    plein: 'bg-temp text-white border-temp',
    ouvert: 'bg-tempclair text-temp border-temp',
  },
}

// La saisie du module Santé, en bas de l'écran : le bandeau de la dernière
// saisie, le panneau du suivi choisi et un gros bouton par suivi activé.
// « Maintenant » enregistre tout de suite pour la Ventoline ; une autre heure
// et toute température passent par un récapitulatif à confirmer.
export default function ZoneSaisieSante({ items, actions, deviceId, enfantId, actifs }) {
  const [ouvert, setOuvert] = useState(null)
  const [bandeau, setBandeau] = useState(null)
  const fermerBandeau = useCallback(() => setBandeau(null), [])

  const ajouter = (evenement, reglable) => {
    if (!evenement) return
    actions.add(evenement)
    setBandeau({ id: evenement.id, reglable, annulation: annulationAjout(evenement.id) })
    setOuvert(null)
  }

  const toucher = (type) => {
    setBandeau(null)
    setOuvert((o) => (o === type ? null : type))
  }

  const commun = { deviceId, enfantId }
  const evenementBandeau = bandeau && items.find((e) => e.id === bandeau.id)
  const boutons = [
    { type: 'ventoline', Icone: Wind },
    { type: 'temperature', Icone: Thermometer },
  ].filter((b) => actifs.includes(b.type))

  return (
    <div className="flex flex-col gap-3 px-4 pt-3 pb-3 bg-fond rounded-t-3xl border-t-2 border-x-2 border-filet shadow-[0_-10px_30px_rgba(20,35,46,0.08)]">
      {evenementBandeau && (
        <Bandeau
          key={bandeau.id}
          evenement={evenementBandeau}
          champ="timestamp"
          libelle={libelleSaisieSante(evenementBandeau)}
          reglable={bandeau.reglable}
          onAnnuler={() => {
            annuler(bandeau.annulation, actions)
            setBandeau(null)
          }}
          onRegler={(ts) => actions.update(bandeau.id, { timestamp: ts })}
          onFermer={fermerBandeau}
        />
      )}

      {ouvert && (
        <section
          aria-label={TITRES[ouvert]}
          className="rounded-2xl bg-papier border-2 border-filet p-3 flex flex-col gap-3 max-h-[58dvh] min-h-0"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <span aria-hidden className={`inline-block w-3 h-3 rounded-full ${POINTS[ouvert]}`} />
              {TITRES[ouvert]}
            </h2>
            <button
              type="button"
              aria-label="Fermer"
              onClick={() => setOuvert(null)}
              className="w-cible h-cible -m-2 flex items-center justify-center"
            >
              <X size={24} />
            </button>
          </div>
          {ouvert === 'ventoline' && (
            <SaisieVentoline
              onMaintenant={(bouffees) => ajouter(creerVentoline({ ...commun, timestamp: Date.now(), bouffees }), true)}
              onEnregistrer={(bouffees, timestamp) => ajouter(creerVentoline({ ...commun, timestamp, bouffees }), false)}
            />
          )}
          {ouvert === 'temperature' && (
            <SaisieTemperature
              onEnregistrer={(degres, timestamp) => ajouter(creerTemperature({ ...commun, timestamp, degres }), false)}
            />
          )}
        </section>
      )}

      <div className={`grid gap-2 ${boutons.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
        {boutons.map(({ type, Icone }) => {
          const t = TEINTES[type]
          const compact = !!ouvert
          return (
            <button
              key={type}
              type="button"
              onClick={() => toucher(type)}
              aria-pressed={ouvert === type}
              className={`${
                compact ? 'h-cible flex-row gap-2' : 'h-24 flex-col gap-1'
              } rounded-2xl flex items-center justify-center text-lg font-bold border-2 shadow-sm ${
                ouvert === type ? t.ouvert : t.plein
              }`}
            >
              <Icone size={compact ? 26 : 34} weight="bold" />
              {TITRES[type]}
            </button>
          )
        })}
      </div>
    </div>
  )
}
