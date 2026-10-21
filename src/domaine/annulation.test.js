import { renderHook, act } from '@testing-library/react'
import { useLocalCollection } from '../hooks/useLocalCollection'
import { creerBiberon, creerSommeil, CLE_EVENEMENTS } from './evenements'
import { annulationAjout, annulationModif, annuler } from './annulation'

const champs = { source: 'maison', deviceId: 'd1' }
const stocke = () => JSON.parse(localStorage.getItem(CLE_EVENEMENTS))

function monter() {
  return renderHook(() => useLocalCollection(CLE_EVENEMENTS))
}

describe('annulation', () => {
  it("annuler un ajout retire l'événement, du stockage aussi", () => {
    const { result } = monter()
    const b = creerBiberon({ ...champs, timestamp: 1000, quantite: 120 })
    act(() => result.current[1].add(b))
    act(() => annuler(annulationAjout(b.id), result.current[1]))
    expect(result.current[0]).toEqual([])
    expect(stocke()).toEqual([])
  })

  it('ne retire que le bon événement quand une autre saisie a suivi', () => {
    const { result } = monter()
    const a = creerBiberon({ ...champs, timestamp: 1000, quantite: 120 })
    const b = creerBiberon({ ...champs, timestamp: 2000, quantite: 150 })
    act(() => result.current[1].add(a))
    const annulation = annulationAjout(a.id)
    act(() => result.current[1].add(b))
    act(() => annuler(annulation, result.current[1]))
    expect(result.current[0]).toEqual([b])
  })

  it('fonctionne avec des actions gardées depuis un ancien rendu', () => {
    const { result } = monter()
    const actionsDuBandeau = result.current[1]
    const a = creerBiberon({ ...champs, timestamp: 1000, quantite: 120 })
    const b = creerBiberon({ ...champs, timestamp: 2000, quantite: 150 })
    act(() => {
      actionsDuBandeau.add(a)
      actionsDuBandeau.add(b)
    })
    expect(result.current[0]).toEqual([b, a])
    act(() => annuler(annulationAjout(a.id), actionsDuBandeau))
    expect(result.current[0]).toEqual([b])
  })

  it('annuler un réveil remet le sommeil en cours', () => {
    const { result } = monter()
    const s = creerSommeil({ ...champs, timestamp: 1000 })
    act(() => result.current[1].add(s))
    const patch = { fin: 5000 }
    const annulation = annulationModif(s, patch)
    act(() => result.current[1].update(s.id, patch))
    expect(result.current[0][0].fin).toBe(5000)
    act(() => annuler(annulation, result.current[1]))
    expect(result.current[0][0].fin).toBeUndefined()
    expect(stocke()[0]).not.toHaveProperty('fin')
  })

  it("annuler un changement d'heure remet l'heure d'avant", () => {
    const { result } = monter()
    const b = creerBiberon({ ...champs, timestamp: 10000, quantite: 120 })
    act(() => result.current[1].add(b))
    const annulation = annulationModif(b, { timestamp: 4000 })
    act(() => result.current[1].update(b.id, { timestamp: 4000 }))
    act(() => annuler(annulation, result.current[1]))
    expect(result.current[0][0].timestamp).toBe(10000)
  })
})

describe('useLocalCollection', () => {
  it('relit ce qui est stocké', () => {
    localStorage.setItem(CLE_EVENEMENTS, JSON.stringify([{ id: 'a', type: 'selle' }]))
    expect(monter().result.current[0]).toEqual([{ id: 'a', type: 'selle' }])
  })

  it('un stockage corrompu donne une liste vide', () => {
    localStorage.setItem(CLE_EVENEMENTS, '{pas du json')
    expect(monter().result.current[0]).toEqual([])
  })

  it("la lecture ne réécrit pas le stockage (purge à la lecture seulement)", () => {
    const brut = JSON.stringify([{ id: 'vieux', type: 'biberon', timestamp: 0, quantite: 90, source: 'maison' }])
    localStorage.setItem(CLE_EVENEMENTS, brut)
    monter()
    expect(localStorage.getItem(CLE_EVENEMENTS)).toBe(brut)
  })
})
