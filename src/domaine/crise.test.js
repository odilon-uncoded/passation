import { at } from '../test/dates'
import {
  brouillonDepuisProtocole,
  brouillonVide,
  creerCrise,
  criseEnCours,
  criseValide,
  derniereCriseTerminee,
  etatCrise,
  paliersValides,
  prisesDeLaCrise,
  prochainePrise,
  protocoleDepuisBrouillon,
  protocoleValide,
  resumePalier,
  totalBouffees,
} from './crise'

// Des chiffres de test, sans rapport avec un vrai protocole.
const paliers = [
  { apresMin: 0, bouffees: 2, intervalleMin: 5, consigne: '' },
  { apresMin: 20, bouffees: 3, intervalleMin: 8, consigne: 'Texte de test' },
]
const scenario = { id: 's1', nom: 'Test', paliers }
const debut = at(21, 16, 0)
const crise = () => creerCrise({ enfantId: 'e2', scenario, debut })
const prise = (h, m, bouffees, enfantId = 'e2') => ({ id: `p${h}${m}`, type: 'ventoline', timestamp: at(21, h, m), enfantId, bouffees })

describe('protocole', () => {
  it('des paliers valides : le premier à 0, dans l’ordre, sans doublon', () => {
    expect(paliersValides(paliers)).toHaveLength(2)
    expect(paliersValides([{ ...paliers[0], apresMin: 5 }])).toBeNull()
    expect(paliersValides([paliers[1], paliers[0]])).toBeNull()
    expect(paliersValides([paliers[0], { ...paliers[1], apresMin: 0 }])).toBeNull()
    expect(paliersValides([])).toBeNull()
  })

  it('refuse des nombres absurdes', () => {
    expect(paliersValides([{ ...paliers[0], bouffees: 0 }])).toBeNull()
    expect(paliersValides([{ ...paliers[0], bouffees: 99 }])).toBeNull()
    expect(paliersValides([{ ...paliers[0], intervalleMin: 0 }])).toBeNull()
    expect(paliersValides([{ ...paliers[0], intervalleMin: 2.5 }])).toBeNull()
    expect(paliersValides([{ ...paliers[0], consigne: 'x'.repeat(401) }])).toBeNull()
  })

  it('un protocole a un nom par scénario, des ids distincts, et au plus 4 scénarios', () => {
    expect(protocoleValide({ id: 'e2', scenarios: [scenario] })).not.toBeNull()
    expect(protocoleValide({ id: 'e2', scenarios: [{ ...scenario, nom: '  ' }] })).toBeNull()
    expect(protocoleValide({ id: 'e2', scenarios: [scenario, scenario] })).toBeNull()
    expect(protocoleValide({ id: 'e2', scenarios: [] })).toBeNull()
    const cinq = [1, 2, 3, 4, 5].map((n) => ({ ...scenario, id: `s${n}` }))
    expect(protocoleValide({ id: 'e2', scenarios: cinq })).toBeNull()
  })

  it('le formulaire : des textes qui deviennent un protocole, paliers rangés', () => {
    const b = brouillonDepuisProtocole({ id: 'e2', scenarios: [scenario] })
    expect(b.scenarios[0].paliers[0]).toMatchObject({ apresMin: '0', bouffees: '2', intervalleMin: '5' })
    b.scenarios[0].paliers.reverse()
    expect(protocoleDepuisBrouillon(b, 'e2').scenarios[0].paliers.map((p) => p.apresMin)).toEqual([0, 20])
  })

  it('un formulaire incomplet ne donne rien', () => {
    expect(protocoleDepuisBrouillon(brouillonVide(), 'e2')).toBeNull()
    const b = brouillonDepuisProtocole({ id: 'e2', scenarios: [scenario] })
    b.scenarios[0].paliers[1].bouffees = ''
    expect(protocoleDepuisBrouillon(b, 'e2')).toBeNull()
    b.scenarios[0].paliers[1].bouffees = '3a'
    expect(protocoleDepuisBrouillon(b, 'e2')).toBeNull()
  })
})

describe('crise', () => {
  it('une crise garde une copie du protocole au départ', () => {
    const c = crise()
    expect(c).toMatchObject({ enfantId: 'e2', nom: 'Test', debut })
    scenario.paliers[0].bouffees = 9 // le protocole change après coup
    expect(c.paliers[0].bouffees).toBe(2)
    scenario.paliers[0].bouffees = 2
  })

  it('refuse une crise sans scénario valide ou sans enfant', () => {
    expect(creerCrise({ enfantId: 'e2', scenario: { id: 's', nom: '', paliers }, debut })).toBeNull()
    expect(creerCrise({ enfantId: '', scenario, debut })).toBeNull()
  })

  it('le palier suit le temps écoulé, et le suivant est annoncé', () => {
    const c = crise()
    let e = etatCrise(c, at(21, 16, 10))
    expect(e.index).toBe(0)
    expect(e.suivant.dans).toBe(10 * 60000)
    e = etatCrise(c, at(21, 16, 20))
    expect(e.index).toBe(1)
    expect(e.palier.consigne).toBe('Texte de test')
    expect(e.suivant).toBeNull()
    expect(etatCrise(c, at(21, 16, 0)).ecoule).toBe(0)
    expect(etatCrise(c, at(21, 15, 59)).ecoule).toBe(0)
  })

  it('une crise en cours par enfant, la plus récente', () => {
    const a = crise()
    const b = { ...crise(), id: 'autre', debut: at(21, 16, 30) }
    const ailleurs = { ...crise(), id: 'x', enfantId: 'e3' }
    expect(criseEnCours([a, b, ailleurs], 'e2', at(21, 17, 0)).id).toBe('autre')
    expect(criseEnCours([a], 'e3', at(21, 17, 0))).toBeNull()
    expect(criseEnCours([{ ...a, fin: at(21, 16, 40) }], 'e2', at(21, 17, 0))).toBeNull()
  })

  it('la dernière crise terminée', () => {
    const a = { ...crise(), fin: at(21, 16, 40) }
    expect(derniereCriseTerminee([a], 'e2', at(21, 17, 0)).fin).toBe(at(21, 16, 40))
    expect(derniereCriseTerminee([crise()], 'e2', at(21, 17, 0))).toBeNull()
  })

  it('ignore une crise corrompue', () => {
    expect(criseValide({ id: 'x', enfantId: 'e2', debut, paliers: [] })).toBeNull()
    expect(criseValide({ ...crise(), fin: debut - 1 })).toBeNull()
    expect(criseEnCours([{ id: 'x' }, null].filter(Boolean), 'e2', at(21, 17, 0))).toBeNull()
  })

  it('les prises de la crise : celles de cet enfant, depuis le début', () => {
    const c = crise()
    const sante = [
      prise(15, 50, 2), // avant le début
      prise(16, 10, 2),
      prise(16, 5, 2),
      prise(16, 12, 3, 'e3'), // un autre enfant
      { ...prise(16, 20, 1), type: 'temperature' },
    ]
    const prises = prisesDeLaCrise(sante, c, at(21, 17, 0))
    expect(prises.map((e) => e.id)).toEqual(['p165', 'p1610'])
    expect(totalBouffees(prises)).toBe(4)
  })

  it('une crise terminée ne compte pas les prises d’après', () => {
    const c = { ...crise(), fin: at(21, 16, 30) }
    expect(prisesDeLaCrise([prise(16, 10, 2), prise(16, 40, 2)], c, at(21, 17, 0))).toHaveLength(1)
  })

  it('la prochaine prise : dernière prise + l’intervalle du palier, rien sans prise', () => {
    const c = crise()
    expect(prochainePrise([], c.paliers[0])).toBeNull()
    expect(prochainePrise([prise(16, 10, 2)], c.paliers[0])).toBe(at(21, 16, 15))
    expect(prochainePrise([prise(16, 10, 2)], c.paliers[1])).toBe(at(21, 16, 18))
  })

  it('les textes : des faits tirés du protocole saisi', () => {
    expect(resumePalier(paliers[0])).toBe('2 bouffées toutes les 5 min')
    expect(resumePalier({ ...paliers[0], bouffees: 1 })).toBe('1 bouffée toutes les 5 min')
  })
})
