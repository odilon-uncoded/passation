import { render, screen, fireEvent, act, within } from '@testing-library/react'
import { renderPassation } from '../test/app'
import { CLE_EVENEMENTS } from '../domaine/evenements'
import { at, ev } from '../test/dates'

const ligne = (titre) => screen.getByRole('listitem', { name: titre })
const avancer = (ms) => act(() => vi.advanceTimersByTime(ms))

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(at(21, 17, 0))
})
afterEach(() => vi.useRealTimers())

describe('Depuis le dernier...', () => {
  it("affiche ce qui est stocké, et rien d'inventé", () => {
    localStorage.setItem(CLE_EVENEMENTS, JSON.stringify([ev({ type: 'biberon', timestamp: at(21, 14, 50), quantite: 120 })]))
    renderPassation()
    expect(ligne('Biberon')).toHaveTextContent('il y a 2 h 10')
    expect(ligne('Biberon')).toHaveTextContent('à 14h50, 120 ml')
    expect(screen.queryByRole('listitem', { name: 'Selle' })).toBeNull()
  })

  it('une saisie apparaît tout de suite', () => {
    renderPassation()
    fireEvent.click(screen.getByRole('button', { name: 'Biberon' }))
    fireEvent.click(screen.getByRole('button', { name: '150' }))
    fireEvent.click(screen.getByRole('button', { name: 'Confirmer' }))
    expect(ligne('Biberon')).toHaveTextContent("il y a moins d'une minute")
  })

  it('se met à jour chaque minute', () => {
    renderPassation()
    fireEvent.click(screen.getByRole('button', { name: 'Sommeil' }))
    fireEvent.click(screen.getByRole('button', { name: 'Il dort maintenant' }))
    expect(ligne('Sommeil')).toHaveTextContent("dort depuis moins d'une minute")
    avancer(60 * 1000)
    expect(ligne('Sommeil')).toHaveTextContent('dort depuis 1 min')
    fireEvent.click(screen.getByRole('button', { name: 'Réveil' }))
    expect(within(ligne('Sommeil')).getByText(/réveil il y a/)).toBeInTheDocument()
  })

  it('pas de carte Selle, même avec une selle notée', () => {
    localStorage.setItem(CLE_EVENEMENTS, JSON.stringify([ev({ type: 'selle', timestamp: at(21, 16, 0), selleType: 'liquide' })]))
    renderPassation()
    expect(screen.queryByRole('listitem', { name: 'Selle' })).toBeNull()
    expect(screen.getByRole('button', { name: 'Noter une selle' })).toBeInTheDocument()
  })

  it('se met à jour au retour au premier plan', () => {
    localStorage.setItem(CLE_EVENEMENTS, JSON.stringify([ev({ type: 'biberon', timestamp: at(21, 16, 0), quantite: 90 })]))
    renderPassation()
    expect(ligne('Biberon')).toHaveTextContent('il y a 1 h')
    // Une minuterie suspendue par iOS : l'heure avance sans tic.
    vi.setSystemTime(at(21, 17, 30))
    act(() => document.dispatchEvent(new Event('visibilitychange')))
    expect(ligne('Biberon')).toHaveTextContent('il y a 1 h 30')
  })
})
