import { at } from '../test/dates'
import {
  timestampDepuisHeure,
  plageDepuisHeures,
  formatDuree,
  jourRelatif,
  heureCourte,
  ilYa,
  MINUTE,
  HEURE,
} from './temps'

describe('timestampDepuisHeure', () => {
  it("place une heure passée aujourd'hui", () => {
    expect(timestampDepuisHeure('08:10', at(22, 9, 0))).toBe(at(22, 8, 10))
  })

  it('passage minuit : une heure dans le futur est celle de la veille', () => {
    expect(timestampDepuisHeure('23:50', at(22, 0, 10))).toBe(at(21, 23, 50))
  })

  it('vide vaut maintenant', () => {
    expect(timestampDepuisHeure('', at(22, 9, 0))).toBe(at(22, 9, 0))
  })
})

describe('plageDepuisHeures', () => {
  it('un sommeil dans la journée', () => {
    expect(plageDepuisHeures('13:00', '14:30', at(22, 17, 0))).toEqual({
      timestamp: at(22, 13, 0),
      fin: at(22, 14, 30),
    })
  })

  it('passage minuit : une nuit de 20h10 à 7h05 commence la veille', () => {
    expect(plageDepuisHeures('20:10', '07:05', at(22, 8, 0))).toEqual({
      timestamp: at(21, 20, 10),
      fin: at(22, 7, 5),
    })
  })

  it('passage minuit : saisi à 0h30, un sommeil de 22h à 23h30 est entièrement la veille', () => {
    expect(plageDepuisHeures('22:00', '23:30', at(22, 0, 30))).toEqual({
      timestamp: at(21, 22, 0),
      fin: at(21, 23, 30),
    })
  })

  it('refuse deux heures identiques ou un champ vide', () => {
    expect(plageDepuisHeures('13:00', '13:00', at(22, 17, 0))).toBeNull()
    expect(plageDepuisHeures('', '14:30', at(22, 17, 0))).toBeNull()
    expect(plageDepuisHeures('13:00', '', at(22, 17, 0))).toBeNull()
  })
})

describe('formats', () => {
  it('formatDuree', () => {
    expect(formatDuree(30 * 1000)).toBe("moins d'une minute")
    expect(formatDuree(45 * MINUTE)).toBe('45 min')
    expect(formatDuree(2 * HEURE)).toBe('2 h')
    expect(formatDuree(2 * HEURE + 5 * MINUTE)).toBe('2 h 05')
    expect(formatDuree(10 * HEURE + 55 * MINUTE)).toBe('10 h 55')
  })

  it('heureCourte', () => {
    expect(heureCourte(at(22, 8, 5))).toBe('8h05')
    expect(heureCourte(at(22, 0, 0))).toBe('0h00')
  })

  it('ilYa', () => {
    expect(ilYa(15, at(22, 9, 0))).toBe(at(22, 8, 45))
  })
})

describe('jourRelatif', () => {
  const maintenant = at(21, 9, 0)
  it("rien aujourd'hui, hier, puis le nom du jour", () => {
    expect(jourRelatif(at(21, 0, 0), maintenant)).toBe('')
    expect(jourRelatif(at(20, 23, 59), maintenant)).toBe('hier ')
    expect(jourRelatif(at(20, 0, 0), maintenant)).toBe('hier ')
    expect(jourRelatif(at(19, 23, 0), maintenant)).toBe('lundi ')
  })
})
