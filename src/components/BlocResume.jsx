import { useState } from 'react'
import { Copy, Check } from '@phosphor-icons/react'
import { texteResume } from '../domaine/resume'
import { sommeilEnCours } from '../domaine/journee'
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
// Si un sommeil n'est pas clôturé, la copie demande d'abord confirmation :
// la durée affichée serait fausse.
export default function BlocResume({ items, prenom, onPrenom }) {
  const maintenant = useMaintenant()
  const [etat, setEtat] = useState(null) // null, 'copie', 'echec'
  const [avertir, setAvertir] = useState(false)
  const ouvert = sommeilEnCours(items, maintenant)
  const texte = texteResume(items, maintenant, prenom)

  const lancerCopie = async () => {
    setAvertir(false)
    const ok = await copier(texte)
    setEtat(ok ? 'copie' : 'echec')
    if (ok) setTimeout(() => setEtat(null), 3000)
  }

  return (
    <section aria-labelledby="resume-titre" className="flex flex-col gap-5 pb-4 border-t-2 border-filet pt-4">
      <h2 id="resume-titre" className="text-lg font-bold text-doux">
        Résumé à copier
      </h2>
      <div aria-label="Texte du résumé" className="text-2xl leading-snug flex flex-col gap-3 rounded-2xl bg-fond border-2 border-filet p-4 shadow-sm">
        {texte.split('\n').map((ligne, i) => (
          <p key={i} className={i === 0 ? 'font-bold' : ''}>
            {ligne}
          </p>
        ))}
      </div>
      <button
        type="button"
        onClick={() => (ouvert ? setAvertir(true) : lancerCopie())}
        className="min-h-cible rounded-2xl bg-canard text-white text-lg font-semibold flex items-center justify-center gap-2 shadow-sm"
      >
        {etat === 'copie' ? <Check size={24} weight="bold" /> : <Copy size={24} weight="bold" />}
        {etat === 'copie' ? 'Copié' : 'Copier en texte'}
      </button>
      {avertir && (
        <div role="alert" className="rounded-lg border-2 border-encre p-3 flex flex-col gap-3">
          <p className="text-lg font-semibold">Un sommeil est encore ouvert. La durée copiée sera fausse. Copier quand même ?</p>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setAvertir(false)} className="min-h-cible rounded-lg border-2 border-encre font-semibold">
              Non, je corrige
            </button>
            <button type="button" onClick={lancerCopie} className="min-h-cible rounded-lg bg-canard text-white font-semibold">
              Copier quand même
            </button>
          </div>
        </div>
      )}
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
          className="min-h-cible rounded-xl border-2 border-filet bg-fond px-3 text-lg"
        />
        <p id="prenom-aide" className="text-doux">
          Il reste sur ce téléphone et n'apparaît que dans ce résumé.
        </p>
      </div>
    </section>
  )
}
