import { at, ev } from '../test/dates'
import { texteResume } from './resume'

describe('texteResume', () => {
  const maintenant = at(21, 17, 0)

  it('une ligne par type, dans l’ordre de la journée', () => {
    const items = [
      ev({ type: 'biberon', timestamp: at(21, 11, 40), quantite: 150 }),
      ev({ type: 'biberon', timestamp: at(21, 8, 10), quantite: 120 }),
      ev({ type: 'selle', timestamp: at(21, 9, 5), selleType: 'molle' }),
      ev({ type: 'sommeil', timestamp: at(20, 20, 10), fin: at(21, 7, 5) }),
      ev({ type: 'sommeil', timestamp: at(21, 9, 30), fin: at(21, 10, 45), source: 'creche' }),
    ]
    expect(texteResume(items, maintenant, 'Léa')).toBe(
      [
        'Léa, mercredi 21 octobre',
        'Biberons : 8h10 (120 ml), 11h40 (150 ml).',
        'Selles : 9h05 (molle).',
        'Sommeil : hier 20h10 à 7h05 (10 h 55), 9h30 à 10h45 (1 h 15).',
      ].join('\n')
    )
  })

  it('sans prénom, sans rien saisi', () => {
    expect(texteResume([], maintenant)).toBe(
      ['Mercredi 21 octobre', 'Biberons : aucun.', 'Selles : aucune.', 'Sommeil : aucun.'].join('\n')
    )
  })

  it('un biberon sans quantité et un sommeil en cours', () => {
    const items = [
      ev({ type: 'biberon', timestamp: at(21, 14, 0), quantite: null }),
      ev({ type: 'sommeil', timestamp: at(21, 16, 15) }),
    ]
    const texte = texteResume(items, maintenant)
    expect(texte).toContain('Biberons : 14h00.')
    expect(texte).toContain('Sommeil : 16h15, en cours (45 min).')
  })

  it('seulement les suivis activés', () => {
    const items = [ev({ type: 'sommeil', timestamp: at(21, 9, 30), fin: at(21, 10, 45) })]
    expect(texteResume(items, maintenant, '', ['sommeil'])).toBe(
      ['Mercredi 21 octobre', 'Sommeil : 9h30 à 10h45 (1 h 15).'].join('\n')
    )
  })
})
