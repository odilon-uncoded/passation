import { at, ev } from '../test/dates'
import { creerDents, creerHumeur, estValide, HUMEURS } from './evenements'
import { libelleSaisie, ligneFrise } from './libelles'
import { texteResume } from './resume'
import { patchEdition, valeursInitiales } from './edition'
import { ITEMS_PASSATION, itemsValides } from './enfants'

const champs = { timestamp: at(21, 9, 0), source: 'maison', deviceId: 'd' }

describe('humeur et dents', () => {
  it('une humeur doit être parmi les mots proposés', () => {
    expect(creerHumeur({ ...champs, humeur: 'ronchon' })).toMatchObject({ type: 'humeur', humeur: 'ronchon' })
    expect(creerHumeur({ ...champs, humeur: 'triste' })).toBeNull()
    expect(creerHumeur(champs)).toBeNull()
    expect(HUMEURS.map((h) => h.id)).toEqual(['bonne', 'calme', 'espiegle', 'ronchon'])
  })

  it('une poussée dentaire ne porte que son heure', () => {
    const d = creerDents({ ...champs, enfantId: 'e2' })
    expect(d).toMatchObject({ type: 'dents', timestamp: at(21, 9, 0), enfantId: 'e2' })
    expect(estValide(d)).toBe(d)
  })

  it('bandeau et frise', () => {
    const h = ev({ type: 'humeur', timestamp: at(21, 9, 0), humeur: 'bonne' })
    const d = ev({ type: 'dents', timestamp: at(21, 10, 5) })
    expect(libelleSaisie(h)).toBe('Bonne humeur à 9h00')
    expect(libelleSaisie(d)).toBe('Poussée dentaire à 10h05')
    expect(ligneFrise(h, at(21, 17, 0)).texte).toBe('Bonne humeur')
    expect(ligneFrise(d, at(21, 17, 0)).texte).toBe('Poussée dentaire')
  })

  it('résumé : une ligne seulement quand quelque chose est noté', () => {
    const actifs = ['biberon', 'humeur', 'dents']
    const maintenant = at(21, 17, 0)
    expect(texteResume([], maintenant, '', actifs)).toBe(['Mercredi 21 octobre', 'Biberons : aucun.'].join('\n'))
    const items = [
      ev({ type: 'humeur', timestamp: at(21, 14, 0), humeur: 'calme' }),
      ev({ type: 'humeur', timestamp: at(21, 8, 30), humeur: 'ronchon' }),
      ev({ type: 'dents', timestamp: at(21, 9, 0) }),
    ]
    expect(texteResume(items, maintenant, '', actifs)).toBe(
      [
        'Mercredi 21 octobre',
        'Biberons : aucun.',
        'Humeur : 8h30 (ronchon), 14h00 (calme).',
        'Poussée dentaire : 9h00.',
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
    const d = ev({ type: 'dents', timestamp: at(21, 9, 0) })
    expect(patchEdition(d, { ...valeursInitiales(d), heure: '10:15' }, at(21, 17, 0))).toEqual({ timestamp: at(21, 10, 15) })
  })

  it('humeur et dents s’activent par enfant, pas à la migration', () => {
    expect(itemsValides(['dents', 'humeur', 'biberon'])).toEqual(['biberon', 'humeur', 'dents'])
    expect(ITEMS_PASSATION).toEqual(['biberon', 'sommeil', 'selle'])
  })
})
