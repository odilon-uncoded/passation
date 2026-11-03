import { CaretLeft } from '@phosphor-icons/react'

// En haut de l'écran, dans la zone qui défile : retour à l'accueil et le nom
// de l'enfant, pour savoir pour qui on note.
export default function EnteteModule({ libelle, module, onAccueil }) {
  return (
    <header className="flex items-center gap-2 pb-3">
      <button
        type="button"
        onClick={onAccueil}
        className="min-h-cible -ml-2 px-2 pr-3 rounded-xl flex items-center gap-1 font-semibold text-canard"
      >
        <CaretLeft size={24} weight="bold" aria-hidden />
        Accueil
      </button>
      <p className="ml-auto text-base text-doux text-right">
        <span className="font-bold text-encre">{libelle}</span> · {module}
      </p>
    </header>
  )
}
