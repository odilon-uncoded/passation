import { at } from '../test/dates'
import {
  creerTemperature,
  creerVentoline,
  dernieres24h,
  derniereTemperature,
  estValideSante,
  formatDegres,
  libelleSaisieSante,
  ligneFriseSante,
  parseDegres,
  patchEditionSante,
  resumeVentoline,
  santeConservees,
  santeDeEnfant,
} from './sante'

const base = { timestamp: at(21, 14, 10), enfantId: 'e1', deviceId: 'd1' }
const v = (jour, h, m, bouffees) => ({ id: `v${jour}${h}${m}`, type: 'ventoline', timestamp: at(jour, h, m), enfantId: 'e1', bouffees })
const t = (jour, h, m, degres) => ({ id: `t${jour}${h}${m}`, type: 'temperature', timestamp: at(jour, h, m), enfantId: 'e1', degres })

describe('saisies de santé', () => {
  it('une Ventoline valide, avec l’enfant', () => {
    expect(creerVentoline({ ...base, bouffees: 3 })).toMatchObject({ type: 'ventoline', bouffees: 3, enfantId: 'e1' })
  })

  it('refuse un nombre de bouffées absurde, ou pas entier', () => {
    expect(creerVentoline({ ...base, bouffees: 0 })).toBeNull()
    expect(creerVentoline({ ...base, bouffees: 21 })).toBeNull()
    expect(creerVentoline({ ...base, bouffees: 2.5 })).toBeNull()
    expect(creerVentoline({ ...base })).toBeNull()
  })

  it('refuse une saisie sans enfant', () => {
    expect(creerVentoline({ ...base, enfantId: undefined, bouffees: 2 })).toBeNull()
    expect(estValideSante({ id: 'x', type: 'ventoline', timestamp: 1, bouffees: 2 })).toBeNull()
  })

  it('une température : virgule ou point, une décimale, bornes de saisie', () => {
    expect(parseDegres('38,4')).toBe(38.4)
    expect(parseDegres('38.4')).toBe(38.4)
    expect(parseDegres(' 39 ')).toBe(39)
    expect(parseDegres('83,4')).toBeNull()
    expect(parseDegres('3,84')).toBeNull()
    expect(parseDegres('38,44')).toBeNull()
    expect(parseDegres('')).toBeNull()
    expect(parseDegres('abc')).toBeNull()
    expect(creerTemperature({ ...base, degres: 38.4 })).toMatchObject({ degres: 38.4 })
    expect(creerTemperature({ ...base, degres: 50 })).toBeNull()
    expect(formatDegres(38)).toBe('38,0')
  })
})

describe('lecture', () => {
  const maintenant = at(21, 17, 0)

  it('la Ventoline : dernière prise, écart avec celle d’avant, total des 24 h', () => {
    const items = [v(21, 14, 40, 3), v(21, 14, 30, 3), v(21, 8, 0, 2), v(19, 8, 0, 2)]
    const r = resumeVentoline(items, maintenant)
    expect(r.dernier.id).toBe('v211440')
    expect(r.depuis).toBe(2 * 3600000 + 20 * 60000)
    expect(r.ecart).toBe(10 * 60000)
    expect(r.prises24h).toBe(3)
    expect(r.bouffees24h).toBe(8)
  })

  it('une seule prise : pas d’écart', () => {
    const r = resumeVentoline([v(21, 14, 40, 3)], maintenant)
    expect(r.ecart).toBeNull()
    expect(r.prises24h).toBe(1)
  })

  it('rien de noté', () => {
    expect(resumeVentoline([], maintenant)).toMatchObject({ dernier: null, depuis: null, ecart: null, prises24h: 0, bouffees24h: 0 })
    expect(derniereTemperature([], maintenant)).toBeNull()
  })

  it('une crise qui passe minuit reste dans les dernières 24 h', () => {
    const items = [v(20, 23, 50, 3), v(21, 0, 5, 3), v(19, 10, 0, 3)]
    expect(dernieres24h(items, maintenant).map((e) => e.id)).toEqual(['v202350', 'v2105'])
  })

  it('une prise de plus de 24 h compte pour « la dernière » mais pas dans le total', () => {
    const r = resumeVentoline([v(20, 9, 0, 4)], maintenant)
    expect(r.dernier).not.toBeNull()
    expect(r.prises24h).toBe(0)
  })

  it('la dernière température', () => {
    const r = derniereTemperature([t(21, 9, 0, 37.8), t(21, 15, 30, 38.4)], maintenant)
    expect(r.evenement.degres).toBe(38.4)
    expect(r.depuis).toBe(90 * 60000)
  })

  it('rétention de 7 jours à la lecture, et par enfant', () => {
    const vieux = v(10, 9, 0, 2)
    const autre = { ...v(21, 9, 0, 2), id: 'autre', enfantId: 'e2' }
    expect(santeConservees([vieux, autre], maintenant).map((e) => e.id)).toEqual(['autre'])
    expect(santeDeEnfant([v(21, 9, 0, 2), autre], 'e2').map((e) => e.id)).toEqual(['autre'])
  })

  it('ignore ce qui est corrompu', () => {
    expect(santeConservees([{ id: 'x', type: 'ventoline' }, null].filter(Boolean), maintenant)).toEqual([])
  })
})

describe('textes', () => {
  it('bandeau et frise : des faits', () => {
    const e = v(21, 14, 40, 1)
    expect(libelleSaisieSante(e)).toBe('Ventoline 1 bouffée à 14h40')
    expect(libelleSaisieSante(v(21, 14, 40, 3))).toBe('Ventoline 3 bouffées à 14h40')
    expect(libelleSaisieSante(t(21, 9, 5, 38))).toBe('Température 38,0 °C à 9h05')
    expect(ligneFriseSante(t(20, 23, 0, 38.4), at(21, 17, 0))).toEqual({ heure: 'hier 23h00', texte: 'Température 38,4 °C' })
  })
})

describe('édition', () => {
  const maintenant = at(21, 17, 0)

  it('corriger une heure et un nombre de bouffées', () => {
    const e = v(21, 14, 40, 3)
    expect(patchEditionSante(e, { heure: '14:30', bouffees: 4, degres: '' }, maintenant)).toEqual({
      timestamp: at(21, 14, 30),
      bouffees: 4,
    })
  })

  it('corriger une température, virgule acceptée', () => {
    const e = t(21, 14, 40, 38.4)
    expect(patchEditionSante(e, { heure: '14:40', bouffees: null, degres: '38,9' }, maintenant)).toEqual({
      timestamp: at(21, 14, 40),
      degres: 38.9,
    })
  })

  it('refuse une valeur invalide ou une heure vide', () => {
    expect(patchEditionSante(t(21, 14, 40, 38.4), { heure: '14:40', degres: '84' }, maintenant)).toBeNull()
    expect(patchEditionSante(v(21, 14, 40, 3), { heure: '', bouffees: 3 }, maintenant)).toBeNull()
    expect(patchEditionSante(v(21, 14, 40, 3), { heure: '14:40', bouffees: 0 }, maintenant)).toBeNull()
  })
})
