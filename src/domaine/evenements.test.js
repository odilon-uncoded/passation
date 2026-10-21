import { creerBiberon, creerSelle, creerSommeil, estValide } from './evenements'

const champs = { timestamp: 1000, source: 'maison', deviceId: 'd1' }

describe('création', () => {
  it('un biberon porte sa quantité, ou null si inconnue', () => {
    expect(creerBiberon({ ...champs, quantite: 120 })).toMatchObject({ type: 'biberon', quantite: 120 })
    expect(creerBiberon(champs)).toMatchObject({ type: 'biberon', quantite: null })
  })

  it('refuse une quantité absurde', () => {
    expect(creerBiberon({ ...champs, quantite: 0 })).toBeNull()
    expect(creerBiberon({ ...champs, quantite: 12.5 })).toBeNull()
    expect(creerBiberon({ ...champs, quantite: 900 })).toBeNull()
  })

  it('une selle a un type parmi les trois', () => {
    expect(creerSelle({ ...champs, selleType: 'molle' })).toMatchObject({ selleType: 'molle' })
    expect(creerSelle({ ...champs, selleType: 'normale' })).toBeNull()
  })

  it('un sommeil sans fin est en cours, une fin avant le début est refusée', () => {
    expect(creerSommeil(champs)).not.toHaveProperty('fin')
    expect(creerSommeil({ ...champs, fin: 5000 })).toMatchObject({ fin: 5000 })
    expect(creerSommeil({ ...champs, fin: 500 })).toBeNull()
  })

  it('refuse une source inconnue', () => {
    expect(creerSelle({ ...champs, source: 'nounou', selleType: 'molle' })).toBeNull()
  })

  it('deux saisies dans la même milliseconde ont deux ids', () => {
    expect(creerSommeil(champs).id).not.toBe(creerSommeil(champs).id)
  })

  it('estValide écarte ce qui est corrompu', () => {
    expect(estValide(null)).toBeNull()
    expect(estValide({ id: 'x', type: 'biberon', timestamp: 'hier', source: 'maison' })).toBeNull()
  })
})
