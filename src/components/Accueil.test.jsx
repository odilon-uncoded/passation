import { render, screen, fireEvent, within } from '@testing-library/react'
import App from '../App'
import { CLE_EVENEMENTS } from '../domaine/evenements'
import { CLE_ENFANTS, CLE_REPRISE } from '../domaine/enfants'
import { exportCsv } from '../domaine/exportCsv'
import { at, ev } from '../test/dates'
import { ENFANT_TEST, semerEnfants } from '../test/app'

const tap = (nom) => fireEvent.click(screen.getByRole('button', { name: nom }))
const enfantsStockes = () => JSON.parse(localStorage.getItem(CLE_ENFANTS) ?? '[]')
const evenementsStockes = () => JSON.parse(localStorage.getItem(CLE_EVENEMENTS) ?? '[]')

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(at(21, 17, 0))
})
afterEach(() => vi.useRealTimers())

describe('première ouverture (onboarding)', () => {
  it('sans rien en stock : bienvenue, rien d’autre', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: 'Bienvenue' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Valider' })).toBeDisabled()
  })

  it('on choisit ses suivis, et seuls ceux-là existent ensuite', () => {
    render(<App />)
    fireEvent.change(screen.getByLabelText('Prénom (facultatif)'), { target: { value: 'Léa' } })
    fireEvent.click(screen.getByRole('checkbox', { name: 'Sommeil' }))
    tap('Valider')
    expect(enfantsStockes()).toEqual([expect.objectContaining({ prenom: 'Léa', items: ['sommeil'] })])
    // On arrive dans le module, avec son seul suivi.
    expect(screen.getByText('Léa')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Sommeil' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Biberon' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Noter une selle' })).toBeNull()
    expect(screen.queryByLabelText('Selle')).toBeNull()
  })

  it('Valider reste grisé si on décoche tout', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('checkbox', { name: 'Biberon' }))
    expect(screen.getByRole('button', { name: 'Valider' })).toBeEnabled()
    fireEvent.click(screen.getByRole('checkbox', { name: 'Biberon' }))
    expect(screen.getByRole('button', { name: 'Valider' })).toBeDisabled()
  })
})

describe("l'app d'avant les enfants", () => {
  it('les saisies et le prénom existants deviennent ceux du premier enfant, rien ne bouge', () => {
    const b = ev({ type: 'biberon', timestamp: at(21, 8, 10), quantite: 120 })
    localStorage.setItem(CLE_EVENEMENTS, JSON.stringify([b]))
    localStorage.setItem('ps-prenom', 'Léa')
    render(<App />)
    expect(screen.queryByRole('heading', { name: 'Bienvenue' })).toBeNull()
    expect(screen.getByRole('button', { name: 'Ouvrir Léa' })).toBeInTheDocument()
    expect(enfantsStockes()[0]).toMatchObject({ prenom: 'Léa', items: ['biberon', 'sommeil', 'selle'] })
    expect(evenementsStockes()).toEqual([b]) // intact, toujours sans enfantId
    tap('Ouvrir Léa')
    tap('Journée')
    expect(screen.getAllByRole('listitem').map((li) => li.textContent)).toEqual(['8h10Biberon 120 ml'])
  })

  it('sans prénom, le premier enfant s’appelle Bébé', () => {
    localStorage.setItem(CLE_EVENEMENTS, JSON.stringify([]))
    render(<App />)
    expect(screen.getByRole('button', { name: 'Ouvrir Bébé' })).toBeInTheDocument()
  })
})

describe('accueil et navigation', () => {
  it('un enfant n’a qu’un module : un tap l’ouvre, et Accueil ramène', () => {
    semerEnfants()
    render(<App />)
    expect(screen.getByRole('heading', { name: 'Qui suit-on ?' })).toBeInTheDocument()
    tap('Ouvrir Bébé')
    expect(screen.getByRole('button', { name: 'Biberon' })).toBeInTheDocument()
    tap('Accueil')
    expect(screen.getByRole('heading', { name: 'Qui suit-on ?' })).toBeInTheDocument()
  })

  it('Reprendre : absent la première fois, puis ramène au dernier endroit', () => {
    semerEnfants()
    const { unmount } = render(<App />)
    expect(screen.queryByRole('button', { name: /Reprendre/ })).toBeNull()
    tap('Ouvrir Bébé')
    unmount()
    render(<App />)
    tap('Reprendre : Bébé, Passation')
    expect(screen.getByRole('button', { name: 'Biberon' })).toBeInTheDocument()
  })

  it('Reprendre disparaît si l’enfant n’existe plus', () => {
    semerEnfants()
    localStorage.setItem(CLE_REPRISE, JSON.stringify({ enfantId: 'fantome', module: 'passation' }))
    render(<App />)
    expect(screen.queryByRole('button', { name: /Reprendre/ })).toBeNull()
  })
})

describe('plusieurs enfants', () => {
  const deux = [ENFANT_TEST, { id: 'e2', prenom: 'Noa', items: ['sommeil'], creeLe: 10 }]

  it('chacun ses suivis, ses saisies, et le premier garde un format inchangé', () => {
    semerEnfants(deux)
    render(<App />)
    tap('Ouvrir Bébé')
    tap('Biberon')
    tap('120')
    tap('Confirmer')
    tap('Accueil')
    tap('Ouvrir Noa')
    expect(screen.queryByRole('button', { name: 'Biberon' })).toBeNull()
    tap('Sommeil')
    tap('Il dort maintenant')
    const stocke = evenementsStockes()
    expect(stocke.find((e) => e.type === 'biberon')).not.toHaveProperty('enfantId')
    expect(stocke.find((e) => e.type === 'sommeil')).toMatchObject({ enfantId: 'e2' })
    // Le sommeil de Noa n'apparaît pas chez le premier.
    tap('Accueil')
    tap('Ouvrir Bébé')
    tap('Journée')
    expect(screen.queryByText(/Sommeil en cours/)).toBeNull()
    expect(screen.getByText('Biberon 120 ml')).toBeInTheDocument()
  })

  it('un sommeil ouvert chez l’un ne bloque pas le Réveil de l’autre', () => {
    semerEnfants([ENFANT_TEST, { id: 'e2', prenom: 'Noa', items: ['sommeil', 'biberon'], creeLe: 10 }])
    render(<App />)
    tap('Ouvrir Noa')
    tap('Sommeil')
    tap('Il dort maintenant')
    tap('Accueil')
    tap('Ouvrir Bébé')
    expect(screen.getByRole('button', { name: 'Sommeil' })).toBeInTheDocument()
  })

  it('Ajouter un enfant : un prénom, des suivis, puis il est ouvert', () => {
    semerEnfants()
    render(<App />)
    tap('Ajouter un enfant')
    fireEvent.change(screen.getByLabelText('Prénom (facultatif)'), { target: { value: 'Noa' } })
    fireEvent.click(screen.getByRole('checkbox', { name: 'Biberon' }))
    tap('Valider')
    expect(enfantsStockes()).toHaveLength(2)
    expect(enfantsStockes().find((e) => e.prenom === 'Noa')).toMatchObject({ items: ['biberon'] })
    expect(screen.getByRole('button', { name: 'Biberon' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Sommeil' })).toBeNull()
  })

  it('Modifier : retirer la selle la fait disparaître', () => {
    semerEnfants()
    render(<App />)
    tap('Modifier Bébé')
    fireEvent.click(screen.getByRole('checkbox', { name: 'Selle' }))
    tap('Valider')
    tap('Ouvrir Bébé')
    expect(screen.queryByRole('button', { name: 'Noter une selle' })).toBeNull()
    expect(screen.queryByLabelText('Selle')).toBeNull()
  })

  it('Retour depuis l’éditeur ne change rien', () => {
    semerEnfants()
    render(<App />)
    tap('Modifier Bébé')
    fireEvent.click(screen.getByRole('checkbox', { name: 'Selle' }))
    tap('Retour')
    expect(enfantsStockes()[0].items).toEqual(['biberon', 'sommeil', 'selle'])
  })
})

describe('les suivis activés partout', () => {
  it('Depuis le dernier et le résumé ne montrent que les suivis choisis', () => {
    semerEnfants([{ ...ENFANT_TEST, items: ['sommeil'] }])
    render(<App />)
    tap('Ouvrir Bébé')
    expect(screen.getByLabelText('Sommeil', { selector: 'li' })).toBeInTheDocument()
    expect(screen.queryByLabelText('Biberon', { selector: 'li' })).toBeNull()
    tap('Journée')
    expect(screen.getByLabelText('Texte du résumé')).not.toHaveTextContent('Biberons')
    expect(screen.getByLabelText('Texte du résumé')).toHaveTextContent('Sommeil')
  })

  it('le prénom, saisi dans la fiche, ouvre le résumé ; il reste hors des saisies et de l’export', () => {
    semerEnfants()
    localStorage.setItem(CLE_EVENEMENTS, JSON.stringify([ev({ type: 'biberon', timestamp: at(21, 8, 10), quantite: 120 })]))
    render(<App />)
    tap('Modifier Bébé')
    fireEvent.change(screen.getByLabelText('Prénom (facultatif)'), { target: { value: 'Léa' } })
    tap('Valider')
    tap('Ouvrir Léa')
    tap('Journée')
    expect(screen.getByText('Léa, mercredi 21 octobre')).toBeInTheDocument()
    expect(localStorage.getItem(CLE_EVENEMENTS)).not.toMatch(/Léa/)
    expect(exportCsv(evenementsStockes())).not.toMatch(/Léa/)
    expect(within(screen.getByLabelText('Texte du résumé')).getByText('Biberons : 8h10 (120 ml).')).toBeInTheDocument()
  })
})
