import { useRef, useState } from 'react'
import { FilePdf } from '@phosphor-icons/react'
import QrBadge from './QrBadge'

// Dans la fiche de l'enfant : importer le PDF des QR codes du portail Paris
// Famille. Le badge est enregistré dès qu'il est lu (pas besoin de Valider).
export default function ImportBadge({ badge, onBadge }) {
  const champ = useRef(null)
  const [etat, setEtat] = useState('repos') // repos | lecture | erreur
  const [retrait, setRetrait] = useState(false)

  const importer = async (e) => {
    const fichier = e.target.files?.[0]
    e.target.value = '' // le même fichier peut être choisi deux fois
    if (!fichier) return
    setEtat('lecture')
    setRetrait(false)
    try {
      const { lireBadgePdf } = await import('../lib/lireBadgePdf')
      const code = await lireBadgePdf(fichier)
      if (!code) return setEtat('erreur')
      onBadge(code)
      setEtat('repos')
    } catch {
      setEtat('erreur')
    }
  }

  const retirer = () => {
    if (!retrait) return setRetrait(true)
    onBadge(null)
    setRetrait(false)
  }

  const lecture = etat === 'lecture'

  return (
    <div role="group" aria-labelledby="badge-titre" className="flex flex-col gap-2">
      <p id="badge-titre" className="font-semibold">
        Badge Paris Famille
      </p>
      {badge ? (
        <div className="flex items-center gap-3 rounded-xl border-2 border-filet bg-fond p-3">
          <QrBadge code={badge.code} label="Aperçu du badge" className="w-20 h-20 shrink-0" />
          <p className="text-doux">Badge enregistré. Le bouton QR est sur l'accueil et en haut du suivi.</p>
        </div>
      ) : (
        <p className="text-doux">Le PDF des QR codes, téléchargé sur le portail Paris Famille. Il reste sur ce téléphone.</p>
      )}
      <input ref={champ} type="file" accept="application/pdf,.pdf" onChange={importer} className="hidden" data-testid="fichier-badge" />
      <button
        type="button"
        disabled={lecture}
        onClick={() => champ.current?.click()}
        className="min-h-cible rounded-xl border-2 border-canard bg-fond text-canard text-lg font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
      >
        <FilePdf size={24} weight="bold" aria-hidden />
        {lecture ? 'Lecture du PDF...' : badge ? 'Remplacer le PDF' : 'Importer le PDF'}
      </button>
      {etat === 'erreur' && (
        <p role="alert" className="text-temp font-semibold">
          Aucun QR code trouvé dans ce fichier.
        </p>
      )}
      {badge && (
        <button type="button" onClick={retirer} className="min-h-cible rounded-xl border-2 border-filet bg-fond text-lg font-semibold">
          {retrait ? 'Toucher encore pour retirer' : 'Retirer le badge'}
        </button>
      )}
    </div>
  )
}
