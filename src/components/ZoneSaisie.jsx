import { useCallback, useState } from 'react'
import { Baby, Drop, Moon, Smiley, Sun, X } from '@phosphor-icons/react'
import { creerBiberon, creerHumeur, creerSelle, creerSommeil } from '../domaine/evenements'
import { sommeilEnCours } from '../domaine/journee'
import { derniereQuantite } from '../domaine/quantites'
import { annulationAjout, annulationModif, annuler } from '../domaine/annulation'
import SaisieBiberon from './SaisieBiberon'
import SaisieSelle from './SaisieSelle'
import SaisieSommeil from './SaisieSommeil'
import SaisieHumeur from './SaisieHumeur'
import Bandeau from './Bandeau'

const TITRES = { biberon: 'Biberon', selle: 'Selle', sommeil: 'Sommeil', humeur: 'Humeur' }
const POINTS = { biberon: 'bg-canard', selle: 'bg-selle', sommeil: 'bg-sommeil', humeur: 'bg-humeur' }

// Les saisies secondaires : de petits liens sous les gros boutons. Seules,
// elles deviennent de gros boutons.
const SECONDAIRES = [
  { id: 'selle', libelle: 'Selle', Icone: Baby },
  { id: 'humeur', libelle: 'Humeur', Icone: Smiley },
]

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

export default function ZoneSaisie({ items, actions, deviceId, enfantId, actifs = ['biberon', 'sommeil', 'selle'] }) {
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

  const champsCommuns = () => ({ source: SOURCE, deviceId, enfantId, timestamp: Date.now() })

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
  const aBiberon = actifs.includes('biberon')
  const aSommeil = actifs.includes('sommeil')
  const secondaires = SECONDAIRES.filter((t) => actifs.includes(t.id))
  const aGros = aBiberon || aSommeil

  return (
    <div className="flex flex-col gap-3 px-4 pt-3 pb-3 bg-fond rounded-t-3xl border-t-2 border-x-2 border-filet shadow-[0_-10px_30px_rgba(20,35,46,0.08)]">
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
        <section aria-label={TITRES[ouvert]} className="rounded-2xl bg-papier border-2 border-filet p-3 flex flex-col gap-3 max-h-[58dvh] min-h-0">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <span aria-hidden className={`inline-block w-3 h-3 rounded-full ${POINTS[ouvert]}`} />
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
              derniere={derniereQuantite(items)}
              onMaintenant={(quantite) => ajouter(creerBiberon({ ...champsCommuns(), quantite }), true)}
              onEnregistrer={(quantite, timestamp) =>
                ajouter(creerBiberon({ source: SOURCE, deviceId, enfantId, timestamp, quantite }), false)
              }
            />
          )}
          {ouvert === 'selle' && (
            <SaisieSelle
              onMaintenant={(selleType) => ajouter(creerSelle({ ...champsCommuns(), selleType }), true)}
              onEnregistrer={(selleType, timestamp) =>
                ajouter(creerSelle({ source: SOURCE, deviceId, enfantId, timestamp, selleType }), false)
              }
            />
          )}
          {ouvert === 'humeur' && (
            <SaisieHumeur
              onMaintenant={(humeur) => ajouter(creerHumeur({ ...champsCommuns(), humeur }), true)}
              onEnregistrer={(humeur, timestamp) =>
                ajouter(creerHumeur({ source: SOURCE, deviceId, enfantId, timestamp, humeur }), false)
              }
            />
          )}
          {ouvert === 'sommeil' && (
            <SaisieSommeil
              onMaintenant={() => ajouter(creerSommeil(champsCommuns()), true)}
              onEnregistrer={(champs) => ajouter(creerSommeil({ source: SOURCE, deviceId, enfantId, ...champs }), false)}
            />
          )}
        </section>
      )}

      {(aBiberon || aSommeil) && (
        <div className={`grid gap-2 ${aBiberon && aSommeil ? 'grid-cols-2' : 'grid-cols-1'}`}>
          {aBiberon && (
            <BoutonType
              teinte="canard"
              libelle="Biberon"
              Icone={Drop}
              actif={ouvert === 'biberon'}
              compact={!!ouvert}
              onClick={() => toucher('biberon')}
            />
          )}
          {aSommeil && (
            <BoutonType
              teinte="sommeil"
              libelle={libelleSommeil}
              Icone={libelleSommeil === 'Réveil' ? Sun : Moon}
              actif={ouvert === 'sommeil'}
              compact={!!ouvert}
              onClick={() => toucher('sommeil')}
            />
          )}
        </div>
      )}

      {aGros && secondaires.length === 1 && secondaires[0].id === 'selle' && (
        <button
          type="button"
          onClick={() => toucher('selle')}
          aria-pressed={ouvert === 'selle'}
          className="self-center min-h-cible px-4 rounded-full text-doux font-medium underline underline-offset-4"
        >
          Noter une selle
        </button>
      )}

      {aGros && (secondaires.length > 1 || (secondaires.length === 1 && secondaires[0].id !== 'selle')) && (
        <div role="group" aria-label="Noter aussi" className="flex items-center justify-center gap-1 whitespace-nowrap">
          <span className="text-doux font-medium">Noter</span>
          {secondaires.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => toucher(t.id)}
              aria-pressed={ouvert === t.id}
              className={`min-h-cible px-2 rounded-full font-semibold underline underline-offset-4 ${
                ouvert === t.id ? 'text-encre' : 'text-doux'
              }`}
            >
              {t.libelle}
            </button>
          ))}
        </div>
      )}

      {!aGros && secondaires.length > 0 && (
        <div className={`grid gap-2 ${secondaires.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
          {secondaires.map((t) => (
            <BoutonType
              key={t.id}
              teinte={t.id}
              libelle={t.libelle}
              Icone={t.Icone}
              actif={ouvert === t.id}
              compact={!!ouvert}
              onClick={() => toucher(t.id)}
            />
          ))}
        </div>
      )}
    </div>
  )
}

const TEINTES = {
  canard: {
    plein: 'bg-canard text-white border-canard',
    ouvert: 'bg-canardclair text-canard border-canard',
  },
  sommeil: {
    plein: 'bg-sommeil text-white border-sommeil',
    ouvert: 'bg-sommeilclair text-sommeil border-sommeil',
  },
  selle: {
    plein: 'bg-selle text-white border-selle',
    ouvert: 'bg-selleclair text-selle border-selle',
  },
  humeur: {
    plein: 'bg-humeur text-white border-humeur',
    ouvert: 'bg-humeurclair text-humeur border-humeur',
  },
}

function BoutonType({ libelle, Icone, actif, onClick, compact, teinte }) {
  const t = TEINTES[teinte]
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={actif}
      className={`${
        compact ? 'h-cible flex-row gap-2' : 'h-24 flex-col gap-1'
      } rounded-2xl flex items-center justify-center text-lg font-bold border-2 shadow-sm ${
        actif ? t.ouvert : t.plein
      }`}
    >
      <Icone size={compact ? 26 : 34} weight="bold" />
      {libelle}
    </button>
  )
}
