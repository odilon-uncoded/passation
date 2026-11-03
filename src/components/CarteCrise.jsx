import { Lifebuoy } from '@phosphor-icons/react'
import { formatDuree, heureCourte } from '../domaine/temps'
import { derniereCriseTerminee, etatCrise, heuresPrises, prisesDeLaCrise, prochainePrise, resumePalier, totalBouffees } from '../domaine/crise'
import { useMaintenant } from '../hooks/useMaintenant'

// Le suivi d'une crise, en faits tirés du protocole saisi : le temps écoulé,
// le palier en cours, l'heure de la dernière prise et l'heure prévue d'après
// l'intervalle du palier. L'app ne juge jamais si la crise va mieux : c'est
// Odilon qui y met fin.
export default function CarteCrise({ protocole, crise, crises, sante, enfantId, onDemarrer, onProtocole }) {
  const maintenant = useMaintenant()

  const coque = 'rounded-2xl bg-fond border-2 p-3 shadow-sm flex flex-col gap-3'

  if (!protocole) {
    return (
      <section aria-labelledby="crise-titre" className={`${coque} border-filet`}>
        <h2 id="crise-titre" className="text-lg font-bold flex items-center gap-2">
          <Lifebuoy size={24} weight="bold" aria-hidden />
          Crise
        </h2>
        <p className="text-base text-doux">Saisis le protocole du PAI pour suivre une crise prise par prise.</p>
        <button
          type="button"
          onClick={onProtocole}
          className="min-h-cible rounded-xl bg-canard text-white text-lg font-semibold"
        >
          Saisir le protocole
        </button>
      </section>
    )
  }

  if (!crise) {
    const derniere = derniereCriseTerminee(crises, enfantId, maintenant)
    const prises = derniere ? prisesDeLaCrise(sante, derniere, maintenant) : []
    return (
      <section aria-labelledby="crise-titre" className={`${coque} border-filet`}>
        <h2 id="crise-titre" className="text-lg font-bold flex items-center gap-2">
          <Lifebuoy size={24} weight="bold" aria-hidden />
          Crise
        </h2>
        <div className="flex flex-col gap-2">
          {protocole.scenarios.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onDemarrer(s)}
              className="min-h-cible rounded-xl bg-ventoline text-white text-lg font-semibold px-3"
            >
              Début : {s.nom}
            </button>
          ))}
        </div>
        {derniere && (
          <p className="text-base text-doux">
            Dernière crise ({derniere.nom}) : {heureCourte(derniere.debut)} à {heureCourte(derniere.fin)},{' '}
            {prises.length} prise{prises.length > 1 ? 's' : ''}, {totalBouffees(prises)} bouffées.
          </p>
        )}
        <button type="button" onClick={onProtocole} className="self-start min-h-cible px-1 text-doux font-medium underline underline-offset-4">
          Modifier le protocole
        </button>
      </section>
    )
  }

  const etat = etatCrise(crise, maintenant)
  const prises = prisesDeLaCrise(sante, crise, maintenant)
  const prevue = prochainePrise(prises, etat.palier)
  const derniere = prises[prises.length - 1]

  return (
    <section aria-labelledby="crise-titre" className={`${coque} border-ventoline`}>
      <h2 id="crise-titre" className="text-lg font-bold flex items-center gap-2 text-ventoline">
        <Lifebuoy size={24} weight="bold" aria-hidden />
        Crise en cours : {crise.nom}
      </h2>
      <p className="text-2xl font-bold leading-tight">
        depuis {formatDuree(etat.ecoule)}
        <span className="block text-base font-normal text-doux">début à {heureCourte(crise.debut)}</span>
      </p>

      <div className="flex flex-col gap-1">
        {derniere ? (
          <>
            <p className="text-xl">
              Prévue à <strong>{heureCourte(prevue)}</strong>
              {prevue > maintenant ? `, dans ${formatDuree(prevue - maintenant)}` : `, il y a ${formatDuree(maintenant - prevue)}`}
            </p>
            <p className="text-base text-doux">
              Dernière prise : <strong>{heureCourte(derniere.timestamp)}</strong>, il y a{' '}
              {formatDuree(maintenant - derniere.timestamp)}
            </p>
          </>
        ) : (
          <p className="text-lg text-doux">Aucune prise notée depuis le début.</p>
        )}
        {prises.length > 0 && (
          <p className="text-base text-doux">
            {prises.length} prise{prises.length > 1 ? 's' : ''}, {totalBouffees(prises)} bouffées : {heuresPrises(prises)}
          </p>
        )}
      </div>

      <div className="rounded-xl bg-ventolineclair p-3 flex flex-col gap-1">
        <p className="text-sm font-bold uppercase tracking-wide text-ventoline">Protocole saisi</p>
        <p className="text-lg font-semibold leading-snug">{resumePalier(etat.palier)}</p>
        {etat.palier.consigne && <p className="text-lg whitespace-pre-line">{etat.palier.consigne}</p>}
      </div>

      {etat.suivant && (
        <div className="rounded-xl border-2 border-dashed border-filet p-3 flex flex-col gap-1">
          <p className="text-sm font-bold uppercase tracking-wide text-doux">
            À {etat.suivant.palier.apresMin} min, dans {formatDuree(Math.max(0, etat.suivant.dans))}
          </p>
          <p className="text-base font-semibold">{resumePalier(etat.suivant.palier)}</p>
          {etat.suivant.palier.consigne && <p className="text-base whitespace-pre-line">{etat.suivant.palier.consigne}</p>}
        </div>
      )}
    </section>
  )
}
