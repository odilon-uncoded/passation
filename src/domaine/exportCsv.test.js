import { exportCsv } from './exportCsv'

const items = [
  { id: 'b', type: 'sommeil', timestamp: Date.UTC(2026, 9, 21, 13, 0), fin: Date.UTC(2026, 9, 21, 14, 30), source: 'creche', deviceId: 'd1' },
  { id: 'a', type: 'biberon', timestamp: Date.UTC(2026, 9, 21, 8, 10), quantite: 120, source: 'maison', deviceId: 'd1' },
]

describe('exportCsv', () => {
  it("trié par heure, sans identifiant d'appareil par défaut", () => {
    expect(exportCsv(items)).toBe(
      [
        'id,type,debut,fin,quantite,selleType,source,humeur',
        'a,biberon,2026-10-21T08:10:00.000Z,,120,,maison,',
        'b,sommeil,2026-10-21T13:00:00.000Z,2026-10-21T14:30:00.000Z,,,creche,',
      ].join('\n')
    )
  })

  it("ajoute l'appareil sur demande", () => {
    expect(exportCsv(items, { avecDeviceId: true }).split('\n')[0]).toBe(
      'id,type,debut,fin,quantite,selleType,source,humeur,deviceId'
    )
  })

  it('une humeur et une poussée dentaire', () => {
    const csv = exportCsv([
      { id: 'h', type: 'humeur', timestamp: Date.UTC(2026, 9, 21, 9, 0), humeur: 'ronchon', source: 'maison' },
      { id: 'd', type: 'dents', timestamp: Date.UTC(2026, 9, 21, 10, 0), source: 'maison' },
    ]).split('\n')
    expect(csv[1]).toBe('h,humeur,2026-10-21T09:00:00.000Z,,,,maison,ronchon')
    expect(csv[2]).toBe('d,dents,2026-10-21T10:00:00.000Z,,,,maison,')
  })

  it('échappe les virgules et guillemets', () => {
    const csv = exportCsv([{ ...items[1], id: 'a,"b"' }])
    expect(csv.split('\n')[1].startsWith('"a,""b"""')).toBe(true)
  })
})
