import { derniereQuantite, quantitesRapides } from './quantites'
import { at, ev } from '../test/dates'

const bib = (h, m, quantite, jour = 21) => ev({ type: 'biberon', timestamp: at(jour, h, m), quantite })
const maintenant = at(21, 17, 0)

describe('derniereQuantite', () => {
  it('null sans biberon', () => {
    expect(derniereQuantite([], maintenant)).toBeNull()
  })

  it('la plus récente, quel que soit l’ordre de stockage', () => {
    expect(derniereQuantite([bib(14, 0, 210), bib(9, 0, 180)], maintenant)).toBe(210)
  })

  it('un biberon « ? » ne compte pas', () => {
    expect(derniereQuantite([bib(10, 0, 180), bib(14, 0, null)], maintenant)).toBe(180)
  })

  it('ignore les autres types et ce qui a plus de 7 jours', () => {
    const vieux = bib(9, 0, 240, 10)
    const selle = ev({ type: 'selle', timestamp: at(21, 15, 0), selleType: 'molle' })
    expect(derniereQuantite([vieux, selle], maintenant)).toBeNull()
  })
})

describe('quantitesRapides', () => {
  it('sans dernière quantité : 90 à 210', () => {
    expect(quantitesRapides(null)).toEqual([90, 120, 150, 180, 210])
  })

  it('centrées sur la dernière, par pas de 30', () => {
    expect(quantitesRapides(210)).toEqual([150, 180, 210, 240, 270])
  })

  it('une quantité libre se centre sur le multiple de 30 le plus proche', () => {
    expect(quantitesRapides(135)).toEqual([90, 120, 150, 180, 210])
  })

  it('ne descend pas sous 30', () => {
    expect(quantitesRapides(60)).toEqual([30, 60, 90, 120, 150])
  })

  it('ne dépasse pas le maximum de saisie', () => {
    expect(quantitesRapides(500)).toEqual([360, 390, 420, 450, 480])
  })
})
