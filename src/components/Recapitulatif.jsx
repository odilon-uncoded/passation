// Le même récapitulatif pour toutes les saisies, Passation et Santé : ce qui
// va être enregistré, en clair, et « Confirmer ». Rien n'est écrit avant.
export default function Recapitulatif({ texte, pret, onConfirmer }) {
  return (
    <div aria-label="Récapitulatif" className="shrink-0 rounded-lg bg-fond border-2 border-encre p-2 flex items-center gap-2">
      <p className="flex-1 min-w-0 text-base font-semibold leading-snug">{texte}</p>
      <button
        type="button"
        disabled={!pret}
        onClick={onConfirmer}
        className="min-h-cible px-4 rounded-lg bg-canard text-white text-lg font-semibold disabled:opacity-30 shrink-0"
      >
        Confirmer
      </button>
    </div>
  )
}
