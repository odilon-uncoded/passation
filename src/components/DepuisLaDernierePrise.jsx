import { Thermometer, Wind } from '@phosphor-icons/react'
import { formatDuree, heureCourte, jourRelatif } from '../domaine/temps'
import { derniereTemperature, formatDegres, libelleBouffees, resumeVentoline } from '../domaine/sante'
import { useMaintenant } from '../hooks/useMaintenant'

const quand = (ts, maintenant) => `${jourRelatif(ts, maintenant)}à ${heureCourte(ts)}`

function Carte({ Icone, pastille, titre, valeur, vide, lignes }) {
  return (
    <li aria-label={titre} className="flex items-center gap-3 rounded-2xl bg-fond border-2 border-filet p-3 shadow-sm">
      <span className={`w-12 h-12 shrink-0 rounded-full flex items-center justify-center ${pastille}`}>
        <Icone size={26} weight="bold" aria-hidden />
      </span>
      <div className="flex flex-col min-w-0">
        <span className="text-sm font-bold uppercase tracking-wide text-doux">{titre}</span>
        <span className={`text-2xl leading-tight ${vide ? 'text-doux' : 'font-bold'}`}>{valeur}</span>
        {lignes.map((l) => (
          <span key={l} className="text-base text-doux leading-snug">
            {l}
          </span>
        ))}
      </div>
    </li>
  )
}

// Le haut de l'écran Maintenant du module Santé : ce qui s'est passé, en faits.
// Aucun seuil, aucun conseil : la durée depuis la dernière prise, l'écart avec
// la prise d'avant et le total des dernières 24 h.
export default function DepuisLaDernierePrise({ items, actifs }) {
  const maintenant = useMaintenant()
  const vent = resumeVentoline(items, maintenant)
  const temp = derniereTemperature(items, maintenant)

  return (
    <section aria-labelledby="sante-titre" className="flex flex-col gap-4">
      <h1 id="sante-titre" className="text-lg font-bold text-doux">
        Depuis la dernière prise
      </h1>
      <ul className="flex flex-col gap-2">
        {actifs.includes('ventoline') && (
          <Carte
            Icone={Wind}
            pastille="bg-ventolineclair text-ventoline"
            titre="Ventoline"
            vide={!vent.dernier}
            valeur={vent.dernier ? `il y a ${formatDuree(vent.depuis)}` : 'Rien de noté'}
            lignes={
              vent.dernier
                ? [
                    `${quand(vent.dernier.timestamp, maintenant)}, ${libelleBouffees(vent.dernier.bouffees)}`,
                    vent.ecart != null && `Intervalle : ${formatDuree(vent.ecart)}`,
                    `24 h : ${libelleBouffees(vent.bouffees24h)}, ${vent.prises24h} prise${vent.prises24h > 1 ? 's' : ''}`,
                  ].filter(Boolean)
                : []
            }
          />
        )}
        {actifs.includes('temperature') && (
          <Carte
            Icone={Thermometer}
            pastille="bg-tempclair text-temp"
            titre="Température"
            vide={!temp}
            valeur={temp ? `${formatDegres(temp.evenement.degres)} °C` : 'Rien de noté'}
            lignes={temp ? [`${quand(temp.evenement.timestamp, maintenant)}, il y a ${formatDuree(temp.depuis)}`] : []}
          />
        )}
      </ul>
    </section>
  )
}
