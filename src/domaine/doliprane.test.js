import { at } from '../test/dates'
import { creerDoliprane, formatDose, libelleSaisieSante, ligneFriseSante, parseDose, patchEditionSante } from './sante'
import {
  brouillonDepuisReglage,
  brouillonVide,
  reglageDepuisBrouillon,
  reglageValide,
  resumeDoliprane,
} from './doliprane'

// Des chiffres de test, sans rapport avec une vraie ordonnance.
const d = (jour, h, m, dose = 100, unite = 'mg') => ({
  id: `d${jour}${h}${m}`,
  type: 'doliprane',
  timestamp: at(jour, h, m),
  enfantId: 'e2',
  dose,
  unite,
})
const maintenant = at(21, 17, 0)

describe('dose', () => {
  it('mg : un entier ; ml : une décimale au plus, virgule acceptée', () => {
    expect(parseDose('100', 'mg')).toBe(100)
    expect(parseDose('100,5', 'mg')).toBeNull()
    expect(parseDose('0', 'mg')).toBeNull()
    expect(parseDose('5000', 'mg')).toBeNull()
    expect(parseDose('7,5', 'ml')).toBe(7.5)
    expect(parseDose('7.5', 'ml')).toBe(7.5)
    expect(parseDose('7,55', 'ml')).toBeNull()
    expect(parseDose('99', 'ml')).toBeNull()
    expect(parseDose('abc', 'mg')).toBeNull()
    expect(parseDose('100', 'g')).toBeNull()
    expect(formatDose(7.5, 'ml')).toBe('7,5 ml')
    expect(formatDose(100, 'mg')).toBe('100 mg')
  })

  it('une prise valide a une dose et une unité', () => {
    const base = { timestamp: at(21, 14, 0), enfantId: 'e2', deviceId: 'd' }
    expect(creerDoliprane({ ...base, dose: 100, unite: 'mg' })).toMatchObject({ type: 'doliprane', dose: 100, unite: 'mg' })
    expect(creerDoliprane({ ...base, dose: 100 })).toBeNull()
    expect(creerDoliprane({ ...base, dose: 0, unite: 'mg' })).toBeNull()
    expect(creerDoliprane({ ...base, dose: 7.5, unite: 'mg' })).toBeNull()
    expect(creerDoliprane({ ...base, dose: 7.5, unite: 'ml' })).not.toBeNull()
  })

  it('textes : des faits', () => {
    expect(libelleSaisieSante(d(21, 14, 5))).toBe('Doliprane 100 mg à 14h05')
    expect(ligneFriseSante(d(21, 14, 5, 7.5, 'ml'), maintenant)).toEqual({ heure: '14h05', texte: 'Doliprane 7,5 ml' })
  })

  it('corriger une dose, dans la même unité', () => {
    expect(patchEditionSante(d(21, 14, 5, 7.5, 'ml'), { heure: '14:00', dose: '8' }, maintenant)).toEqual({
      timestamp: at(21, 14, 0),
      dose: 8,
    })
    expect(patchEditionSante(d(21, 14, 5), { heure: '14:00', dose: '7,5' }, maintenant)).toBeNull()
  })
})

describe('réglage', () => {
  it('seule l’unité est obligatoire', () => {
    expect(reglageValide({ id: 'e2', unite: 'mg' })).toEqual({ id: 'e2', unite: 'mg' })
    expect(reglageValide({ id: 'e2' })).toBeNull()
    expect(reglageValide({ id: 'e2', unite: 'mg', dose: 100, intervalleH: 6, maxPrises: 4 })).not.toBeNull()
  })

  it('une dose absente ou nulle n’est jamais valide', () => {
    const base = { timestamp: at(21, 14, 0), enfantId: 'e2', deviceId: 'd' }
    expect(creerDoliprane({ ...base, dose: null, unite: 'mg' })).toBeNull()
    expect(creerDoliprane({ ...base, unite: 'mg' })).toBeNull()
  })

  it('refuse des nombres absurdes', () => {
    expect(reglageValide({ id: 'e2', unite: 'mg', intervalleH: 0 })).toBeNull()
    expect(reglageValide({ id: 'e2', unite: 'mg', intervalleH: 25 })).toBeNull()
    expect(reglageValide({ id: 'e2', unite: 'mg', maxPrises: 0 })).toBeNull()
    expect(reglageValide({ id: 'e2', unite: 'mg', maxPrises: 13 })).toBeNull()
    expect(reglageValide({ id: 'e2', unite: 'mg', dose: 7.5 })).toBeNull()
  })

  it('le formulaire : vide au départ, les champs vides n’existent pas', () => {
    expect(brouillonVide()).toEqual({ unite: '', dose: '', intervalleH: '', maxPrises: '' })
    expect(reglageDepuisBrouillon(brouillonVide(), 'e2')).toBeNull()
    expect(reglageDepuisBrouillon({ unite: 'ml', dose: '', intervalleH: '', maxPrises: '' }, 'e2')).toEqual({ id: 'e2', unite: 'ml' })
    expect(reglageDepuisBrouillon({ unite: 'ml', dose: '7,5', intervalleH: '6', maxPrises: '4' }, 'e2')).toEqual({
      id: 'e2',
      unite: 'ml',
      dose: 7.5,
      intervalleH: 6,
      maxPrises: 4,
    })
    expect(reglageDepuisBrouillon({ unite: 'ml', dose: '7,55', intervalleH: '', maxPrises: '' }, 'e2')).toBeNull()
    expect(reglageDepuisBrouillon({ unite: 'mg', dose: '', intervalleH: '6h', maxPrises: '' }, 'e2')).toBeNull()
    expect(brouillonDepuisReglage({ id: 'e2', unite: 'ml', dose: 7.5, intervalleH: 6 })).toMatchObject({ dose: '7,5', intervalleH: '6', maxPrises: '' })
  })
})

describe('résumé', () => {
  it('rien de noté', () => {
    expect(resumeDoliprane([], null, maintenant)).toMatchObject({ dernier: null, prises24h: 0, totaux: [], finIntervalle: null, maxAtteint: false })
  })

  it('dernière prise, total des 24 h', () => {
    const items = [d(21, 14, 0), d(21, 8, 0), d(20, 20, 0), d(20, 12, 0), d(19, 8, 0)]
    const r = resumeDoliprane(items, null, maintenant)
    expect(r.dernier.id).toBe('d21140')
    expect(r.depuis).toBe(3 * 3600000)
    expect(r.prises24h).toBe(3)
    expect(r.totaux).toEqual([{ unite: 'mg', total: 300 }])
  })

  it('sans réglage : pas d’heure d’intervalle, pas de maximum', () => {
    const r = resumeDoliprane([d(21, 14, 0)], null, maintenant)
    expect(r.finIntervalle).toBeNull()
    expect(r.maxAtteint).toBe(false)
  })

  it('l’heure de fin de l’intervalle saisi', () => {
    const r = resumeDoliprane([d(21, 14, 0)], { id: 'e2', unite: 'mg', intervalleH: 6 }, maintenant)
    expect(r.finIntervalle).toBe(at(21, 20, 0))
  })

  it('le maximum saisi : atteint, et l’heure où la plus ancienne prise sort des 24 h', () => {
    const items = [d(21, 14, 0), d(21, 8, 0), d(20, 20, 0)]
    const r = resumeDoliprane(items, { id: 'e2', unite: 'mg', maxPrises: 3 }, maintenant)
    expect(r.maxAtteint).toBe(true)
    expect(r.sortDesVingtQuatreH).toBe(at(21, 20, 0))
    expect(resumeDoliprane(items, { id: 'e2', unite: 'mg', maxPrises: 4 }, maintenant).maxAtteint).toBe(false)
  })

  it('un maximum dépassé (prises notées en trop) : l’heure où on repasse sous le maximum', () => {
    const items = [d(21, 14, 0), d(21, 10, 0), d(20, 20, 0), d(20, 18, 30)]
    const r = resumeDoliprane(items, { id: 'e2', unite: 'mg', maxPrises: 3 }, maintenant)
    expect(r.prises24h).toBe(4)
    expect(r.sortDesVingtQuatreH).toBe(at(21, 20, 0))
  })

  it('des unités mélangées s’additionnent séparément', () => {
    const r = resumeDoliprane([d(21, 14, 0, 100, 'mg'), d(21, 15, 0, 7.5, 'ml'), d(21, 9, 0, 7.5, 'ml')], null, maintenant)
    expect(r.totaux).toEqual([
      { unite: 'mg', total: 100 },
      { unite: 'ml', total: 15 },
    ])
  })
})
