import { useCallback, useState } from 'react'
import { Drop, Baby, Moon, Sun, X } from '@phosphor-icons/react'
import { creerBiberon, creerSelle, creerSommeil } from '../domaine/evenements'
import { sommeilEnCours } from '../domaine/journee'
import { annulationAjout, annulationModif, annuler } from '../domaine/annulation'
import { ChoixBiberon, ChoixSelle } from './Choix'
import PanneauCreche from './PanneauCreche'
import Bandeau from './Bandeau'
import Interrupteur from './Interrupteur'

const TITRES = { biberon: 'Biberon', selle: 'Selle', sommeil: 'Sommeil' }

// Tout ce qui se touche du pouce, en bas de l'écran : le bandeau de la
// dernière saisie, le panneau du type choisi, l'interrupteur et les trois
// gros boutons.
//
// Maison : Biberon puis quantité, Selle puis type, Sommeil en un tap. La
// saisie vaut maintenant, le bandeau permet de corriger l'heure.
// Crèche : chaque bouton ouvre un panneau qui demande l'heure avant
// d'enregistrer.
export default function ZoneSaisie({ items, actions, source, onSource, deviceId }) {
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

  const champsCommuns = () => ({ source, deviceId, timestamp: Date.now() })

  const toucher = (type) => {
    if (source === 'maison' && type === 'sommeil') {
      setOuvert(null)
      if (enCours) reveiller()
      else ajouter(creerSommeil(champsCommuns()), true)
      return
    }
    // Ouvrir un panneau, c'est passer à autre chose : le bandeau de la saisie
    // précédente se ferme, sinon les gros boutons sortent de l'écran.
    setBandeau(null)
    setOuvert((o) => (o === type ? null : type))
  }

  const enregistrerCreche = (champs) => {
    const commun = { source, deviceId }
    const creer = { biberon: creerBiberon, selle: creerSelle, sommeil: creerSommeil }[ouvert]
    ajouter(creer({ ...commun, ...champs }), false)
  }

  const changerSource = (s) => {
    onSource(s)
    setOuvert(null)
    setBandeau(null)
  }

  const evenementBandeau = bandeau && items.find((e) => e.id === bandeau.id)
  const libelleSommeil = source === 'maison' && enCours ? 'Réveil' : 'Sommeil'

  return (
    <div className="flex flex-col gap-3 px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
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
        <section aria-label={TITRES[ouvert]} className="rounded-xl bg-surface p-3 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">
              {TITRES[ouvert]}
              {source === 'creche' && <span className="font-normal text-doux"> · crèche</span>}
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
          {source === 'creche' ? (
            <PanneauCreche key={ouvert} type={ouvert} onEnregistrer={enregistrerCreche} />
          ) : ouvert === 'biberon' ? (
            <ChoixBiberon onChoisir={(quantite) => ajouter(creerBiberon({ ...champsCommuns(), quantite }), true)} />
          ) : (
            <ChoixSelle onChoisir={(selleType) => ajouter(creerSelle({ ...champsCommuns(), selleType }), true)} />
          )}
        </section>
      )}

      <Interrupteur source={source} onChange={changerSource} />

      <div className="grid grid-cols-3 gap-2">
        <BoutonType libelle="Biberon" Icone={Drop} actif={ouvert === 'biberon'} onClick={() => toucher('biberon')} />
        <BoutonType libelle="Selle" Icone={Baby} actif={ouvert === 'selle'} onClick={() => toucher('selle')} />
        <BoutonType
          libelle={libelleSommeil}
          Icone={libelleSommeil === 'Réveil' ? Sun : Moon}
          actif={ouvert === 'sommeil'}
          onClick={() => toucher('sommeil')}
        />
      </div>
    </div>
  )
}

function BoutonType({ libelle, Icone, actif, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={actif}
      className={`h-24 rounded-xl flex flex-col items-center justify-center gap-1 text-lg font-bold border-2 border-encre ${
        actif ? 'bg-fond text-encre' : 'bg-encre text-fond'
      }`}
    >
      <Icone size={32} weight="bold" />
      {libelle}
    </button>
  )
}
