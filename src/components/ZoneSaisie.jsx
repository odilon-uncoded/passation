import { useCallback, useState } from 'react'
import { Drop, Moon, Sun, X } from '@phosphor-icons/react'
import { creerBiberon, creerSelle, creerSommeil } from '../domaine/evenements'
import { sommeilEnCours } from '../domaine/journee'
import { annulationAjout, annulationModif, annuler } from '../domaine/annulation'
import { ChoixSelle } from './Choix'
import SaisieBiberon from './SaisieBiberon'
import SaisieSommeil from './SaisieSommeil'
import Bandeau from './Bandeau'

const TITRES = { biberon: 'Biberon', selle: 'Selle', sommeil: 'Sommeil' }

// Tout ce qui se touche du pouce, en bas de l'écran : le bandeau de la
// dernière saisie, le panneau du type choisi et les deux gros boutons
// (Biberon, Sommeil). La selle est optionnelle : un petit lien discret.
//
// Biberon : l'heure est toujours visible (Maintenant d'office), puis la
// quantité. Sommeil : « Il dort maintenant », ou une plage racontée après coup.
// Une heure saisie à la main passe par un récapitulatif à confirmer ; une
// saisie « maintenant » s'enregistre tout de suite, le bandeau permet de
// corriger.
const SOURCE = 'maison'

export default function ZoneSaisie({ items, actions, deviceId }) {
  const [ouvert, setOuvert] = useState(null)
  const [bandeau, setBandeau] = useState(null)
  const enCours = sommeilEnCours(items)
  const fermerBandeau = useCallback(() => setBandeau(null), [])

  const ajouter = (evenement, reglable) => {
    if (!evenement) return
    actions.add(evenement)
    setBandeau({ id: evenement.id, champ: 'timestamp', reglable, annulation: annulationAjout(evenement.id) })
    setOuvert(null)
  }

  const reveiller = () => {
    const patch = { fin: Date.now() }
    const annulation = annulationModif(enCours, patch)
    actions.update(enCours.id, patch)
    setBandeau({ id: enCours.id, champ: 'fin', reglable: true, annulation })
  }

  const champsCommuns = () => ({ source: SOURCE, deviceId, timestamp: Date.now() })

  const toucher = (type) => {
    // Un sommeil en cours : « Réveil » en un tap, comme avant.
    if (type === 'sommeil' && enCours) {
      setOuvert(null)
      reveiller()
      return
    }
    // Ouvrir un panneau, c'est passer à autre chose : le bandeau de la saisie
    // précédente se ferme, sinon les gros boutons sortent de l'écran.
    setBandeau(null)
    setOuvert((o) => (o === type ? null : type))
  }

  const evenementBandeau = bandeau && items.find((e) => e.id === bandeau.id)
  const libelleSommeil = enCours ? 'Réveil' : 'Sommeil'

  return (
    <div className="flex flex-col gap-3 px-4 pt-3 pb-3">
      {evenementBandeau && (
        <Bandeau
          key={`${bandeau.id}-${bandeau.champ}`}
          evenement={evenementBandeau}
          champ={bandeau.champ}
          reglable={bandeau.reglable}
          onAnnuler={() => {
            annuler(bandeau.annulation, actions)
            setBandeau(null)
          }}
          onRegler={(ts) => actions.update(bandeau.id, { [bandeau.champ]: ts })}
          onFermer={fermerBandeau}
        />
      )}

      {ouvert && (
        <section aria-label={TITRES[ouvert]} className="rounded-xl bg-surface p-3 flex flex-col gap-3 max-h-[58dvh] min-h-0">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">
              {TITRES[ouvert]}
            </h2>
            <button
              type="button"
              aria-label="Fermer"
              onClick={() => setOuvert(null)}
              className="w-cible h-cible -m-2 flex items-center justify-center"
            >
              <X size={24} />
            </button>
          </div>
          {ouvert === 'biberon' && (
            <SaisieBiberon
              onMaintenant={(quantite) => ajouter(creerBiberon({ ...champsCommuns(), quantite }), true)}
              onEnregistrer={(quantite, timestamp) =>
                ajouter(creerBiberon({ source: SOURCE, deviceId, timestamp, quantite }), false)
              }
            />
          )}
          {ouvert === 'selle' && (
            <ChoixSelle onChoisir={(selleType) => ajouter(creerSelle({ ...champsCommuns(), selleType }), true)} />
          )}
          {ouvert === 'sommeil' && (
            <SaisieSommeil
              onMaintenant={() => ajouter(creerSommeil(champsCommuns()), true)}
              onEnregistrer={(champs) => ajouter(creerSommeil({ source: SOURCE, deviceId, ...champs }), false)}
            />
          )}
        </section>
      )}

      <div className="grid grid-cols-2 gap-2">
        <BoutonType libelle="Biberon" Icone={Drop} actif={ouvert === 'biberon'} compact={!!ouvert} onClick={() => toucher('biberon')} />
        <BoutonType
          libelle={libelleSommeil}
          Icone={libelleSommeil === 'Réveil' ? Sun : Moon}
          actif={ouvert === 'sommeil'}
          compact={!!ouvert}
          onClick={() => toucher('sommeil')}
        />
      </div>

      <button
        type="button"
        onClick={() => toucher('selle')}
        aria-pressed={ouvert === 'selle'}
        className="self-center min-h-cible px-4 rounded-lg text-doux underline"
      >
        Noter une selle
      </button>
    </div>
  )
}

function BoutonType({ libelle, Icone, actif, onClick, compact }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={actif}
      className={`${
        compact ? 'h-cible flex-row gap-2' : 'h-24 flex-col gap-1'
      } rounded-xl flex items-center justify-center text-lg font-bold border-2 border-encre ${
        actif ? 'bg-fond text-encre' : 'bg-encre text-fond'
      }`}
    >
      <Icone size={compact ? 26 : 32} weight="bold" />
      {libelle}
    </button>
  )
}
