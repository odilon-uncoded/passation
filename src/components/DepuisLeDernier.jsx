import { Drop, Moon } from '@phosphor-icons/react'
import { lignesDepuisLeDernier } from '../domaine/libelles'
import { useMaintenant } from '../hooks/useMaintenant'

const ICONES = { biberon: Drop, sommeil: Moon }
const PASTILLES = {
  biberon: 'bg-canardclair text-canard',
  sommeil: 'bg-sommeilclair text-sommeil',
}

// Le haut de l'écran Maintenant : ce qu'on demande en premier à la crèche,
// lisible d'un coup d'œil, en plein soleil. Pas de carte Selle (2026-11-07) :
// elle sert peu ici. Les selles restent saisissables et dans la Journée.
export default function DepuisLeDernier({ items, actifs = ['biberon', 'sommeil', 'selle'] }) {
  const maintenant = useMaintenant()
  const lignes = lignesDepuisLeDernier(items, maintenant).filter((l) => l.type !== 'selle' && actifs.includes(l.type))

  return (
    <section aria-labelledby="depuis-titre" className="flex flex-col gap-4">
      <h1 id="depuis-titre" className="text-lg font-bold text-doux">
        Depuis le dernier...
      </h1>
      <ul className="flex flex-col gap-3">
        {lignes.map(({ type, titre, valeur, detail, vide }) => {
          const Icone = ICONES[type]
          return (
            <li
              key={type}
              aria-label={titre}
              className="flex items-center gap-4 rounded-2xl bg-fond border-2 border-filet p-3 shadow-sm"
            >
              <span className={`w-14 h-14 shrink-0 rounded-full flex items-center justify-center ${PASTILLES[type]}`}>
                <Icone size={30} weight="bold" aria-hidden />
              </span>
              <div className="flex flex-col min-w-0">
                <span className="text-sm font-bold uppercase tracking-wide text-doux">{titre}</span>
                <span className={`text-3xl leading-tight ${vide ? 'text-doux' : 'font-bold'}`}>{valeur}</span>
                {detail && <span className="text-lg text-doux">{detail}</span>}
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
