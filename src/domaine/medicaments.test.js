import { at } from '../test/dates'
import { creerPrise, estValideSante, formatDose, libelleSaisieSante, ligneFriseSante, normaliserSante, parseDose, patchEditionSante, santeConservees } from './sante'
import {
  brouillonDepuisMedicament,
  brouillonVide,
  ficheDepuisReglageDoliprane,
  medicamentDepuisBrouillon,
  medicamentValide,
  medicamentsDeEnfant,
  resumeMedicament,
} from './medicaments'

// Des noms et des chiffres de test, sans rapport avec une vraie ordonnance.
const MED = { id: 'm1', enfantId: 'e2', nom: 'Sirop A', unite: 'mg', creeLe: 0 }
const d = (jour, h, m, dose = 100, unite = 'mg') => ({
  id: `d${jour}${h}${m}`,
  type: 'medicament',
  medicamentId: 'm1',
  nom: 'Sirop A',
  timestamp: at(jour, h, m),
  enfantId: 'e2',
  dose,
  unite,
})
const maintenant = at(21, 17, 0)
const ident = { id: 'm1', enfantId: 'e2', creeLe: 0 }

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

  it('gouttes : un entier ; dose : une décimale au plus, au pluriel dès 2', () => {
    expect(parseDose('3', 'gouttes')).toBe(3)
    expect(parseDose('2,5', 'gouttes')).toBeNull()
    expect(parseDose('0,5', 'dose')).toBe(0.5)
    expect(parseDose('25', 'dose')).toBeNull()
    expect(formatDose(1, 'gouttes')).toBe('1 goutte')
    expect(formatDose(3, 'gouttes')).toBe('3 gouttes')
    expect(formatDose(0.5, 'dose')).toBe('0,5 dose')
    expect(formatDose(2, 'dose')).toBe('2 doses')
  })

  it('une prise copie le nom et l’unité de la fiche', () => {
    const base = { timestamp: at(21, 14, 0), enfantId: 'e2', deviceId: 'd' }
    expect(creerPrise({ ...base, medicament: MED, dose: 100 })).toMatchObject({
      type: 'medicament', medicamentId: 'm1', nom: 'Sirop A', dose: 100, unite: 'mg',
    })
    expect(creerPrise({ ...base, medicament: MED })).toBeNull()
    expect(creerPrise({ ...base, medicament: MED, dose: 0 })).toBeNull()
    expect(creerPrise({ ...base, medicament: MED, dose: 7.5 })).toBeNull()
    expect(creerPrise({ ...base, medicament: { ...MED, unite: 'ml' }, dose: 7.5 })).not.toBeNull()
    expect(creerPrise({ ...base, medicament: null, dose: 100 })).toBeNull()
  })

  it('textes : des faits, avec le nom saisi', () => {
    expect(libelleSaisieSante(d(21, 14, 5))).toBe('Sirop A 100 mg à 14h05')
    expect(ligneFriseSante(d(21, 14, 5, 7.5, 'ml'), maintenant)).toEqual({ heure: '14h05', texte: 'Sirop A 7,5 ml' })
  })

  it('une ancienne prise de Doliprane se lit comme une prise de médicament', () => {
    const ancienne = { id: 'x', type: 'doliprane', timestamp: at(21, 14, 0), enfantId: 'e2', dose: 100, unite: 'mg' }
    expect(normaliserSante(ancienne)).toMatchObject({ type: 'medicament', medicamentId: 'doliprane-e2', nom: 'Doliprane' })
    expect(estValideSante(ancienne)).not.toBeNull()
    expect(santeConservees([ancienne], maintenant)[0].type).toBe('medicament')
  })

  it('corriger une dose, dans la même unité', () => {
    expect(patchEditionSante(d(21, 14, 5, 7.5, 'ml'), { heure: '14:00', dose: '8' }, maintenant)).toEqual({
      timestamp: at(21, 14, 0),
      dose: 8,
    })
    expect(patchEditionSante(d(21, 14, 5), { heure: '14:00', dose: '7,5' }, maintenant)).toBeNull()
  })
})

describe('fiche médicament', () => {
  it('nom et unité obligatoires, le reste facultatif', () => {
    expect(medicamentValide(MED)).toEqual(MED)
    expect(medicamentValide({ ...MED, nom: '  ' })).toBeNull()
    expect(medicamentValide({ ...MED, unite: undefined })).toBeNull()
    expect(medicamentValide({ ...MED, dose: 100, intervalleH: 6, maxPrises: 4 })).not.toBeNull()
  })

  it('refuse des nombres absurdes', () => {
    expect(medicamentValide({ ...MED, intervalleH: 0 })).toBeNull()
    expect(medicamentValide({ ...MED, intervalleH: 25 })).toBeNull()
    expect(medicamentValide({ ...MED, maxPrises: 0 })).toBeNull()
    expect(medicamentValide({ ...MED, maxPrises: 13 })).toBeNull()
    expect(medicamentValide({ ...MED, dose: 7.5 })).toBeNull()
  })

  it('le formulaire : vide au départ, les champs vides n’existent pas', () => {
    expect(brouillonVide()).toEqual({ nom: '', unite: '', dose: '', intervalleH: '', maxPrises: '' })
    expect(medicamentDepuisBrouillon(brouillonVide(), ident)).toBeNull()
    expect(medicamentDepuisBrouillon({ ...brouillonVide(), unite: 'ml' }, ident)).toBeNull()
    expect(medicamentDepuisBrouillon({ ...brouillonVide(), nom: ' Sirop A ', unite: 'ml' }, ident)).toEqual({ ...MED, unite: 'ml' })
    expect(medicamentDepuisBrouillon({ nom: 'Sirop A', unite: 'ml', dose: '7,5', intervalleH: '6', maxPrises: '4' }, ident)).toEqual({
      ...MED,
      unite: 'ml',
      dose: 7.5,
      intervalleH: 6,
      maxPrises: 4,
    })
    expect(medicamentDepuisBrouillon({ ...brouillonVide(), nom: 'A', unite: 'ml', dose: '7,55' }, ident)).toBeNull()
    expect(medicamentDepuisBrouillon({ ...brouillonVide(), nom: 'A', unite: 'mg', intervalleH: '6h' }, ident)).toBeNull()
    expect(brouillonDepuisMedicament({ ...MED, unite: 'ml', dose: 7.5, intervalleH: 6 })).toMatchObject({ nom: 'Sirop A', dose: '7,5', intervalleH: '6', maxPrises: '' })
  })

  it('les fiches d’un enfant, dans l’ordre d’ajout', () => {
    const liste = [{ ...MED, id: 'b', creeLe: 2 }, { ...MED, id: 'a', creeLe: 1 }, { ...MED, id: 'c', enfantId: 'autre' }, { id: 'cassé' }]
    expect(medicamentsDeEnfant(liste, 'e2').map((m) => m.id)).toEqual(['a', 'b'])
  })

  it('l’ancien réglage Doliprane devient une fiche « Doliprane »', () => {
    expect(ficheDepuisReglageDoliprane({ id: 'e2', unite: 'ml', dose: 7.5, intervalleH: 6 })).toEqual({
      id: 'doliprane-e2', enfantId: 'e2', nom: 'Doliprane', unite: 'ml', dose: 7.5, intervalleH: 6, creeLe: 0,
    })
    expect(ficheDepuisReglageDoliprane({ id: 'e2' })).toBeNull()
  })
})

describe('résumé', () => {
  it('rien de noté', () => {
    expect(resumeMedicament([], MED, maintenant)).toMatchObject({ dernier: null, prises24h: 0, totaux: [], finIntervalle: null, maxAtteint: false })
  })

  it('dernière prise, total des 24 h', () => {
    const items = [d(21, 14, 0), d(21, 8, 0), d(20, 20, 0), d(20, 12, 0), d(19, 8, 0)]
    const r = resumeMedicament(items, MED, maintenant)
    expect(r.dernier.id).toBe('d21140')
    expect(r.depuis).toBe(3 * 3600000)
    expect(r.prises24h).toBe(3)
    expect(r.totaux).toEqual([{ unite: 'mg', total: 300 }])
  })

  it('sans réglage : pas d’heure d’intervalle, pas de maximum', () => {
    const r = resumeMedicament([d(21, 14, 0)], MED, maintenant)
    expect(r.finIntervalle).toBeNull()
    expect(r.maxAtteint).toBe(false)
  })

  it('l’heure de fin de l’intervalle saisi', () => {
    const r = resumeMedicament([d(21, 14, 0)], { ...MED, intervalleH: 6 }, maintenant)
    expect(r.finIntervalle).toBe(at(21, 20, 0))
  })

  it('le maximum saisi : atteint, et l’heure où la plus ancienne prise sort des 24 h', () => {
    const items = [d(21, 14, 0), d(21, 8, 0), d(20, 20, 0)]
    const r = resumeMedicament(items, { ...MED, maxPrises: 3 }, maintenant)
    expect(r.maxAtteint).toBe(true)
    expect(r.sortDesVingtQuatreH).toBe(at(21, 20, 0))
    expect(resumeMedicament(items, { ...MED, maxPrises: 4 }, maintenant).maxAtteint).toBe(false)
  })

  it('un maximum dépassé (prises notées en trop) : l’heure où on repasse sous le maximum', () => {
    const items = [d(21, 14, 0), d(21, 10, 0), d(20, 20, 0), d(20, 18, 30)]
    const r = resumeMedicament(items, { ...MED, maxPrises: 3 }, maintenant)
    expect(r.prises24h).toBe(4)
    expect(r.sortDesVingtQuatreH).toBe(at(21, 20, 0))
  })

  it('des unités mélangées s’additionnent séparément', () => {
    const r = resumeMedicament([d(21, 14, 0, 100, 'mg'), d(21, 15, 0, 7.5, 'ml'), d(21, 9, 0, 7.5, 'ml')], MED, maintenant)
    expect(r.totaux).toEqual([
      { unite: 'mg', total: 100 },
      { unite: 'ml', total: 15 },
    ])
  })
})
