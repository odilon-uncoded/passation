import { useState } from 'react'
import { Plus, Trash } from '@phosphor-icons/react'
import {
  CONSIGNE_MAX,
  NOM_MAX,
  PALIERS_MAX,
  SCENARIOS_MAX,
  brouillonDepuisProtocole,
  palierVide,
  protocoleDepuisBrouillon,
  scenarioVide,
} from '../domaine/crise'

const champ = 'min-h-cible rounded-xl border-2 border-filet bg-fond px-3 text-lg w-full'

// Le protocole de crise, saisi par Odilon à partir du PAI ou de l'ordonnance.
// Rien n'est proposé ni prérempli : un palier dit « à partir de X minutes,
// N bouffées, toutes les Y minutes », avec une consigne en texte libre qui
// s'affichera telle quelle.
export default function EditeurProtocole({ protocole, enfantId, onEnregistrer, onRetour }) {
  const [b, setB] = useState(() => brouillonDepuisProtocole(protocole))
  const resultat = protocoleDepuisBrouillon(b, enfantId)

  const majScenario = (id, patch) =>
    setB((x) => ({ scenarios: x.scenarios.map((s) => (s.id === id ? { ...s, ...patch } : s)) }))
  const majPalier = (sid, cle, patch) =>
    setB((x) => ({
      scenarios: x.scenarios.map((s) =>
        s.id === sid ? { ...s, paliers: s.paliers.map((p) => (p.cle === cle ? { ...p, ...patch } : p)) } : s
      ),
    }))
  const ajouterPalier = (sid) =>
    setB((x) => ({
      scenarios: x.scenarios.map((s) => (s.id === sid ? { ...s, paliers: [...s.paliers, palierVide()] } : s)),
    }))
  const retirerPalier = (sid, cle) =>
    setB((x) => ({
      scenarios: x.scenarios.map((s) => (s.id === sid ? { ...s, paliers: s.paliers.filter((p) => p.cle !== cle) } : s)),
    }))
  const retirerScenario = (sid) => setB((x) => ({ scenarios: x.scenarios.filter((s) => s.id !== sid) }))

  return (
    <section aria-labelledby="protocole-titre" className="flex flex-col gap-5 pb-6">
      <h1 id="protocole-titre" className="text-2xl font-bold">
        Protocole de crise
      </h1>
      <p className="text-lg text-doux">
        Recopie ce qui est écrit dans le PAI ou l'ordonnance. L'app ne propose aucune valeur et ne conseille rien : elle
        affiche tes chiffres et fait les calculs d'heures.
      </p>

      {b.scenarios.map((s, i) => (
        <fieldset
          key={s.id}
          aria-label={`Scénario ${i + 1}`}
          className="flex flex-col gap-4 rounded-2xl bg-fond border-2 border-filet p-3 shadow-sm"
        >
          <div className="flex items-end gap-2">
            <label className="flex-1 min-w-0 flex flex-col gap-1">
              <span className="font-semibold">Nom du scénario</span>
              <input
                type="text"
                maxLength={NOM_MAX}
                autoComplete="off"
                aria-label={`Nom du scénario ${i + 1}`}
                value={s.nom}
                onChange={(e) => majScenario(s.id, { nom: e.target.value })}
                className={champ}
              />
            </label>
            {b.scenarios.length > 1 && (
              <button
                type="button"
                aria-label={`Retirer le scénario ${i + 1}`}
                onClick={() => retirerScenario(s.id)}
                className="w-cible h-cible shrink-0 rounded-xl border-2 border-filet flex items-center justify-center text-doux"
              >
                <Trash size={24} />
              </button>
            )}
          </div>

          {s.paliers.map((p, j) => (
            <div key={p.cle} role="group" aria-label={`Scénario ${i + 1}, palier ${j + 1}`} className="flex flex-col gap-2 rounded-xl bg-papier p-3">
              <div className="flex items-center justify-between">
                <p className="font-bold">{j === 0 ? 'Dès le début' : `Palier ${j + 1}`}</p>
                {j > 0 && (
                  <button
                    type="button"
                    aria-label={`Retirer le palier ${j + 1} du scénario ${i + 1}`}
                    onClick={() => retirerPalier(s.id, p.cle)}
                    className="w-cible h-cible -m-2 flex items-center justify-center text-doux"
                  >
                    <Trash size={22} />
                  </button>
                )}
              </div>
              {j > 0 && (
                <label className="flex items-center gap-2">
                  <span className="w-28 shrink-0">À partir de</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    aria-label={`À partir de (minutes), scénario ${i + 1}, palier ${j + 1}`}
                    value={p.apresMin}
                    onChange={(e) => majPalier(s.id, p.cle, { apresMin: e.target.value })}
                    className={champ}
                  />
                  <span className="text-doux">min</span>
                </label>
              )}
              <label className="flex items-center gap-2">
                <span className="w-28 shrink-0">Bouffées</span>
                <input
                  type="text"
                  inputMode="numeric"
                  aria-label={`Bouffées, scénario ${i + 1}, palier ${j + 1}`}
                  value={p.bouffees}
                  onChange={(e) => majPalier(s.id, p.cle, { bouffees: e.target.value })}
                  className={champ}
                />
              </label>
              <label className="flex items-center gap-2">
                <span className="w-28 shrink-0">Toutes les</span>
                <input
                  type="text"
                  inputMode="numeric"
                  aria-label={`Intervalle en minutes, scénario ${i + 1}, palier ${j + 1}`}
                  value={p.intervalleMin}
                  onChange={(e) => majPalier(s.id, p.cle, { intervalleMin: e.target.value })}
                  className={champ}
                />
                <span className="text-doux">min</span>
              </label>
              <label className="flex flex-col gap-1">
                <span>Consigne (facultatif)</span>
                <textarea
                  rows={2}
                  maxLength={CONSIGNE_MAX}
                  aria-label={`Consigne, scénario ${i + 1}, palier ${j + 1}`}
                  value={p.consigne}
                  onChange={(e) => majPalier(s.id, p.cle, { consigne: e.target.value })}
                  className="rounded-xl border-2 border-filet bg-fond px-3 py-2 text-lg w-full"
                />
              </label>
            </div>
          ))}

          {s.paliers.length < PALIERS_MAX && (
            <button
              type="button"
              onClick={() => ajouterPalier(s.id)}
              className="min-h-cible rounded-xl border-2 border-dashed border-filet text-doux font-semibold flex items-center justify-center gap-2"
            >
              <Plus size={22} weight="bold" aria-hidden />
              Ajouter un palier
            </button>
          )}
        </fieldset>
      ))}

      {b.scenarios.length < SCENARIOS_MAX && (
        <button
          type="button"
          onClick={() => setB((x) => ({ scenarios: [...x.scenarios, scenarioVide()] }))}
          className="min-h-cible rounded-2xl border-2 border-dashed border-filet text-doux text-lg font-semibold flex items-center justify-center gap-2"
        >
          <Plus size={24} weight="bold" aria-hidden />
          Ajouter un scénario
        </button>
      )}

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
    </section>
  )
}
