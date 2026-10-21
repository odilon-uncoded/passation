import { SELLE_TYPES } from './evenements'
import { depuisLeDernier } from './journee'
import { heureCourte, formatDuree, jourRelatif } from './temps'

const libelleSelle = (e) => SELLE_TYPES.find((s) => s.id === e.selleType)?.libelle.toLowerCase()

// Le texte du bandeau qui confirme une saisie. `champ` dit ce qui vient d'être
// saisi sur un sommeil : son début, ou son réveil.
export function libelleSaisie(e, champ = 'timestamp') {
  if (!e) return ''
  const h = heureCourte(e.timestamp)
  if (e.type === 'biberon') return e.quantite ? `Biberon ${e.quantite} ml à ${h}` : `Biberon à ${h}`
  if (e.type === 'selle') return `Selle ${libelleSelle(e)} à ${h}`
  if (champ === 'fin') return `Réveil à ${heureCourte(e.fin)}`
  if (e.fin != null) return `Sommeil de ${h} à ${heureCourte(e.fin)}`
  return `Sommeil depuis ${h}`
}

const quand = (ts, maintenant) => `${jourRelatif(ts, maintenant)}à ${heureCourte(ts)}`

// Les trois lignes du haut de l'écran Maintenant. `valeur` est ce qui se lit
// de loin, `detail` l'heure exacte. Que des faits, aucune appréciation.
export function lignesDepuisLeDernier(items, maintenant = Date.now()) {
  const { biberon, selle, sommeil } = depuisLeDernier(items, maintenant)
  const vide = { valeur: 'Rien de noté', detail: null, vide: true }

  const ligneBiberon = biberon
    ? {
        valeur: `il y a ${formatDuree(biberon.depuis)}`,
        detail: [quand(biberon.evenement.timestamp, maintenant), biberon.evenement.quantite && `${biberon.evenement.quantite} ml`]
          .filter(Boolean)
          .join(', '),
      }
    : vide

  const ligneSelle = selle
    ? {
        valeur: `il y a ${formatDuree(selle.depuis)}`,
        detail: `${quand(selle.evenement.timestamp, maintenant)}, ${libelleSelle(selle.evenement)}`,
      }
    : vide

  let ligneSommeil = vide
  if (sommeil?.etat === 'dort') {
    ligneSommeil = {
      valeur: `dort depuis ${formatDuree(sommeil.depuis)}`,
      detail: `endormissement ${quand(sommeil.evenement.timestamp, maintenant)}`,
    }
  } else if (sommeil) {
    ligneSommeil = {
      valeur: `réveil il y a ${formatDuree(sommeil.depuis)}`,
      detail: `réveil ${quand(sommeil.evenement.fin, maintenant)}`,
    }
  }

  return [
    { type: 'biberon', titre: 'Biberon', ...ligneBiberon },
    { type: 'selle', titre: 'Selle', ...ligneSelle },
    { type: 'sommeil', titre: 'Sommeil', ...ligneSommeil },
  ]
}
