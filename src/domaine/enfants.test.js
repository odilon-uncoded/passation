import {
  creerEnfant,
  enfantsTries,
  estEnfantValide,
  evenementsDeEnfant,
  itemsDuModule,
  itemsValides,
  libelleEnfant,
  libelleItems,
  moduleAOuvrir,
  modulesDeEnfant,
} from './enfants'

describe('enfants', () => {
  it('un enfant garde seulement des suivis connus, dans l’ordre du catalogue', () => {
    expect(itemsValides(['selle', 'inconnu', 'biberon', 'biberon'])).toEqual(['biberon', 'selle'])
    expect(itemsValides('biberon')).toEqual([])
  })

  it('refuse un enfant sans aucun suivi', () => {
    expect(creerEnfant({ prenom: 'Léa', items: [] })).toBeNull()
    expect(creerEnfant({ prenom: 'Léa', items: ['rien'] })).toBeNull()
    expect(estEnfantValide({ id: 'x', items: [] })).toBe(false)
    expect(estEnfantValide({ id: 'x', items: ['biberon'] })).toBe(true)
  })

  it('le prénom est facultatif et nettoyé', () => {
    expect(creerEnfant({ prenom: '  Léa ', items: ['biberon'] }).prenom).toBe('Léa')
    expect(creerEnfant({ items: ['biberon'] }).prenom).toBe('')
  })

  it('les libellés : prénom, sinon Bébé pour le premier, sinon Enfant n', () => {
    expect(libelleEnfant({ prenom: 'Léa' }, 1)).toBe('Léa')
    expect(libelleEnfant({ prenom: '' }, 0)).toBe('Bébé')
    expect(libelleEnfant({ prenom: '' }, 1)).toBe('Enfant 2')
    expect(libelleItems({ items: ['biberon', 'selle'] })).toBe('biberon, selle')
  })

  it('dans l’ordre de création, les enfants invalides écartés', () => {
    const liste = enfantsTries([
      { id: 'b', items: ['sommeil'], creeLe: 20 },
      { id: 'a', items: ['biberon'], creeLe: 10 },
      { id: 'c', items: [], creeLe: 5 },
    ])
    expect(liste.map((e) => e.id)).toEqual(['a', 'b'])
  })

  it('les modules d’un enfant dépendent de ses suivis', () => {
    expect(modulesDeEnfant({ items: ['sommeil'] }).map((m) => m.id)).toEqual(['passation'])
    expect(itemsDuModule({ items: ['sommeil', 'selle'] }, 'passation')).toEqual(['sommeil', 'selle'])
  })

  it('les saisies sans enfantId sont au premier enfant', () => {
    const a = { id: '1' }
    const b = { id: '2', enfantId: 'e2' }
    expect(evenementsDeEnfant([a, b], { id: 'e1' }, 'e1')).toEqual([a])
    expect(evenementsDeEnfant([a, b], { id: 'e2' }, 'e1')).toEqual([b])
  })
})

describe('moduleAOuvrir', () => {
  const deux = { id: 'e2', prenom: '', items: ['biberon', 'ventoline'], creeLe: 10 }
  const passationSeule = { id: 'e3', prenom: '', items: ['biberon'], creeLe: 20 }

  it('Passation la première fois', () => {
    expect(moduleAOuvrir(deux, {})).toBe('passation')
  })

  it('le dernier module ouvert pour cet enfant', () => {
    expect(moduleAOuvrir(deux, { e2: 'sante' })).toBe('sante')
  })

  it('ignore le dernier module d’un autre enfant', () => {
    expect(moduleAOuvrir(deux, { e3: 'sante' })).toBe('passation')
  })

  it('un module désactivé depuis : retour au premier', () => {
    expect(moduleAOuvrir(passationSeule, { e3: 'sante' })).toBe('passation')
  })
})
