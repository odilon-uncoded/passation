import QrBadge from './QrBadge'

// Plein écran blanc, le QR le plus grand possible, pour la badgeuse de la
// crèche. Un seul bouton, en bas, à portée du pouce.
export default function EcranBadge({ code, libelle, onFermer }) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Badge de ${libelle}`}
      className="fixed inset-0 z-50 bg-white flex flex-col items-center px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]"
    >
      <p className="text-xl font-bold text-encre">{libelle}</p>
      <p className="text-base text-doux">Badge Paris Famille</p>
      <div className="flex-1 min-h-0 w-full flex items-center justify-center">
        <QrBadge code={code} className="w-full max-w-[min(100%,62vh)] aspect-square" />
      </div>
      <button
        type="button"
        onClick={onFermer}
        className="w-full min-h-cible rounded-2xl bg-canard text-white text-lg font-semibold shadow-sm"
      >
        Fermer
      </button>
    </div>
  )
}
