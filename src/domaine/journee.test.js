import { at, ev } from '../test/dates'
import { HEURE } from './temps'
import {
  evenementsConserves,
  evenementsDuJour,
  sommeilEnCours,
  depuisLeDernier,
  intervalleMoyenBiberons,
} from './journee'

const biberon = (ts, quantite = 120) => ev({ type: 'biberon', timestamp: ts, quantite })
const selle = (ts) => ev({ type: 'selle', timestamp: ts, selleType: 'molle' })
const sommeil = (ts, fin) => ev({ type: 'sommeil', timestamp: ts, ...(fin ? { fin } : {}) })

describe('purge 7 jours', () => {
  const maintenant = at(22, 12, 0)

  it('écarte ce qui a plus de 7 jours, garde le reste', () => {
    const vieux = biberon(at(15, 11, 59))
    const recent = biberon(at(15, 12, 1))
    expect(evenementsConserves([vieux, recent], maintenant)).toEqual([recent])
  })

  it("un sommeil compte jusqu'à son réveil", () => {
    const s = sommeil(at(15, 10, 0), at(15, 13, 0))
    expect(evenementsConserves([s], maintenant)).toEqual([s])
  })

  it('un sommeil oublié en cours depuis plus de 7 jours disparaît', () => {
    expect(evenementsConserves([sommeil(at(14, 20, 0))], maintenant)).toEqual([])
  })

  it("n'écrit rien : la liste reçue est intacte", () => {
    const items = [biberon(at(10, 8, 0)), biberon(at(22, 8, 0))]
    const copie = structuredClone(items)
    evenementsConserves(items, maintenant)
    expect(items).toEqual(copie)
  })

  it('écarte les événements corrompus', () => {
    expect(evenementsConserves([{ id: 'x', type: 'biberon' }], maintenant)).toEqual([])
  })
})

describe('sommeil en cours', () => {
  it('le plus récent sommeil sans fin', () => {
    const fini = sommeil(at(22, 9, 0), at(22, 10, 0))
    const enCours = sommeil(at(22, 13, 0))
    expect(sommeilEnCours([fini, enCours], at(22, 14, 0))).toBe(enCours)
  })

  it('aucun quand tout est terminé', () => {
    expect(sommeilEnCours([sommeil(at(22, 9, 0), at(22, 10, 0))], at(22, 14, 0))).toBeNull()
  })

  it('"dort depuis" pendant un sommeil, "éveillé depuis" après', () => {
    const s = sommeil(at(22, 13, 0))
    expect(depuisLeDernier([s], at(22, 13, 45)).sommeil).toMatchObject({ etat: 'dort', depuis: 45 * 60000 })
    const termine = { ...s, fin: at(22, 14, 0) }
    expect(depuisLeDernier([termine], at(22, 15, 0)).sommeil).toMatchObject({ etat: 'eveille', depuis: HEURE })
  })

  it('passage minuit : une nuit en cours depuis 20h est dans la journée et dort depuis 10 h', () => {
    const nuit = sommeil(at(21, 20, 0))
    const maintenant = at(22, 6, 0)
    expect(evenementsDuJour([nuit], maintenant)).toEqual([nuit])
    expect(depuisLeDernier([nuit], maintenant).sommeil).toMatchObject({ etat: 'dort', depuis: 10 * HEURE })
  })
})

describe('journée', () => {
  const maintenant = at(22, 12, 0)

  it('commence à minuit et trie dans l’ordre chronologique', () => {
    const hierSoir = biberon(at(21, 23, 0))
    const b1 = biberon(at(22, 11, 0))
    const s1 = selle(at(22, 8, 0))
    expect(evenementsDuJour([b1, hierSoir, s1], maintenant)).toEqual([s1, b1])
  })

  it('passage minuit : garde une nuit terminée ce matin, écarte un sommeil fini hier', () => {
    const nuit = sommeil(at(21, 20, 10), at(22, 7, 5))
    const siesteHier = sommeil(at(21, 14, 0), at(21, 15, 0))
    expect(evenementsDuJour([nuit, siesteHier], maintenant)).toEqual([nuit])
  })

  it('depuis le dernier biberon et la dernière selle', () => {
    const d = depuisLeDernier([biberon(at(22, 8, 0)), biberon(at(22, 10, 0)), selle(at(22, 9, 0))], maintenant)
    expect(d.biberon.depuis).toBe(2 * HEURE)
    expect(d.biberon.evenement.timestamp).toBe(at(22, 10, 0))
    expect(d.selle.depuis).toBe(3 * HEURE)
  })

  it('rien saisi : tout est null', () => {
    expect(depuisLeDernier([], maintenant)).toEqual({ biberon: null, selle: null, sommeil: null })
  })
})

describe('intervalle moyen entre biberons', () => {
  const maintenant = at(22, 18, 0)

  it('null sous deux biberons', () => {
    expect(intervalleMoyenBiberons([], maintenant)).toBeNull()
    expect(intervalleMoyenBiberons([biberon(at(22, 8, 0))], maintenant)).toBeNull()
  })

  it('moyenne des écarts consécutifs, dans le désordre', () => {
    // 8h, 11h, 15h30 : écarts de 3 h et 4 h 30, moyenne 3 h 45.
    const items = [biberon(at(22, 15, 30)), biberon(at(22, 8, 0)), biberon(at(22, 11, 0))]
    expect(intervalleMoyenBiberons(items, maintenant)).toBe(3.75 * HEURE)
  })

  it("passage minuit : le biberon d'hier soir n'entre pas dans la journée", () => {
    const items = [biberon(at(21, 23, 0)), biberon(at(22, 2, 0)), biberon(at(22, 5, 0))]
    expect(intervalleMoyenBiberons(items, maintenant)).toBe(3 * HEURE)
  })

  it('compte un biberon de quantité inconnue', () => {
    const items = [biberon(at(22, 8, 0), null), biberon(at(22, 10, 0))]
    expect(intervalleMoyenBiberons(items, maintenant)).toBe(2 * HEURE)
  })
})
