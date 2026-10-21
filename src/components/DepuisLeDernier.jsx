import { Drop, Baby, Moon } from '@phosphor-icons/react'
import { lignesDepuisLeDernier } from '../domaine/libelles'
import { useMaintenant } from '../hooks/useMaintenant'

const ICONES = { biberon: Drop, selle: Baby, sommeil: Moon }

// Le haut de l'écran Maintenant : ce qu'on demande en premier à la crèche,
// lisible d'un coup d'œil, en plein soleil.
export default function DepuisLeDernier({ items }) {
  const maintenant = useMaintenant()
  const lignes = lignesDepuisLeDernier(items, maintenant)

  return (
    <section aria-labelledby="depuis-titre" className="flex flex-col gap-4">
      <h1 id="depuis-titre" className="text-lg font-semibold text-doux">
        Depuis le dernier...
      </h1>
      <ul className="flex flex-col divide-y-2 divide-filet">
        {lignes.map(({ type, titre, valeur, detail, vide }) => {
          const Icone = ICONES[type]
          return (
            <li key={type} aria-label={titre} className="flex items-start gap-3 py-3">
              <Icone size={28} weight="bold" aria-hidden className="mt-1 shrink-0" />
              <div className="flex flex-col">
                <span className="text-base font-semibold text-doux">{titre}</span>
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
