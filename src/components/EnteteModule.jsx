import { CaretLeft, QrCode } from '@phosphor-icons/react'

// En haut de l'écran, dans la zone qui défile : retour à l'accueil et le nom
// de l'enfant, pour savoir pour qui on note. Si l'enfant a plusieurs modules,
// une bascule passe de l'un à l'autre sans repasser par l'accueil.
export default function EnteteModule({ libelle, module, modules = [], onModule, onAccueil, onBadge }) {
  const bascule = onModule && modules.length > 1
  return (
    <header className="flex flex-col gap-2 pb-3">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onAccueil}
          className="shrink-0 min-h-cible -ml-2 px-2 pr-3 rounded-xl flex items-center gap-1 font-semibold text-canard"
        >
          <CaretLeft size={24} weight="bold" aria-hidden />
          Accueil
        </button>
        <p className="ml-auto min-w-0 truncate whitespace-nowrap text-base text-doux text-right">
          <span className="font-bold text-encre">{libelle}</span>
          {!bascule && ` · ${module}`}
        </p>
        {onBadge && (
          <button
            type="button"
            aria-label={`Badge de ${libelle}`}
            onClick={onBadge}
            className="shrink-0 w-cible h-cible -mr-2 rounded-xl flex items-center justify-center text-canard"
          >
            <QrCode size={30} weight="bold" aria-hidden />
          </button>
        )}
      </div>
      {bascule && (
        <div role="group" aria-label="Module" className="grid grid-flow-col auto-cols-fr gap-1 p-1 rounded-2xl bg-surface border-2 border-filet">
          {modules.map((m) => {
            const actif = m.libelle === module
            return (
              <button
                key={m.id}
                type="button"
                aria-pressed={actif}
                onClick={() => !actif && onModule(m.id)}
                className={`min-h-cible rounded-xl text-lg font-semibold ${
                  actif ? 'bg-canard text-white shadow-sm' : 'text-encre'
                }`}
              >
                {m.libelle}
              </button>
            )
          })}
        </div>
      )}
    </header>
  )
}
