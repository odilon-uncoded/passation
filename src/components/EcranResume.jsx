import { useState } from 'react'
import { Copy, Check } from '@phosphor-icons/react'
import { texteResume } from '../domaine/resume'
import { useMaintenant } from '../hooks/useMaintenant'

// Le presse-papiers moderne, et l'ancienne méthode pour les navigateurs qui
// le refusent.
async function copier(texte) {
  try {
    await navigator.clipboard.writeText(texte)
    return true
  } catch {
    const zone = document.createElement('textarea')
    zone.value = texte
    zone.setAttribute('readonly', '')
    zone.style.position = 'fixed'
    zone.style.opacity = '0'
    document.body.appendChild(zone)
    zone.select()
    let ok = false
    try { ok = document.execCommand('copy') } catch { /* ok */ }
    zone.remove()
    return ok
  }
}

// Le texte de la journée, assez gros pour être lu à voix haute, et le bouton
// pour l'envoyer à l'autre parent. Le prénom est facultatif et reste ici.
export default function EcranResume({ items, prenom, onPrenom }) {
  const maintenant = useMaintenant()
  const [etat, setEtat] = useState(null) // null, 'copie', 'echec'
  const texte = texteResume(items, maintenant, prenom)

  return (
    <section aria-labelledby="resume-titre" className="flex flex-col gap-5 pb-4">
      <h1 id="resume-titre" className="sr-only">
        Résumé
      </h1>
      <div aria-label="Texte du résumé" className="text-2xl leading-snug flex flex-col gap-3">
        {texte.split('\n').map((ligne, i) => (
          <p key={i} className={i === 0 ? 'font-bold' : ''}>
            {ligne}
          </p>
        ))}
      </div>
      <button
        type="button"
        onClick={async () => {
          const ok = await copier(texte)
          setEtat(ok ? 'copie' : 'echec')
          if (ok) setTimeout(() => setEtat(null), 3000)
        }}
        className="min-h-cible rounded-lg bg-encre text-fond text-lg font-semibold flex items-center justify-center gap-2"
      >
        {etat === 'copie' ? <Check size={24} weight="bold" /> : <Copy size={24} weight="bold" />}
        {etat === 'copie' ? 'Copié' : 'Copier en texte'}
      </button>
      {etat === 'echec' && <p role="alert">La copie n'a pas marché. Sélectionne le texte à la main.</p>}
      <div className="flex flex-col gap-2">
        <label htmlFor="prenom" className="font-semibold">
          Prénom (facultatif)
        </label>
        <input
          id="prenom"
          type="text"
          aria-describedby="prenom-aide"
          value={prenom}
          onChange={(e) => onPrenom(e.target.value)}
          autoComplete="off"
          className="min-h-cible rounded-lg border-2 border-filet px-3 text-lg"
        />
        <p id="prenom-aide" className="text-doux">
          Il reste sur ce téléphone et n'apparaît que dans ce résumé.
        </p>
      </div>
    </section>
  )
}
