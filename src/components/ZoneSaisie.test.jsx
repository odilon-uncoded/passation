import { render, screen, fireEvent, act } from '@testing-library/react'
import App from '../App'
import { CLE_EVENEMENTS } from '../domaine/evenements'
import { DUREE_BANDEAU } from './Bandeau'
import { at } from '../test/dates'

const stocke = () => JSON.parse(localStorage.getItem(CLE_EVENEMENTS) ?? '[]')
const tap = (nom) => fireEvent.click(screen.getByRole('button', { name: nom }))
const avancer = (ms) => act(() => vi.advanceTimersByTime(ms))

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(at(21, 17, 0))
})
afterEach(() => vi.useRealTimers())

describe('mode Maison', () => {
  it('Biberon puis 120 : enregistré maintenant, en deux taps', () => {
    render(<App />)
    tap('Biberon')
    tap('120')
    expect(stocke()).toEqual([
      expect.objectContaining({ type: 'biberon', quantite: 120, timestamp: at(21, 17, 0), source: 'maison' }),
    ])
    expect(screen.getByRole('status')).toHaveTextContent('Biberon 120 ml à 17h00')
  })

  it('"?" enregistre un biberon sans quantité', () => {
    render(<App />)
    tap('Biberon')
    tap('Quantité inconnue')
    expect(stocke()[0]).toMatchObject({ quantite: null })
  })

  it('une quantité libre', () => {
    render(<App />)
    tap('Biberon')
    fireEvent.change(screen.getByLabelText('Autre quantité en ml'), { target: { value: '135' } })
    tap('OK')
    expect(stocke()[0]).toMatchObject({ quantite: 135 })
  })

  it('Selle puis Molle', () => {
    render(<App />)
    tap('Selle')
    tap('Molle')
    expect(stocke()[0]).toMatchObject({ type: 'selle', selleType: 'molle' })
  })

  it('Annuler retire la saisie', () => {
    render(<App />)
    tap('Biberon')
    tap('90')
    tap('Annuler')
    expect(stocke()).toEqual([])
    expect(screen.queryByRole('status')).toBeNull()
  })

  it("ouvrir un panneau ferme le bandeau de la saisie précédente", () => {
    render(<App />)
    tap('Sommeil')
    tap('Biberon')
    expect(screen.queryByRole('status')).toBeNull()
    expect(stocke()).toHaveLength(1)
  })

  it('le bandeau se ferme seul après 5 s, la saisie reste', () => {
    render(<App />)
    tap('Selle')
    tap('Liquide')
    avancer(DUREE_BANDEAU - 100)
    expect(screen.getByRole('status')).toBeInTheDocument()
    avancer(200)
    expect(screen.queryByRole('status')).toBeNull()
    expect(stocke()).toHaveLength(1)
  })

  it('toucher le bandeau relance le délai', () => {
    render(<App />)
    tap('Selle')
    tap('Liquide')
    avancer(4000)
    fireEvent.pointerDown(screen.getByRole('status'))
    avancer(4000)
    expect(screen.getByRole('status')).toBeInTheDocument()
  })

  it('la pastille "il y a 30 min" recule l’heure', () => {
    render(<App />)
    tap('Biberon')
    tap('150')
    tap('30 min')
    expect(stocke()[0].timestamp).toBe(at(21, 16, 30))
    expect(screen.getByRole('status')).toHaveTextContent('à 16h30')
  })

  it('Autre heure garde le bandeau ouvert et place l’heure', () => {
    render(<App />)
    tap('Biberon')
    tap('150')
    tap('Autre heure')
    avancer(DUREE_BANDEAU * 2)
    fireEvent.change(screen.getByLabelText('Heure'), { target: { value: '15:20' } })
    tap('OK')
    expect(stocke()[0].timestamp).toBe(at(21, 15, 20))
  })

  it('Sommeil puis Réveil, un tap chacun', () => {
    render(<App />)
    tap('Sommeil')
    expect(stocke()[0]).toMatchObject({ type: 'sommeil', timestamp: at(21, 17, 0) })
    expect(stocke()[0]).not.toHaveProperty('fin')
    vi.setSystemTime(at(21, 18, 15))
    tap('Réveil')
    expect(stocke()[0]).toMatchObject({ fin: at(21, 18, 15) })
    expect(screen.getByRole('status')).toHaveTextContent('Réveil à 18h15')
    expect(screen.getByRole('button', { name: 'Sommeil' })).toBeInTheDocument()
  })

  it('annuler un réveil remet le sommeil en cours', () => {
    render(<App />)
    tap('Sommeil')
    vi.setSystemTime(at(21, 18, 0))
    tap('Réveil')
    tap('Annuler')
    expect(stocke()[0]).not.toHaveProperty('fin')
    expect(screen.getByRole('button', { name: 'Réveil' })).toBeInTheDocument()
  })

  it('une pastille qui placerait le réveil avant l’endormissement est grisée', () => {
    render(<App />)
    tap('Sommeil')
    vi.setSystemTime(at(21, 17, 20))
    tap('Réveil')
    expect(screen.getByRole('button', { name: '15 min' })).toBeEnabled()
    expect(screen.getByRole('button', { name: '30 min' })).toBeDisabled()
  })
})

describe('mode Crèche', () => {
  const passerEnCreche = () => fireEvent.click(screen.getByRole('radio', { name: 'Crèche' }))

  it("l'interrupteur reste dans sa position", () => {
    const { unmount } = render(<App />)
    passerEnCreche()
    unmount()
    render(<App />)
    expect(screen.getByRole('radio', { name: 'Crèche' })).toHaveAttribute('aria-checked', 'true')
  })

  it("un biberon demande l'heure : Enregistrer grisé tant qu'elle manque", () => {
    render(<App />)
    passerEnCreche()
    tap('Biberon')
    tap('150')
    expect(stocke()).toEqual([])
    expect(screen.getByRole('button', { name: 'Enregistrer' })).toBeDisabled()
    fireEvent.change(screen.getByLabelText('À'), { target: { value: '11:40' } })
    tap('Enregistrer')
    expect(stocke()[0]).toMatchObject({ quantite: 150, timestamp: at(21, 11, 40), source: 'creche' })
  })

  it('le champ heure est vide à l’ouverture', () => {
    render(<App />)
    passerEnCreche()
    tap('Selle')
    expect(screen.getByLabelText('À')).toHaveValue('')
  })

  it("la pastille remplit l'heure", () => {
    render(<App />)
    passerEnCreche()
    tap('Selle')
    tap('Moulée')
    tap('1 h')
    tap('Enregistrer')
    expect(stocke()[0]).toMatchObject({ selleType: 'moulee', timestamp: at(21, 16, 0), source: 'creche' })
  })

  it('un sommeil se saisit avec De et À, vides au départ', () => {
    render(<App />)
    passerEnCreche()
    tap('Sommeil')
    expect(screen.getByLabelText('De')).toHaveValue('')
    fireEvent.change(screen.getByLabelText('De'), { target: { value: '13:00' } })
    expect(screen.getByRole('button', { name: 'Enregistrer' })).toBeDisabled()
    fireEvent.change(screen.getByLabelText('À'), { target: { value: '14:30' } })
    tap('Enregistrer')
    expect(stocke()[0]).toMatchObject({ type: 'sommeil', timestamp: at(21, 13, 0), fin: at(21, 14, 30) })
    expect(screen.getByRole('status')).toHaveTextContent('Sommeil de 13h00 à 14h30')
  })

  it("le bandeau n'offre qu'Annuler, l'heure ayant été choisie", () => {
    render(<App />)
    passerEnCreche()
    tap('Selle')
    tap('Molle')
    tap('15 min')
    tap('Enregistrer')
    expect(screen.queryByRole('button', { name: 'Autre heure' })).toBeNull()
    tap('Annuler')
    expect(stocke()).toEqual([])
  })
})
