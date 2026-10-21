import { at, ev } from '../test/dates'
import { valeursInitiales, patchEdition } from './edition'

const maintenant = at(21, 17, 0)
const modifier = (e, champs) => patchEdition(e, { ...valeursInitiales(e), ...champs }, maintenant)

describe('patchEdition', () => {
  it("change l'heure et la quantité d'un biberon", () => {
    const e = ev({ type: 'biberon', timestamp: at(21, 8, 10), quantite: 120 })
    expect(modifier(e, { heure: '08:40', quantite: null })).toEqual({ timestamp: at(21, 8, 40), quantite: null })
  })

  it("change le type d'une selle", () => {
    const e = ev({ type: 'selle', timestamp: at(21, 9, 5), selleType: 'molle' })
    expect(modifier(e, { selleType: 'moulee' })).toEqual({ timestamp: at(21, 9, 5), selleType: 'moulee' })
  })

  it('une heure après maintenant tombe la veille', () => {
    const e = ev({ type: 'biberon', timestamp: at(21, 8, 10), quantite: 90 })
    expect(modifier(e, { heure: '22:30' }).timestamp).toBe(at(20, 22, 30))
  })

  it("garde une nuit à cheval sur minuit", () => {
    const e = ev({ type: 'sommeil', timestamp: at(20, 20, 10), fin: at(21, 7, 5) })
    expect(modifier(e, { fin: '07:20' })).toEqual({ timestamp: at(20, 20, 10), fin: at(21, 7, 20) })
  })

  it("un sommeil en cours peut recevoir son réveil, ou rester en cours", () => {
    const e = ev({ type: 'sommeil', timestamp: at(21, 16, 15) })
    expect(modifier(e, { heure: '16:00' })).toEqual({ timestamp: at(21, 16, 0) })
    expect(modifier(e, { fin: '16:50' })).toEqual({ timestamp: at(21, 16, 15), fin: at(21, 16, 50) })
  })

  it('refuse un champ vide ou un sommeil terminé qui perdrait son réveil', () => {
    const b = ev({ type: 'biberon', timestamp: at(21, 8, 10), quantite: 90 })
    expect(modifier(b, { heure: '' })).toBeNull()
    const s = ev({ type: 'sommeil', timestamp: at(21, 13, 0), fin: at(21, 14, 0) })
    expect(modifier(s, { fin: '' })).toBeNull()
    expect(modifier(s, { fin: '13:00' })).toBeNull()
  })
})
