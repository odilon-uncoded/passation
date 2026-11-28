import { render, screen, fireEvent, within, act } from '@testing-library/react'
import App from '../App'
import { CLE_SANTE } from '../domaine/sante'
import { at } from '../test/dates'
import { ENFANT_TEST, semerEnfants } from '../test/app'

const tap = (nom) => fireEvent.click(screen.getByRole('button', { name: nom }))
const stocke = () => JSON.parse(localStorage.getItem(CLE_SANTE) ?? '[]')
const semer = (items) => localStorage.setItem(CLE_SANTE, JSON.stringify(items))
const panneau = (nom) => within(screen.getByRole('region', { name: nom }))
const fille = { id: 'e2', prenom: 'Noa', items: ['ventoline', 'temperature'], creeLe: 10 }
const vent = (id, h, m, bouffees) => ({ id, type: 'ventoline', timestamp: at(21, h, m), enfantId: 'e2', bouffees })

function ouvrirSante(enfants = [ENFANT_TEST, fille]) {
  semerEnfants(enfants)
  render(<App />)
  tap('Ouvrir Noa')
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(at(21, 17, 0))
})
afterEach(() => vi.useRealTimers())

describe('Santé : Ventoline', () => {
  it('3 bouffées maintenant : rien n’est enregistré avant Confirmer', () => {
    ouvrirSante()
    tap('Ventoline')
    tap('3 bouffées')
    expect(stocke()).toEqual([])
    expect(screen.getByLabelText('Récapitulatif')).toHaveTextContent('Ventoline 3 bouffées à 17h00')
    tap('Confirmer')
    expect(stocke()).toEqual([
      expect.objectContaining({ type: 'ventoline', bouffees: 3, timestamp: at(21, 17, 0), enfantId: 'e2' }),
    ])
    expect(screen.getByRole('status')).toHaveTextContent('Ventoline 3 bouffées à 17h00')
  })

  it('Annuler retire la saisie', () => {
    ouvrirSante()
    tap('Ventoline')
    tap('2 bouffées')
    tap('Confirmer')
    tap('Annuler')
    expect(stocke()).toEqual([])
  })

  it('un autre nombre de bouffées', () => {
    ouvrirSante()
    tap('Ventoline')
    fireEvent.change(screen.getByLabelText('Autre nombre de bouffées'), { target: { value: '8' } })
    tap('OK')
    tap('Confirmer')
    expect(stocke()[0]).toMatchObject({ bouffees: 8 })
  })

  it('une autre heure : récapitulatif, rien n’est enregistré avant Confirmer', () => {
    ouvrirSante()
    tap('Ventoline')
    tap('30 min')
    tap('4 bouffées')
    expect(stocke()).toEqual([])
    expect(screen.getByLabelText('Récapitulatif')).toHaveTextContent('Ventoline 4 bouffées à 16h30')
    tap('Confirmer')
    expect(stocke()[0]).toMatchObject({ bouffees: 4, timestamp: at(21, 16, 30) })
  })

  it('Confirmer grisé tant que l’heure ou le nombre manque', () => {
    ouvrirSante()
    tap('Ventoline')
    tap('Autre heure')
    tap('3 bouffées')
    expect(screen.getByRole('button', { name: 'Confirmer' })).toBeDisabled()
    fireEvent.change(screen.getByLabelText('Heure'), { target: { value: '15:45' } })
    tap('Confirmer')
    expect(stocke()[0]).toMatchObject({ timestamp: at(21, 15, 45), bouffees: 3 })
  })

  it('Depuis la dernière prise : durée, écart avec la précédente, total 24 h', () => {
    semer([vent('a', 16, 40, 3), vent('b', 16, 30, 3), vent('c', 9, 0, 2)])
    ouvrirSante()
    const carte = within(screen.getByLabelText('Ventoline', { selector: 'li' }))
    expect(carte.getByText('il y a 20 min')).toBeInTheDocument()
    expect(carte.getByText(/16h40, 3 bouffées/)).toBeInTheDocument()
    expect(carte.getByText("Intervalle : 10 min")).toBeInTheDocument()
    expect(carte.getByText('24 h : 8 bouffées, 3 prises')).toBeInTheDocument()
  })

  it('une saisie apparaît tout de suite, sans seuil ni conseil', () => {
    ouvrirSante()
    expect(screen.getAllByText('Rien de noté')).toHaveLength(2)
    tap('Ventoline')
    tap('2 bouffées')
    tap('Confirmer')
    expect(screen.getByText('moins d\'une minute', { exact: false })).toBeInTheDocument()
    expect(screen.queryByText(/peux|dois|appeler|normal|fièvre|urgence/i)).toBeNull()
  })
})

describe('Santé : Température', () => {
  it('38,4 maintenant : récapitulatif à confirmer, virgule acceptée', () => {
    ouvrirSante()
    tap('Température')
    fireEvent.change(screen.getByLabelText('Température en degrés'), { target: { value: '38,4' } })
    expect(stocke()).toEqual([])
    expect(screen.getByLabelText('Récapitulatif')).toHaveTextContent('Température 38,4 °C à 17h00')
    tap('Confirmer')
    expect(stocke()[0]).toMatchObject({ type: 'temperature', degres: 38.4, timestamp: at(21, 17, 0), enfantId: 'e2' })
    expect(screen.getByRole('status')).toHaveTextContent('Température 38,4 °C à 17h00')
  })

  it('l’heure de la prise se choisit', () => {
    ouvrirSante()
    tap('Température')
    tap('1 h')
    fireEvent.change(screen.getByLabelText('Température en degrés'), { target: { value: '37.9' } })
    tap('Confirmer')
    expect(stocke()[0]).toMatchObject({ degres: 37.9, timestamp: at(21, 16, 0) })
  })

  it('une faute de frappe est refusée, sans la juger', () => {
    ouvrirSante()
    tap('Température')
    fireEvent.change(screen.getByLabelText('Température en degrés'), { target: { value: '84' } })
    expect(screen.getByRole('button', { name: 'Confirmer' })).toBeDisabled()
    expect(screen.getByRole('alert')).toHaveTextContent('Entre 34 et 43')
  })

  it('la dernière température s’affiche, avec l’heure', () => {
    semer([{ id: 't1', type: 'temperature', timestamp: at(21, 15, 30), enfantId: 'e2', degres: 38.4 }])
    ouvrirSante()
    const carte = within(screen.getByLabelText('Température', { selector: 'li' }))
    expect(carte.getByText('38,4 °C')).toBeInTheDocument()
    expect(carte.getByText(/15h30, il y a 1 h 30/)).toBeInTheDocument()
  })
})

describe('Santé : Journée', () => {
  it('les dernières 24 h dans l’ordre, minuit franchi', () => {
    semer([
      vent('b', 0, 10, 3),
      { id: 'a', type: 'ventoline', timestamp: at(20, 23, 50), enfantId: 'e2', bouffees: 3 },
      { id: 't', type: 'temperature', timestamp: at(21, 9, 0), enfantId: 'e2', degres: 38.1 },
      { id: 'vieux', type: 'ventoline', timestamp: at(19, 9, 0), enfantId: 'e2', bouffees: 3 },
    ])
    ouvrirSante()
    tap('Journée')
    expect(screen.getAllByRole('listitem').map((li) => li.textContent)).toEqual([
      'hier 23h50Ventoline 3 bouffées',
      '0h10Ventoline 3 bouffées',
      '9h00Température 38,1 °C',
    ])
  })

  it('corriger une prise : heure et nombre de bouffées', () => {
    semer([vent('a', 16, 40, 3)])
    ouvrirSante()
    tap('Journée')
    tap(/16h40/)
    tap('4 bouffées')
    fireEvent.change(screen.getByLabelText('À'), { target: { value: '16:35' } })
    tap('Enregistrer')
    expect(stocke()[0]).toMatchObject({ bouffees: 4, timestamp: at(21, 16, 35) })
  })

  it('supprimer demande un second tap', () => {
    semer([vent('a', 16, 40, 3)])
    ouvrirSante()
    tap('Journée')
    tap(/16h40/)
    tap('Supprimer')
    expect(stocke()).toHaveLength(1)
    tap('Toucher encore pour supprimer')
    expect(stocke()).toEqual([])
  })

  it('corriger une température mal tapée', () => {
    semer([{ id: 't', type: 'temperature', timestamp: at(21, 9, 0), enfantId: 'e2', degres: 38.1 }])
    ouvrirSante()
    tap('Journée')
    tap(/9h00/)
    fireEvent.change(screen.getByLabelText('Température en degrés'), { target: { value: '84' } })
    expect(screen.getByRole('button', { name: 'Enregistrer' })).toBeDisabled()
    fireEvent.change(screen.getByLabelText('Température en degrés'), { target: { value: '38,6' } })
    tap('Enregistrer')
    expect(stocke()[0]).toMatchObject({ degres: 38.6 })
  })
})

describe('Santé : par enfant et par suivi', () => {
  it('les saisies de santé d’un enfant n’apparaissent pas chez l’autre', () => {
    semer([vent('a', 16, 40, 3)])
    semerEnfants([ENFANT_TEST, fille, { id: 'e3', prenom: 'Zoé', items: ['ventoline'], creeLe: 20 }])
    render(<App />)
    tap('Ouvrir Zoé')
    expect(screen.getAllByText('Rien de noté')).toHaveLength(1)
  })

  it('seuls les suivis activés ont un bouton et une carte', () => {
    ouvrirSante([ENFANT_TEST, { ...fille, items: ['temperature'] }])
    expect(screen.queryByRole('button', { name: 'Ventoline' })).toBeNull()
    expect(screen.queryByLabelText('Ventoline', { selector: 'li' })).toBeNull()
    expect(screen.getByRole('button', { name: 'Température' })).toBeInTheDocument()
  })

  it('un enfant avec Passation et Santé s’ouvre sur Passation, Santé est à un tap', () => {
    semerEnfants([{ ...ENFANT_TEST, items: ['biberon', 'ventoline'] }])
    render(<App />)
    tap('Ouvrir Bébé')
    expect(screen.getByRole('button', { name: 'Biberon' })).toBeInTheDocument()
    tap('Santé')
    expect(screen.getByRole('button', { name: 'Ventoline' })).toBeInTheDocument()
    tap('Accueil')
    tap('Reprendre : Bébé, Santé')
    expect(screen.getByRole('button', { name: 'Ventoline' })).toBeInTheDocument()
  })

  it('à l’onboarding, Santé est proposée à part de Passation', () => {
    render(<App />)
    expect(within(screen.getByRole('group', { name: 'Santé' })).getByRole('checkbox', { name: 'Ventoline' })).toBeInTheDocument()
    expect(within(screen.getByRole('group', { name: 'Passation' })).getByRole('checkbox', { name: 'Biberon' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('checkbox', { name: 'Température' }))
    tap('Valider')
    expect(screen.getByRole('button', { name: 'Température' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Ventoline' })).toBeNull()
  })

  it('le prénom et les chiffres ne vont jamais ailleurs que dans la collection Santé', () => {
    ouvrirSante()
    tap('Ventoline')
    tap('3 bouffées')
    tap('Confirmer')
    expect(localStorage.getItem('ps-evenements')).toBeNull()
    expect(localStorage.getItem(CLE_SANTE)).not.toMatch(/Noa/)
  })
})

describe('résumé à copier (Santé)', () => {
  it('montre les dernières 24 h en texte, et le copie', async () => {
    const copie = vi.fn().mockResolvedValue()
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: copie }, configurable: true })
    semerEnfants([ENFANT_TEST, { id: 'e2', prenom: 'Noa', items: ['ventoline'], creeLe: 10 }])
    localStorage.setItem(CLE_SANTE, JSON.stringify([{ id: 'v1', type: 'ventoline', timestamp: at(21, 9, 0), enfantId: 'e2', bouffees: 2 }]))
    render(<App />)
    tap('Ouvrir Noa')
    tap('Journée')
    expect(screen.getByLabelText('Texte du résumé')).toHaveTextContent('Ventoline : 9h00 (2). Total : 2 bouffées.')
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Copier en texte' })))
    expect(copie).toHaveBeenCalledWith('Noa, dernières 24 h, à 17h00\nVentoline : 9h00 (2). Total : 2 bouffées.')
    expect(screen.getByRole('button', { name: 'Copié' })).toBeInTheDocument()
  })
})

describe('bascule Passation | Santé', () => {
  const deux = { id: 'e2', prenom: 'Noa', items: ['biberon', 'ventoline'], creeLe: 10 }

  it('passe d’un module à l’autre sans repasser par l’accueil', () => {
    semerEnfants([ENFANT_TEST, deux])
    render(<App />)
    tap('Ouvrir Noa')
    expect(screen.getByRole('button', { name: 'Passation', pressed: true })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Biberon' })).toBeInTheDocument()
    tap('Santé')
    expect(screen.getByRole('button', { name: 'Ventoline' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Biberon' })).toBeNull()
  })

  it('un tap sur l’enfant ouvre Passation la première fois, sans écran de choix', () => {
    semerEnfants([ENFANT_TEST, deux])
    render(<App />)
    tap('Ouvrir Noa')
    expect(screen.getByRole('button', { name: 'Passation', pressed: true })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Biberon' })).toBeInTheDocument()
  })

  it('rouvre le dernier module de cet enfant, même après un autre enfant', () => {
    semerEnfants([ENFANT_TEST, deux])
    render(<App />)
    tap('Ouvrir Noa')
    tap('Santé')
    tap('Accueil')
    tap('Ouvrir Bébé')
    tap('Accueil')
    tap('Ouvrir Noa')
    expect(screen.getByRole('button', { name: 'Santé', pressed: true })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Ventoline' })).toBeInTheDocument()
  })

  it('pas de bascule pour un enfant à un seul module', () => {
    semerEnfants([ENFANT_TEST])
    render(<App />)
    tap('Ouvrir Bébé')
    expect(screen.queryByRole('group', { name: 'Module' })).toBeNull()
  })
})
