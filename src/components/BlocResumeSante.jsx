import { useState } from 'react'
import { Copy, Check } from '@phosphor-icons/react'
import { texteResumeSante } from '../domaine/resume'
import { useMaintenant } from '../hooks/useMaintenant'
import { copier } from './BlocResume'

// Le texte des dernières 24 h, à coller dans un message (pour l'autre parent
// ou le médecin). Des faits notés, rien d'interprété.
export default function BlocResumeSante({ items, prenom, actifs }) {
  const maintenant = useMaintenant()
  const [etat, setEtat] = useState(null)
  const texte = texteResumeSante(items, maintenant, prenom, actifs)

  const lancer = async () => {
    const ok = await copier(texte)
    setEtat(ok ? 'copie' : 'echec')
    if (ok) setTimeout(() => setEtat(null), 3000)
  }

  return (
    <section aria-labelledby="resume-sante-titre" className="flex flex-col gap-4 pb-4 border-t-2 border-filet pt-4">
      <h2 id="resume-sante-titre" className="text-lg font-bold text-doux">
        Résumé à copier
      </h2>
      <div aria-label="Texte du résumé" className="text-lg leading-snug flex flex-col gap-2 rounded-2xl bg-fond border-2 border-filet p-4 shadow-sm">
        {texte.split('\n').map((ligne, i) => (
          <p key={i} className={i === 0 ? 'font-bold' : ''}>
            {ligne}
          </p>
        ))}
      </div>
      <button
        type="button"
        onClick={lancer}
        className="min-h-cible rounded-2xl bg-canard text-white text-lg font-semibold flex items-center justify-center gap-2 shadow-sm"
      >
        {etat === 'copie' ? <Check size={24} weight="bold" /> : <Copy size={24} weight="bold" />}
        {etat === 'copie' ? 'Copié' : 'Copier en texte'}
      </button>
      {etat === 'echec' && <p role="alert">La copie n'a pas marché. Sélectionne le texte à la main.</p>}
    </section>
  )
}
