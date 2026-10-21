import { at, ev } from '../test/dates'
import { lignesDepuisLeDernier } from './libelles'

const parType = (lignes) => Object.fromEntries(lignes.map((l) => [l.type, l]))

describe('lignesDepuisLeDernier', () => {
  const maintenant = at(21, 17, 0)

  it('rien de noté', () => {
    const l = parType(lignesDepuisLeDernier([], maintenant))
    expect(l.biberon).toMatchObject({ titre: 'Biberon', valeur: 'Rien de noté', detail: null })
    expect(l.selle.valeur).toBe('Rien de noté')
    expect(l.sommeil.valeur).toBe('Rien de noté')
  })

  it("le dernier biberon et la dernière selle, avec l'heure exacte", () => {
    const items = [
      ev({ type: 'biberon', timestamp: at(21, 11, 40), quantite: 150 }),
      ev({ type: 'biberon', timestamp: at(21, 14, 50), quantite: 120 }),
      ev({ type: 'selle', timestamp: at(21, 16, 15), selleType: 'molle' }),
    ]
    const l = parType(lignesDepuisLeDernier(items, maintenant))
    expect(l.biberon).toMatchObject({ valeur: 'il y a 2 h 10', detail: 'à 14h50, 120 ml' })
    expect(l.selle).toMatchObject({ valeur: 'il y a 45 min', detail: 'à 16h15, molle' })
  })

  it('un biberon sans quantité', () => {
    const items = [ev({ type: 'biberon', timestamp: at(21, 16, 0), quantite: null })]
    expect(parType(lignesDepuisLeDernier(items, maintenant)).biberon.detail).toBe('à 16h00')
  })

  it('un sommeil en cours', () => {
    const items = [ev({ type: 'sommeil', timestamp: at(21, 16, 15) })]
    expect(parType(lignesDepuisLeDernier(items, maintenant)).sommeil).toMatchObject({
      valeur: 'dort depuis 45 min',
      detail: 'endormissement à 16h15',
    })
  })

  it('le dernier réveil', () => {
    const items = [ev({ type: 'sommeil', timestamp: at(21, 13, 0), fin: at(21, 15, 40) })]
    expect(parType(lignesDepuisLeDernier(items, maintenant)).sommeil).toMatchObject({
      valeur: 'réveil il y a 1 h 20',
      detail: 'réveil à 15h40',
    })
  })

  it('hier, puis un jour plus ancien par son nom', () => {
    const tot = at(21, 6, 0)
    const items = [
      ev({ type: 'biberon', timestamp: at(20, 22, 30), quantite: 180 }),
      ev({ type: 'selle', timestamp: at(19, 18, 0), selleType: 'moulee' }),
    ]
    const l = parType(lignesDepuisLeDernier(items, tot))
    expect(l.biberon.detail).toBe('hier à 22h30, 180 ml')
    expect(l.selle.detail).toBe('lundi à 18h00, moulée')
  })
})
