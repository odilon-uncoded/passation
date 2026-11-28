import { render, screen, fireEvent, act, within } from '@testing-library/react'
import { renderPassation } from '../test/app'
import { CLE_EVENEMENTS } from '../domaine/evenements'
import { DUREE_BANDEAU } from './Bandeau'
import { at, ev } from '../test/dates'

const stocke = () => JSON.parse(localStorage.getItem(CLE_EVENEMENTS) ?? '[]')
const tap = (nom) => fireEvent.click(screen.getByRole('button', { name: nom }))
const avancer = (ms) => act(() => vi.advanceTimersByTime(ms))

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(at(21, 17, 0))
})
afterEach(() => vi.useRealTimers())

describe('saisie', () => {
  const semerBiberons = (...bibs) =>
    localStorage.setItem(CLE_EVENEMENTS, JSON.stringify(bibs.map(([h, quantite]) => ev({ type: 'biberon', timestamp: at(21, h, 0), quantite }))))

  it('sans biberon connu : 90 à 210, rien de choisi', () => {
    renderPassation()
    tap('Biberon')
    for (const q of ['90', '120', '150', '180', '210']) expect(screen.getByRole('button', { name: q })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Confirmer' })).toBeDisabled()
  })

  it('Biberon puis Confirmer : la dernière quantité est déjà choisie', () => {
    semerBiberons([14, 210])
    renderPassation()
    tap('Biberon')
    for (const q of ['150', '180', '240', '270']) expect(screen.getByRole('button', { name: q })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '90' })).toBeNull()
    expect(screen.getByRole('button', { name: '210', pressed: true })).toBeInTheDocument()
    expect(screen.getByLabelText('Récapitulatif')).toHaveTextContent('Biberon 210 ml à 17h00')
    tap('Confirmer')
    expect(stocke().filter((e) => e.quantite === 210)).toHaveLength(2)
  })

  it('un biberon « ? » ne compte pas comme dernière quantité', () => {
    semerBiberons([10, 180], [14, null])
    renderPassation()
    tap('Biberon')
    expect(screen.getByRole('button', { name: '180', pressed: true })).toBeInTheDocument()
  })

  it('une dernière quantité libre revient dans le champ', () => {
    semerBiberons([14, 135])
    renderPassation()
    tap('Biberon')
    expect(screen.getByLabelText('Autre quantité en ml')).toHaveValue(135)
    expect(screen.getByLabelText('Récapitulatif')).toHaveTextContent('Biberon 135 ml')
  })

  it('Biberon, 120, Confirmer : rien n’est enregistré avant Confirmer', () => {
    renderPassation()
    tap('Biberon')
    expect(screen.getByRole('button', { name: 'Confirmer' })).toBeDisabled()
    tap('120')
    expect(stocke()).toEqual([])
    expect(screen.getByLabelText('Récapitulatif')).toHaveTextContent('Biberon 120 ml à 17h00')
    tap('Confirmer')
    expect(stocke()).toEqual([
      expect.objectContaining({ type: 'biberon', quantite: 120, timestamp: at(21, 17, 0), source: 'maison' }),
    ])
    expect(screen.getByRole('status')).toHaveTextContent('Biberon 120 ml à 17h00')
  })

  it('"?" enregistre un biberon sans quantité', () => {
    renderPassation()
    tap('Biberon')
    tap('Quantité inconnue')
    tap('Confirmer')
    expect(stocke()[0]).toMatchObject({ quantite: null })
  })

  it('une quantité libre', () => {
    renderPassation()
    tap('Biberon')
    fireEvent.change(screen.getByLabelText('Autre quantité en ml'), { target: { value: '135' } })
    tap('OK')
    expect(stocke()).toEqual([])
    tap('Confirmer')
    expect(stocke()[0]).toMatchObject({ quantite: 135 })
  })

  it('Selle puis Molle', () => {
    renderPassation()
    tap('Noter une selle')
    tap('Molle')
    expect(stocke()).toEqual([])
    expect(screen.getByLabelText('Récapitulatif')).toHaveTextContent('Selle molle à 17h00')
    tap('Confirmer')
    expect(stocke()[0]).toMatchObject({ type: 'selle', selleType: 'molle' })
  })

  it('Annuler retire la saisie', () => {
    renderPassation()
    tap('Biberon')
    tap('90')
    tap('Confirmer')
    tap('Annuler')
    expect(stocke()).toEqual([])
    expect(screen.queryByRole('status')).toBeNull()
  })

  it("ouvrir un panneau ferme le bandeau de la saisie précédente", () => {
    renderPassation()
    tap('Sommeil')
    tap('Il dort maintenant')
    tap('Biberon')
    expect(screen.queryByRole('status')).toBeNull()
    expect(stocke()).toHaveLength(1)
  })

  it('le bandeau se ferme seul après 5 s, la saisie reste', () => {
    renderPassation()
    tap('Noter une selle')
    tap('Liquide')
    tap('Confirmer')
    avancer(DUREE_BANDEAU - 100)
    expect(screen.getByRole('status')).toBeInTheDocument()
    avancer(200)
    expect(screen.queryByRole('status')).toBeNull()
    expect(stocke()).toHaveLength(1)
  })

  it('toucher le bandeau relance le délai', () => {
    renderPassation()
    tap('Noter une selle')
    tap('Liquide')
    tap('Confirmer')
    avancer(4000)
    fireEvent.pointerDown(screen.getByRole('status'))
    avancer(4000)
    expect(screen.getByRole('status')).toBeInTheDocument()
  })

  it('la pastille "il y a 30 min" recule l’heure', () => {
    renderPassation()
    tap('Biberon')
    tap('150')
    tap('Confirmer')
    tap('30 min')
    expect(stocke()[0].timestamp).toBe(at(21, 16, 30))
    expect(screen.getByRole('status')).toHaveTextContent('à 16h30')
  })

  it('Autre heure garde le bandeau ouvert et place l’heure', () => {
    renderPassation()
    tap('Biberon')
    tap('150')
    tap('Confirmer')
    tap('Autre heure')
    avancer(DUREE_BANDEAU * 2)
    fireEvent.change(screen.getByLabelText('Heure'), { target: { value: '15:20' } })
    tap('OK')
    expect(stocke()[0].timestamp).toBe(at(21, 15, 20))
  })

  it('Sommeil puis Réveil, un tap chacun', () => {
    renderPassation()
    tap('Sommeil')
    tap('Il dort maintenant')
    expect(stocke()[0]).toMatchObject({ type: 'sommeil', timestamp: at(21, 17, 0) })
    expect(stocke()[0]).not.toHaveProperty('fin')
    vi.setSystemTime(at(21, 18, 15))
    tap('Réveil')
    expect(stocke()[0]).toMatchObject({ fin: at(21, 18, 15) })
    expect(screen.getByRole('status')).toHaveTextContent('Réveil à 18h15')
    expect(screen.getByRole('button', { name: 'Sommeil' })).toBeInTheDocument()
  })

  it('annuler un réveil remet le sommeil en cours', () => {
    renderPassation()
    tap('Sommeil')
    tap('Il dort maintenant')
    vi.setSystemTime(at(21, 18, 0))
    tap('Réveil')
    tap('Annuler')
    expect(stocke()[0]).not.toHaveProperty('fin')
    expect(screen.getByRole('button', { name: 'Réveil' })).toBeInTheDocument()
  })

  it('une pastille qui placerait le réveil avant l’endormissement est grisée', () => {
    renderPassation()
    tap('Sommeil')
    tap('Il dort maintenant')
    vi.setSystemTime(at(21, 17, 20))
    tap('Réveil')
    expect(screen.getByRole('button', { name: '15 min' })).toBeEnabled()
    expect(screen.getByRole('button', { name: '30 min' })).toBeDisabled()
  })
})

describe('biberon à une autre heure', () => {
  it('Maintenant est choisi d’office et visible', () => {
    renderPassation()
    tap('Biberon')
    const panneau = within(screen.getByRole('region', { name: 'Biberon' }))
    expect(panneau.getByRole('button', { name: 'Maintenant' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('une heure choisie : rien n’est enregistré avant Confirmer, avec un récapitulatif', () => {
    renderPassation()
    tap('Biberon')
    tap('30 min')
    tap('150')
    expect(stocke()).toEqual([])
    expect(screen.getByLabelText('Récapitulatif')).toHaveTextContent('Biberon 150 ml à 16h30')
    tap('Confirmer')
    expect(stocke()[0]).toMatchObject({ type: 'biberon', quantite: 150, timestamp: at(21, 16, 30), source: 'maison' })
    expect(screen.queryByRole('button', { name: 'Autre heure' })).toBeNull()
  })

  it('Autre heure : Confirmer grisé tant que l’heure ou la quantité manque', () => {
    renderPassation()
    tap('Biberon')
    tap('Autre heure')
    tap('120')
    expect(screen.getByRole('button', { name: 'Confirmer' })).toBeDisabled()
    fireEvent.change(screen.getByLabelText('Heure'), { target: { value: '13:30' } })
    expect(screen.getByLabelText('Récapitulatif')).toHaveTextContent('Biberon 120 ml à 13h30')
    tap('Confirmer')
    expect(stocke()[0]).toMatchObject({ quantite: 120, timestamp: at(21, 13, 30) })
  })

  it('revenir à Maintenant garde la quantité, à confirmer', () => {
    renderPassation()
    tap('Biberon')
    tap('1 h')
    tap('90')
    fireEvent.click(within(screen.getByRole('region', { name: 'Biberon' })).getByRole('button', { name: 'Maintenant' }))
    expect(screen.getByLabelText('Récapitulatif')).toHaveTextContent('Biberon 90 ml à 17h00')
    tap('120')
    expect(stocke()).toEqual([])
    tap('Confirmer')
    expect(stocke()).toHaveLength(1)
    expect(stocke()[0]).toMatchObject({ quantite: 120, timestamp: at(21, 17, 0) })
  })
})

describe('sommeil raconté après coup', () => {
  it('de 16h à 17h30 : récapitulatif avec la durée, enregistré à la confirmation', () => {
    renderPassation()
    tap('Sommeil')
    expect(screen.getByLabelText('De')).toHaveValue('')
    fireEvent.change(screen.getByLabelText('De'), { target: { value: '13:00' } })
    fireEvent.change(screen.getByLabelText('À'), { target: { value: '14:30' } })
    expect(stocke()).toEqual([])
    expect(screen.getByLabelText('Récapitulatif')).toHaveTextContent('Sommeil de 13h00 à 14h30 (1 h 30)')
    tap('Confirmer')
    expect(stocke()[0]).toMatchObject({ type: 'sommeil', timestamp: at(21, 13, 0), fin: at(21, 14, 30) })
  })

  it('sans fin : un sommeil en cours depuis l’heure donnée', () => {
    renderPassation()
    tap('Sommeil')
    fireEvent.change(screen.getByLabelText('De'), { target: { value: '15:00' } })
    expect(screen.getByLabelText('Récapitulatif')).toHaveTextContent('Sommeil depuis 15h00, en cours')
    tap('Confirmer')
    expect(stocke()[0]).toMatchObject({ type: 'sommeil', timestamp: at(21, 15, 0) })
    expect(stocke()[0]).not.toHaveProperty('fin')
    expect(screen.getByRole('button', { name: 'Réveil' })).toBeInTheDocument()
  })

  it('Confirmer grisé sans heure de début', () => {
    renderPassation()
    tap('Sommeil')
    expect(screen.getByRole('button', { name: 'Confirmer' })).toBeDisabled()
  })
})

describe('humeur', () => {
  const avecSuivis = (items) => {
    localStorage.setItem('ps-enfants', JSON.stringify([{ id: 'enfant-1', prenom: '', items, creeLe: 0 }]))
  }

  it('sans humeur activée, rien ne change : « Noter une selle »', () => {
    renderPassation()
    expect(screen.getByRole('button', { name: 'Noter une selle' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Humeur' })).toBeNull()
  })

  it('Humeur, un mot, Confirmer', () => {
    avecSuivis(['biberon', 'sommeil', 'selle', 'humeur'])
    renderPassation()
    tap('Humeur')
    expect(screen.getByRole('button', { name: 'Confirmer' })).toBeDisabled()
    tap('Ronchon')
    expect(stocke()).toEqual([])
    expect(screen.getByLabelText('Récapitulatif')).toHaveTextContent('Ronchon à 17h00')
    tap('Confirmer')
    expect(stocke()).toEqual([expect.objectContaining({ type: 'humeur', humeur: 'ronchon', timestamp: at(21, 17, 0) })])
    expect(screen.getByRole('status')).toHaveTextContent('Ronchon à 17h00')
  })

  it('seule, l’humeur est un gros bouton', () => {
    avecSuivis(['humeur'])
    renderPassation()
    tap('Humeur')
    tap('Calme')
    tap('Confirmer')
    expect(stocke()[0]).toMatchObject({ type: 'humeur', humeur: 'calme' })
  })
})

describe('même validation partout', () => {
  it('une selle il y a 30 min passe par le récapitulatif', () => {
    renderPassation()
    tap('Noter une selle')
    tap('30 min')
    tap('Liquide')
    expect(stocke()).toEqual([])
    expect(screen.getByLabelText('Récapitulatif')).toHaveTextContent('Selle liquide à 16h30')
    tap('Confirmer')
    expect(stocke()[0]).toMatchObject({ type: 'selle', selleType: 'liquide', timestamp: at(21, 16, 30) })
  })
})
