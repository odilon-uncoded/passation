import { render, screen, fireEvent, act } from '@testing-library/react'
import { renderPassation } from '../test/app'
import { CLE_EVENEMENTS } from '../domaine/evenements'
import { exportCsv } from '../domaine/exportCsv'
import { at, ev } from '../test/dates'

const stocke = () => JSON.parse(localStorage.getItem(CLE_EVENEMENTS) ?? '[]')
const tap = (nom) => fireEvent.click(screen.getByRole('button', { name: nom }))
const semer = (items) => localStorage.setItem(CLE_EVENEMENTS, JSON.stringify(items))

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(at(21, 17, 0))
})
afterEach(() => vi.useRealTimers())

describe('onglets', () => {
  it("s'ouvre sur Maintenant, la saisie n'existe que là", () => {
    renderPassation()
    expect(screen.getByRole('button', { name: 'Maintenant' })).toHaveAttribute('aria-current', 'page')
    tap('Journée')
    expect(screen.queryByRole('button', { name: 'Biberon' })).toBeNull()
    tap('Maintenant')
    expect(screen.getByRole('button', { name: 'Biberon' })).toBeInTheDocument()
  })
})

describe('Journée', () => {
  const nuit = ev({ type: 'sommeil', timestamp: at(20, 20, 10), fin: at(21, 7, 5) })
  const b1 = ev({ type: 'biberon', timestamp: at(21, 8, 10), quantite: 120 })
  const b2 = ev({ type: 'biberon', timestamp: at(21, 11, 40), quantite: 150 })

  it("la frise dans l'ordre, la nuit d'hier comprise, et l'intervalle moyen", () => {
    semer([b2, b1, nuit])
    renderPassation()
    tap('Journée')
    const lignes = screen.getAllByRole('listitem').map((li) => li.textContent)
    expect(lignes).toEqual(["hier 20h10Sommeil jusqu'à 7h05 (10 h 55)", '8h10Biberon 120 ml', '11h40Biberon 150 ml'])
    expect(screen.getByText(/Entre deux biberons/)).toHaveTextContent('Entre deux biberons : 3 h 30 en moyenne')
  })

  it("pas d'intervalle sous deux biberons", () => {
    semer([b1])
    renderPassation()
    tap('Journée')
    expect(screen.queryByText(/Entre deux biberons/)).toBeNull()
  })

  it('corriger une heure et une quantité', () => {
    semer([b1])
    renderPassation()
    tap('Journée')
    tap('8h10 Biberon 120 ml')
    fireEvent.change(screen.getByLabelText('À'), { target: { value: '08:25' } })
    tap('150')
    tap('Enregistrer')
    expect(stocke()[0]).toMatchObject({ timestamp: at(21, 8, 25), quantite: 150 })
    expect(screen.getByRole('listitem')).toHaveTextContent('8h25Biberon 150 ml')
  })

  it('Enregistrer grisé si une heure est vidée', () => {
    semer([b1])
    renderPassation()
    tap('Journée')
    tap('8h10 Biberon 120 ml')
    fireEvent.change(screen.getByLabelText('À'), { target: { value: '' } })
    expect(screen.getByRole('button', { name: 'Enregistrer' })).toBeDisabled()
  })

  it('supprimer demande un second tap', () => {
    semer([b1])
    renderPassation()
    tap('Journée')
    tap('8h10 Biberon 120 ml')
    tap('Supprimer')
    expect(stocke()).toHaveLength(1)
    tap('Toucher encore pour supprimer')
    expect(stocke()).toEqual([])
    expect(screen.getByText("Rien de noté aujourd'hui.")).toBeInTheDocument()
  })
})

describe('Résumé (en bas de la Journée)', () => {
  it('affiche le texte de la journée et le copie', async () => {
    const writeText = vi.fn().mockResolvedValue()
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    semer([ev({ type: 'biberon', timestamp: at(21, 8, 10), quantite: 120, source: 'creche' })])
    renderPassation()
    tap('Journée')
    expect(screen.getByText('Biberons : 8h10 (120 ml).')).toBeInTheDocument()
    await act(async () => tap('Copier en texte'))
    expect(writeText).toHaveBeenCalledWith(
      ['Mercredi 21 octobre', 'Biberons : 8h10 (120 ml).', 'Selles : aucune.', 'Sommeil : aucun.'].join('\n')
    )
    expect(writeText.mock.calls[0][0]).not.toMatch(/crèche/i)
    expect(screen.getByRole('button', { name: 'Copié' })).toBeInTheDocument()
  })

  it('un sommeil ouvert : la copie demande confirmation', async () => {
    const writeText = vi.fn().mockResolvedValue()
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    semer([ev({ type: 'sommeil', timestamp: at(21, 14, 0) })])
    renderPassation()
    tap('Journée')
    await act(async () => tap('Copier en texte'))
    expect(writeText).not.toHaveBeenCalled()
    expect(screen.getByRole('alert')).toHaveTextContent('Un sommeil est encore ouvert')
    await act(async () => tap('Copier quand même'))
    expect(writeText).toHaveBeenCalledTimes(1)
  })

  it('un sommeil ouvert : « Non, je corrige » ne copie rien', async () => {
    const writeText = vi.fn().mockResolvedValue()
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    semer([ev({ type: 'sommeil', timestamp: at(21, 14, 0) })])
    renderPassation()
    tap('Journée')
    await act(async () => tap('Copier en texte'))
    tap('Non, je corrige')
    expect(screen.queryByRole('alert')).toBeNull()
    expect(writeText).not.toHaveBeenCalled()
  })

})

describe('Repartir de zéro', () => {
  const vendredi = ev({ type: 'biberon', timestamp: at(18, 17, 0), quantite: 120 })
  const oublie = ev({ type: 'sommeil', timestamp: at(18, 19, 0) })

  it('masque les saisies au second tap, sans rien effacer, et Annuler les rend', () => {
    semer([vendredi, oublie])
    renderPassation()
    expect(screen.getByRole('button', { name: 'Réveil' })).toBeInTheDocument()
    tap('Journée')
    tap('Repartir de zéro')
    expect(screen.getAllByRole('listitem')).toHaveLength(1)
    tap('Toucher encore pour repartir de zéro')
    expect(screen.getByText("Rien de noté aujourd'hui.")).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Reparti de zéro à 17h00')
    expect(stocke()).toHaveLength(2)

    tap('Annuler')
    expect(screen.getAllByRole('listitem')).toHaveLength(1)
  })

  it('« Depuis le dernier... » repart à vide, plus de sommeil ouvert', () => {
    semer([vendredi, oublie])
    renderPassation()
    tap('Journée')
    tap('Repartir de zéro')
    tap('Toucher encore pour repartir de zéro')
    tap('Maintenant')
    expect(screen.getByRole('button', { name: 'Sommeil' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Réveil' })).toBeNull()
    expect(screen.getByLabelText('Biberon')).not.toHaveTextContent('17h00')
  })

  it('une saisie faite après la remise reste visible', () => {
    semer([vendredi])
    renderPassation()
    tap('Journée')
    tap('Repartir de zéro')
    tap('Toucher encore pour repartir de zéro')
    tap('Maintenant')
    tap('Biberon')
    tap('150')
    tap('Confirmer')
    tap('Journée')
    expect(screen.getAllByRole('listitem').map((li) => li.textContent)).toEqual(['17h00Biberon 150 ml'])
  })
})
