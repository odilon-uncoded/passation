import { libelleSaisie } from '../domaine/libelles'

// Une poussée dentaire signalée : rien à choisir, seulement confirmer. L'heure
// est celle du tap, corrigeable dans le bandeau.
export default function SaisieDents({ onEnregistrer }) {
  return (
    <div aria-label="Récapitulatif" className="shrink-0 rounded-lg bg-fond border-2 border-encre p-2 flex items-center gap-2">
      <p className="flex-1 min-w-0 text-base font-semibold leading-snug">
        {libelleSaisie({ type: 'dents', timestamp: Date.now() })}
      </p>
      <button
        type="button"
        onClick={onEnregistrer}
        className="min-h-cible px-4 rounded-lg bg-canard text-white text-lg font-semibold shrink-0"
      >
        Confirmer
      </button>
    </div>
  )
}
