import { at, ev } from '../test/dates'
import { texteResume, texteResumeSante } from './resume'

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

describe('texteResumeSante', () => {
  const maintenant = at(21, 17, 0)
  const v = (jour, h, m, bouffees) => ({ id: `v${jour}${h}${m}`, type: 'ventoline', timestamp: at(jour, h, m), enfantId: 'e2', bouffees })
  const d = (h, m, dose, unite = 'mg') => ({ id: `d${h}${m}`, type: 'doliprane', timestamp: at(21, h, m), enfantId: 'e2', dose, unite })
  const t = (h, m, degres) => ({ id: `t${h}${m}`, type: 'temperature', timestamp: at(21, h, m), enfantId: 'e2', degres })

  it('rien de noté : des lignes « aucune »', () => {
    expect(texteResumeSante([], maintenant, 'Noa')).toBe(
      'Noa, dernières 24 h, à 17h00\nVentoline : aucune.\nMédicaments : aucun.\nTempérature : aucune.'
    )
  })

  it('les prises dans l’ordre, avec totaux, hier compris, sans prénom', () => {
    const items = [v(21, 9, 0, 2), v(20, 23, 30, 3), d(14, 0, 100), d(8, 0, 100), t(14, 0, 38.5), v(19, 10, 0, 4)]
    expect(texteResumeSante(items, maintenant)).toBe(
      [
        'dernières 24 h, à 17h00',
        'Ventoline : hier 23h30 (3), 9h00 (2). Total : 5 bouffées.',
        'Doliprane : 8h00 (100 mg), 14h00 (100 mg). Total : 200 mg.',
        'Température : 14h00 (38,5 °C).',
      ].join('\n')
    )
  })

  it('ne parle que des suivis actifs, ml additionnés', () => {
    const items = [d(8, 0, 7.5, 'ml'), d(14, 0, 7.5, 'ml'), v(21, 9, 0, 2)]
    expect(texteResumeSante(items, maintenant, 'Noa', ['medicament'])).toBe(
      'Noa, dernières 24 h, à 17h00\nDoliprane : 8h00 (7,5 ml), 14h00 (7,5 ml). Total : 15 ml.'
    )
  })

  it('une ligne par médicament, avec le nom saisi', () => {
    const m = (h, medicamentId, nom, dose, unite) => ({
      id: `m${h}`, type: 'medicament', medicamentId, nom, timestamp: at(21, h, 0), enfantId: 'e2', dose, unite,
    })
    const items = [m(8, 'a', 'Sirop A', 3, 'gouttes'), m(9, 'b', 'Comprimé B', 0.5, 'dose'), m(12, 'a', 'Sirop A', 2, 'gouttes')]
    expect(texteResumeSante(items, maintenant, '', ['medicament'])).toBe(
      [
        'dernières 24 h, à 17h00',
        'Sirop A : 8h00 (3 gouttes), 12h00 (2 gouttes). Total : 5 gouttes.',
        'Comprimé B : 9h00 (0,5 dose). Total : 0,5 dose.',
      ].join('\n')
    )
  })
})
