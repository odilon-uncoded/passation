import { CaretRight } from '@phosphor-icons/react'

// Quand un enfant a plusieurs modules : lequel ouvrir ?
export default function ChoixModule({ libelle, modules, onChoisir }) {
  return (
    <section aria-labelledby="modules-titre" className="flex flex-col gap-3 pb-6">
      <h1 id="modules-titre" className="text-2xl font-bold">
        {libelle}
      </h1>
      <ul className="flex flex-col gap-3">
        {modules.map((m) => (
          <li key={m.id}>
            <button
              type="button"
              onClick={() => onChoisir(m.id)}
              className="w-full min-h-cible flex items-center justify-between gap-3 rounded-2xl bg-fond border-2 border-filet p-4 text-left shadow-sm"
            >
              <span className="flex flex-col">
                <span className="text-xl font-bold">{m.libelle}</span>
                <span className="text-base text-doux">{m.detail}</span>
              </span>
              <CaretRight size={26} weight="bold" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
