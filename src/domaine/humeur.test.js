import { at, ev } from '../test/dates'
import { creerHumeur, estValide, HUMEURS } from './evenements'
import { libelleSaisie, ligneFrise } from './libelles'
import { texteResume } from './resume'
import { patchEdition, valeursInitiales } from './edition'
import { ITEMS_PASSATION, itemsValides } from './enfants'

const champs = { timestamp: at(21, 9, 0), source: 'maison', deviceId: 'd' }

describe('humeur', () => {
  it('une humeur doit être parmi les mots proposés', () => {
    expect(creerHumeur({ ...champs, humeur: 'ronchon' })).toMatchObject({ type: 'humeur', humeur: 'ronchon' })
    expect(creerHumeur({ ...champs, humeur: 'triste' })).toBeNull()
    expect(creerHumeur(champs)).toBeNull()
    expect(HUMEURS.map((h) => h.id)).toEqual(['bonne', 'calme', 'espiegle', 'ronchon'])
  })

  it('bandeau et frise', () => {
    const h = ev({ type: 'humeur', timestamp: at(21, 9, 0), humeur: 'bonne' })
    expect(libelleSaisie(h)).toBe('Bonne humeur à 9h00')
    expect(ligneFrise(h, at(21, 17, 0)).texte).toBe('Bonne humeur')
  })

  it('le type dents n’existe pas', () => {
    expect(estValide(ev({ type: 'dents', timestamp: at(21, 9, 0) }))).toBeNull()
  })

  it('résumé : une ligne seulement quand quelque chose est noté', () => {
    const actifs = ['biberon', 'humeur']
    const maintenant = at(21, 17, 0)
    expect(texteResume([], maintenant, '', actifs)).toBe(['Mercredi 21 octobre', 'Biberons : aucun.'].join('\n'))
    const items = [
      ev({ type: 'humeur', timestamp: at(21, 14, 0), humeur: 'calme' }),
      ev({ type: 'humeur', timestamp: at(21, 8, 30), humeur: 'ronchon' }),
    ]
    expect(texteResume(items, maintenant, '', actifs)).toBe(
      [
        'Mercredi 21 octobre',
        'Biberons : aucun.',
        'Humeur : 8h30 (ronchon), 14h00 (calme).',
      ].join('\n')
    )
  })

  it('résumé : rien si le suivi n’est pas activé', () => {
    const items = [ev({ type: 'humeur', timestamp: at(21, 14, 0), humeur: 'calme' })]
    expect(texteResume(items, at(21, 17, 0))).not.toContain('Humeur')
  })

  it('édition d’une humeur', () => {
    const h = ev({ type: 'humeur', timestamp: at(21, 9, 0), humeur: 'bonne' })
    const v = valeursInitiales(h)
    expect(v.humeur).toBe('bonne')
    expect(patchEdition(h, { ...v, humeur: 'espiegle' }, at(21, 17, 0))).toMatchObject({ humeur: 'espiegle' })
  })

  it('l’humeur s’active par enfant, pas à la migration', () => {
    expect(itemsValides(['dents', 'humeur', 'biberon'])).toEqual(['biberon', 'humeur'])
    expect(ITEMS_PASSATION).toEqual(['biberon', 'sommeil', 'selle'])
  })
})
