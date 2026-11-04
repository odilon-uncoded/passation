import { creerRemise, remiseValide, sansMasques } from './remise'
import { depuisLeDernier, sommeilEnCours } from './journee'
import { at, ev } from '../test/dates'

const vendredi = ev({ type: 'biberon', timestamp: at(16, 17, 0), quantite: 120 })
const ouvert = ev({ type: 'sommeil', timestamp: at(16, 19, 0) })

describe('remise à zéro', () => {
  it('masque tout ce qui est noté, sommeil ouvert compris', () => {
    const maintenant = at(19, 8, 0)
    const remise = creerRemise('enfant-1', [vendredi, ouvert], maintenant)
    expect(remise).toEqual({ id: 'enfant-1', le: maintenant, masques: [vendredi.id, ouvert.id] })
    const visibles = sansMasques([vendredi, ouvert], remise)
    expect(visibles).toEqual([])
    expect(sommeilEnCours(visibles, maintenant)).toBeNull()
    expect(depuisLeDernier(visibles, maintenant)).toEqual({ biberon: null, selle: null, sommeil: null })
  })

  it("une saisie faite après reste visible, même si elle raconte l'avant", () => {
    const remise = creerRemise('enfant-1', [vendredi], at(19, 8, 0))
    const nuit = ev({ type: 'sommeil', timestamp: at(18, 20, 0), fin: at(19, 7, 0) })
    expect(sansMasques([vendredi, nuit], remise)).toEqual([nuit])
  })

  it("sans remise, rien n'est masqué", () => {
    expect(sansMasques([vendredi], null)).toEqual([vendredi])
  })

  it('écarte une remise illisible', () => {
    expect(remiseValide({ id: 'x' })).toBeNull()
    expect(remiseValide({ id: 'x', le: 1, masques: ['a', 3] })).toEqual({ id: 'x', le: 1, masques: ['a'] })
  })
})
