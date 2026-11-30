import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import App from '../App'
import { CLE_BADGES } from '../domaine/badge'
import { semerEnfants, ENFANT_TEST } from '../test/app'

// Le lecteur PDF ne tourne pas dans jsdom : on simule sa réponse.
const lecture = vi.hoisted(() => ({ code: null }))
vi.mock('../lib/lireBadgePdf', () => ({ lireBadgePdf: vi.fn(async () => lecture.code) }))

// Codes fictifs uniquement.
const CODE = 'TEST0000BADGE1'
const tap = (nom) => fireEvent.click(screen.getByRole('button', { name: nom }))
const badgesStockes = () => JSON.parse(localStorage.getItem(CLE_BADGES) ?? '[]')
const semerBadge = () => localStorage.setItem(CLE_BADGES, JSON.stringify([{ id: ENFANT_TEST.id, code: CODE, le: 1 }]))
const choisirPdf = () =>
  fireEvent.change(screen.getByTestId('fichier-badge'), {
    target: { files: [new File(['%PDF'], 'badge.pdf', { type: 'application/pdf' })] },
  })

beforeEach(() => {
  lecture.code = null
  semerEnfants()
})

describe('sans badge', () => {
  it('aucun bouton QR, ni à l’accueil ni dans le suivi', () => {
    render(<App />)
    expect(screen.queryByRole('button', { name: /^Badge de/ })).toBeNull()
    tap('Ouvrir Bébé')
    expect(screen.queryByRole('button', { name: /^Badge de/ })).toBeNull()
  })
})

describe('import du PDF, dans la fiche de l’enfant', () => {
  it('le code lu est enregistré pour cet enfant, et le bouton apparaît', async () => {
    lecture.code = CODE
    render(<App />)
    tap('Modifier Bébé')
    expect(screen.getByRole('button', { name: /Importer le PDF/ })).toBeInTheDocument()
    choisirPdf()
    await waitFor(() => expect(screen.getByRole('img', { name: 'Aperçu du badge' })).toBeInTheDocument())
    expect(badgesStockes()).toEqual([expect.objectContaining({ id: ENFANT_TEST.id, code: CODE })])
    tap('Retour')
    expect(screen.getByRole('button', { name: 'Badge de Bébé' })).toBeInTheDocument()
  })

  it('un PDF sans QR le dit, et n’enregistre rien', async () => {
    render(<App />)
    tap('Modifier Bébé')
    choisirPdf()
    expect(await screen.findByRole('alert')).toHaveTextContent('Aucun QR code trouvé')
    expect(badgesStockes()).toEqual([])
  })

  it('pas de badge à l’ajout d’un enfant : il se rattache à un enfant existant', () => {
    render(<App />)
    tap('Ajouter un enfant')
    expect(screen.queryByRole('button', { name: /Importer le PDF/ })).toBeNull()
  })

  it('retirer demande un second tap', () => {
    semerBadge()
    render(<App />)
    tap('Modifier Bébé')
    tap('Retirer le badge')
    expect(badgesStockes()).toHaveLength(1)
    tap('Toucher encore pour retirer')
    expect(badgesStockes()).toEqual([])
    expect(screen.getByRole('button', { name: /Importer le PDF/ })).toBeInTheDocument()
  })
})

describe('badger', () => {
  it('depuis l’accueil : le QR en plein écran, Fermer revient à l’accueil', () => {
    semerBadge()
    render(<App />)
    tap('Badge de Bébé')
    expect(screen.getByRole('dialog', { name: 'Badge de Bébé' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'QR code du badge' })).toBeInTheDocument()
    tap('Fermer')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByRole('heading', { name: 'Qui suit-on ?' })).toBeInTheDocument()
  })

  it('depuis le suivi : Fermer revient au même écran', () => {
    semerBadge()
    render(<App />)
    tap('Ouvrir Bébé')
    tap('Badge de Bébé')
    expect(screen.getByRole('dialog', { name: 'Badge de Bébé' })).toBeInTheDocument()
    tap('Fermer')
    expect(screen.getByRole('button', { name: 'Biberon' })).toBeInTheDocument()
  })

  it('le badge d’un enfant ne s’affiche pas pour un autre', () => {
    semerEnfants([ENFANT_TEST, { id: 'enfant-2', prenom: '', items: ['sommeil'], creeLe: 1 }])
    semerBadge()
    render(<App />)
    expect(screen.getByRole('button', { name: 'Badge de Bébé' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Badge de Enfant 2' })).toBeNull()
  })
})
