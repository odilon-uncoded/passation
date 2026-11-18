import { useCallback, useState } from 'react'
import { Pill, Thermometer, Wind, X } from '@phosphor-icons/react'
import { creerPrise, creerTemperature, creerVentoline, libelleSaisieSante } from '../domaine/sante'
import { annulationAjout, annuler } from '../domaine/annulation'
import Bandeau from './Bandeau'
import SaisieMedicament from './SaisieMedicament'
import SaisieTemperature from './SaisieTemperature'
import SaisieVentoline from './SaisieVentoline'

const TITRES = { ventoline: 'Ventoline', medicament: 'Médicament', temperature: 'Température' }
const POINTS = { ventoline: 'bg-ventoline', medicament: 'bg-doli', temperature: 'bg-temp' }

const TEINTES = {
  ventoline: {
    plein: 'bg-ventoline text-white border-ventoline',
    ouvert: 'bg-ventolineclair text-ventoline border-ventoline',
  },
  medicament: {
    plein: 'bg-doli text-white border-doli',
    ouvert: 'bg-doliclair text-doli border-doli',
  },
  temperature: {
    plein: 'bg-temp text-white border-temp',
    ouvert: 'bg-tempclair text-temp border-temp',
  },
}

// La saisie du module Santé, en bas de l'écran : le bandeau de la dernière
// saisie, le panneau du suivi choisi et un gros bouton par suivi activé.
// Chaque saisie passe par le même récapitulatif à confirmer que dans Passation.
// Seul « Noter N bouffées », pendant une crise, enregistre en un tap (bandeau
// Annuler).
export default function ZoneSaisieSante({ items, actions, deviceId, enfantId, actifs, crise, medicaments = [], onAjouterMedicament }) {
  const [ouvert, setOuvert] = useState(null)
  // Le médicament choisi dans le panneau. Avec un seul médicament, pas de choix à faire.
  const [choisi, setChoisi] = useState(null)
  const medicament = medicaments.length === 1 ? medicaments[0] : medicaments.find((m) => m.id === choisi)
  const [finArmee, setFinArmee] = useState(false)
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
    setFinArmee(false)
    setChoisi(null)
    setOuvert((o) => (o === type ? null : type))
  }

  const commun = { deviceId, enfantId }
  const evenementBandeau = bandeau && items.find((e) => e.id === bandeau.id)
  const boutons = [
    { type: 'ventoline', Icone: Wind },
    { type: 'medicament', Icone: Pill },
    { type: 'temperature', Icone: Thermometer },
  ].filter((b) => actifs.includes(b.type))

  // Le nombre de boutons décide de la grille : trois suivis tiennent sur une
  // rangée, quatre (avec Fin de crise) sur deux.
  const total = boutons.length + (crise ? 1 : 0)
  let colonnes = 'grid-cols-1'
  if (total >= 4) colonnes = 'grid-cols-2'
  else if (total === 3) colonnes = crise ? 'grid-cols-[1fr_1.4fr_1fr]' : 'grid-cols-3'
  else if (total === 2) colonnes = 'grid-cols-2'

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
              {ouvert === 'medicament' && medicament ? medicament.nom : TITRES[ouvert]}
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
          {ouvert === 'medicament' && medicaments.length === 0 && (
            <div className="flex flex-col gap-3">
              <p className="text-lg">Ajoute d'abord un médicament, d'après l'ordonnance ou le PAI.</p>
              <button type="button" onClick={onAjouterMedicament} className="min-h-cible rounded-xl bg-doli text-white text-lg font-semibold">
                Ajouter un médicament
              </button>
            </div>
          )}
          {ouvert === 'medicament' && medicaments.length > 1 && !medicament && (
            <div role="group" aria-label="Quel médicament" className="flex flex-col gap-2 overflow-y-auto min-h-0">
              {medicaments.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setChoisi(m.id)}
                  className="min-h-cible shrink-0 rounded-xl border-2 border-filet bg-fond text-lg font-semibold px-3 text-left"
                >
                  {m.nom}
                </button>
              ))}
            </div>
          )}
          {ouvert === 'medicament' && medicament && (
            <SaisieMedicament
              key={medicament.id}
              medicament={medicament}
              onMaintenant={(dose) => ajouter(creerPrise({ ...commun, timestamp: Date.now(), medicament, dose }), true)}
              onEnregistrer={(dose, timestamp) => ajouter(creerPrise({ ...commun, timestamp, medicament, dose }), false)}
            />
          )}
          {ouvert === 'temperature' && (
            <SaisieTemperature
              onMaintenant={(degres) => ajouter(creerTemperature({ ...commun, timestamp: Date.now(), degres }), true)}
              onEnregistrer={(degres, timestamp) => ajouter(creerTemperature({ ...commun, timestamp, degres }), false)}
            />
          )}
        </section>
      )}

      {crise && (
        <button
          type="button"
          onClick={() => {
            setFinArmee(false)
            setOuvert(null)
            ajouter(creerVentoline({ ...commun, timestamp: Date.now(), bouffees: crise.bouffees }), true)
          }}
          className="min-h-cible rounded-2xl bg-ventoline text-white text-xl font-bold px-3 shadow-sm"
        >
          Noter {crise.bouffees} bouffée{crise.bouffees > 1 ? 's' : ''}
        </button>
      )}

      <div className={`grid gap-2 ${colonnes}`}>
        {boutons.map(({ type, Icone }) => {
          const t = TEINTES[type]
          const compact = !!ouvert || !!crise
          return (
            <button
              key={type}
              type="button"
              onClick={() => toucher(type)}
              aria-pressed={ouvert === type}
              className={`${
                crise || total >= 3
                  ? compact
                    ? 'h-cible text-[15px] leading-tight px-1'
                    : 'h-24 flex-col gap-1 text-[15px]'
                  : compact
                    ? 'h-cible flex-row gap-2 text-lg'
                    : 'h-24 flex-col gap-1 text-lg'
              } rounded-2xl flex items-center justify-center font-bold border-2 shadow-sm ${
                ouvert === type ? t.ouvert : t.plein
              }`}
            >
              {!crise && !(total >= 3 && compact) && <Icone size={compact ? 26 : 34} weight="bold" />}
              {TITRES[type]}
            </button>
          )
        })}
        {crise && (
          <button
            type="button"
            onClick={() => {
              if (finArmee) {
                setFinArmee(false)
                crise.onFin()
              } else setFinArmee(true)
            }}
            className="h-cible rounded-2xl border-2 border-encre bg-fond text-[15px] font-semibold leading-tight px-1"
          >
            {finArmee ? 'Toucher encore' : 'Fin de crise'}
          </button>
        )}
      </div>
    </div>
  )
}
