import { GearSix, Plus, ArrowCounterClockwise, QrCode } from '@phosphor-icons/react'
import { libelleEnfant, libelleItems } from '../domaine/enfants'

// L'écran d'ouverture : qui suit-on ? Un gros bouton « Reprendre » ramène au
// dernier endroit utilisé, pour que la saisie à la crèche reste rapide.
export default function Accueil({ enfants, reprise, onOuvrir, onReprendre, onModifier, onAjouter, aUnBadge = () => false, onBadge }) {
  return (
    <section aria-labelledby="accueil-titre" className="flex flex-col gap-4 pb-6">
      <h1 id="accueil-titre" className="text-2xl font-bold">
        Qui suit-on ?
      </h1>

      {reprise && (
        <button
          type="button"
          aria-label={`Reprendre : ${reprise.libelle}, ${reprise.module}`}
          onClick={onReprendre}
          className="min-h-cible rounded-2xl bg-canard text-white flex items-center gap-4 px-4 py-3 text-left shadow-sm"
        >
          <ArrowCounterClockwise size={30} weight="bold" aria-hidden className="shrink-0" />
          <span className="flex flex-col min-w-0 leading-tight">
            <span className="text-sm font-semibold uppercase tracking-wide opacity-90">Reprendre</span>
            <span className="text-xl font-bold truncate">
              {reprise.libelle} · {reprise.module}
            </span>
          </span>
        </button>
      )}

      <ul className="flex flex-col gap-3">
        {enfants.map((enfant, i) => {
          const libelle = libelleEnfant(enfant, i)
          return (
            <li key={enfant.id} className="flex items-stretch gap-2">
              <button
                type="button"
                aria-label={`Ouvrir ${libelle}`}
                onClick={() => onOuvrir(enfant)}
                className="flex-1 min-w-0 flex items-center gap-4 rounded-2xl bg-fond border-2 border-filet p-3 text-left shadow-sm"
              >
                <span
                  aria-hidden
                  className="w-14 h-14 shrink-0 rounded-full bg-canardclair text-canard flex items-center justify-center text-2xl font-bold"
                >
                  {libelle.charAt(0).toUpperCase()}
                </span>
                <span className="flex flex-col min-w-0">
                  <span className="text-xl font-bold truncate">{libelle}</span>
                  <span className="text-base text-doux leading-snug">{libelleItems(enfant)}</span>
                </span>
              </button>
              {aUnBadge(enfant) && (
                <button
                  type="button"
                  aria-label={`Badge de ${libelle}`}
                  onClick={() => onBadge(enfant)}
                  className="w-cible shrink-0 rounded-2xl bg-fond border-2 border-canard flex items-center justify-center text-canard shadow-sm"
                >
                  <QrCode size={30} weight="bold" />
                </button>
              )}
              <button
                type="button"
                aria-label={`Modifier ${libelle}`}
                onClick={() => onModifier(enfant)}
                className="w-cible shrink-0 rounded-2xl bg-fond border-2 border-filet flex items-center justify-center text-doux shadow-sm"
              >
                <GearSix size={26} weight="bold" />
              </button>
            </li>
          )
        })}
      </ul>

      <button
        type="button"
        onClick={onAjouter}
        className="min-h-cible rounded-2xl border-2 border-dashed border-filet text-doux text-lg font-semibold flex items-center justify-center gap-2"
      >
        <Plus size={24} weight="bold" aria-hidden />
        Ajouter un enfant
      </button>
    </section>
  )
}
