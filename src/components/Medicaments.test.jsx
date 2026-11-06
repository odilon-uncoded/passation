import { render, screen, fireEvent, within, act } from '@testing-library/react'
import App from '../App'
import { CLE_DOLIPRANE, CLE_MEDICAMENTS } from '../domaine/medicaments'
import { CLE_SANTE } from '../domaine/sante'
import { at } from '../test/dates'
import { ENFANT_TEST, semerEnfants } from '../test/app'

// Des noms et des chiffres de test, sans rapport avec une vraie ordonnance.
const fille = { id: 'e2', prenom: 'Noa', items: ['ventoline', 'medicament', 'temperature'], creeLe: 10 }
const SIROP = { id: 'm1', enfantId: 'e2', nom: 'Sirop A', unite: 'mg', creeLe: 1 }
const GOUTTES = { id: 'm2', enfantId: 'e2', nom: 'Gouttes B', unite: 'gouttes', dose: 3, creeLe: 2 }
const tap = (nom) => fireEvent.click(screen.getByRole('button', { name: nom }))
const lire = (cle) => JSON.parse(localStorage.getItem(cle) ?? '[]')
const carte = (nom = 'Sirop A') => within(screen.getByRole('listitem', { name: nom }))

function ouvrir({ medicaments, sante, enfant = fille, doliprane } = {}) {
  semerEnfants([ENFANT_TEST, enfant])
  if (medicaments) localStorage.setItem(CLE_MEDICAMENTS, JSON.stringify(medicaments))
  if (doliprane) localStorage.setItem(CLE_DOLIPRANE, JSON.stringify(doliprane))
  if (sante) localStorage.setItem(CLE_SANTE, JSON.stringify(sante))
  render(<App />)
  tap('Ouvrir Noa')
}
const prise = (h, m, dose = 100, med = SIROP, jour = 21) => ({
  id: `p${jour}${h}${m}`, type: 'medicament', medicamentId: med.id, nom: med.nom,
  timestamp: at(jour, h, m), enfantId: 'e2', dose, unite: med.unite,
})

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(at(21, 17, 0))
})
afterEach(() => vi.useRealTimers())

describe('fiche médicament', () => {
  it('rien de prérempli ; nom et unité obligatoires', () => {
    ouvrir()
    tap('Ajouter un médicament')
    expect(screen.getByLabelText('Nom du médicament')).toHaveValue('')
    expect(screen.getByLabelText('Dose habituelle')).toHaveValue('')
    expect(screen.getByLabelText('Intervalle en heures')).toHaveValue('')
    expect(screen.getByLabelText('Prises sur 24 heures')).toHaveValue('')
    expect(screen.getByRole('button', { name: 'Enregistrer' })).toBeDisabled()
    fireEvent.click(screen.getByRole('radio', { name: 'ml' }))
    expect(screen.getByRole('button', { name: 'Enregistrer' })).toBeDisabled()
    fireEvent.change(screen.getByLabelText('Nom du médicament'), { target: { value: 'Sirop A' } })
    expect(screen.getByRole('button', { name: 'Enregistrer' })).toBeEnabled()
    fireEvent.change(screen.getByLabelText('Dose habituelle'), { target: { value: '7,5' } })
    fireEvent.change(screen.getByLabelText('Intervalle en heures'), { target: { value: '6' } })
    fireEvent.change(screen.getByLabelText('Prises sur 24 heures'), { target: { value: '4' } })
    tap('Enregistrer')
    expect(lire(CLE_MEDICAMENTS)).toEqual([
      expect.objectContaining({ enfantId: 'e2', nom: 'Sirop A', unite: 'ml', dose: 7.5, intervalleH: 6, maxPrises: 4 }),
    ])
    expect(carte().getByText('Rien de noté')).toBeInTheDocument()
  })

  it('une dose illisible garde Enregistrer grisé', () => {
    ouvrir()
    tap('Ajouter un médicament')
    fireEvent.change(screen.getByLabelText('Nom du médicament'), { target: { value: 'Sirop A' } })
    fireEvent.click(screen.getByRole('radio', { name: 'mg' }))
    fireEvent.change(screen.getByLabelText('Dose habituelle'), { target: { value: '7,5' } })
    expect(screen.getByRole('button', { name: 'Enregistrer' })).toBeDisabled()
  })

  it('modifier, puis supprimer au second tap : les prises restent avec leur nom', () => {
    ouvrir({ medicaments: [SIROP], sante: [prise(14, 0)] })
    tap('Modifier Sirop A')
    fireEvent.change(screen.getByLabelText('Nom du médicament'), { target: { value: 'Sirop C' } })
    tap('Enregistrer')
    expect(lire(CLE_MEDICAMENTS)[0].nom).toBe('Sirop C')
    tap('Modifier Sirop C')
    tap('Supprimer ce médicament')
    expect(lire(CLE_MEDICAMENTS)).toHaveLength(1)
    tap('Toucher encore pour supprimer')
    expect(lire(CLE_MEDICAMENTS)).toEqual([])
    tap('Journée')
    expect(screen.getByRole('button', { name: /Sirop A 100 mg/ })).toBeInTheDocument()
  })
})

describe('saisie', () => {
  it('sans médicament, la saisie renvoie vers la fiche', () => {
    ouvrir()
    tap('Médicament')
    expect(screen.getByText(/Ajoute d'abord un médicament/)).toBeInTheDocument()
  })

  it('un seul médicament : pas de choix, Maintenant + dose + Confirmer, annulable', () => {
    ouvrir({ medicaments: [{ ...SIROP, dose: 100 }] })
    tap('Médicament')
    tap('Dose habituelle 100 mg')
    expect(lire(CLE_SANTE)).toEqual([])
    expect(screen.getByLabelText('Récapitulatif')).toHaveTextContent('Sirop A 100 mg à 17h00')
    tap('Confirmer')
    expect(lire(CLE_SANTE)).toEqual([
      expect.objectContaining({ type: 'medicament', medicamentId: 'm1', nom: 'Sirop A', dose: 100, unite: 'mg', enfantId: 'e2', timestamp: at(21, 17, 0) }),
    ])
    expect(screen.getByRole('status')).toHaveTextContent('Sirop A 100 mg à 17h00')
    tap('Annuler')
    expect(lire(CLE_SANTE)).toEqual([])
  })

  it('plusieurs médicaments : on choisit, puis la dose', () => {
    ouvrir({ medicaments: [SIROP, GOUTTES] })
    tap('Médicament')
    expect(within(screen.getByRole('group', { name: 'Quel médicament' })).getAllByRole('button').map((b) => b.textContent)).toEqual([
      'Sirop A',
      'Gouttes B',
    ])
    tap('Gouttes B')
    tap('Dose habituelle 3 gouttes')
    tap('Confirmer')
    expect(lire(CLE_SANTE)[0]).toMatchObject({ medicamentId: 'm2', nom: 'Gouttes B', dose: 3, unite: 'gouttes' })
  })

  it('une autre dose, avec la virgule en ml', () => {
    ouvrir({ medicaments: [{ ...SIROP, unite: 'ml' }] })
    tap('Médicament')
    fireEvent.change(screen.getByLabelText('Autre dose en ml'), { target: { value: '7,5' } })
    tap('OK')
    tap('Confirmer')
    expect(lire(CLE_SANTE)[0]).toMatchObject({ dose: 7.5, unite: 'ml' })
  })

  it('une dose illisible ne s’enregistre pas', () => {
    ouvrir({ medicaments: [SIROP] })
    tap('Médicament')
    fireEvent.change(screen.getByLabelText('Autre dose en mg'), { target: { value: '7,5' } })
    expect(screen.getByRole('button', { name: 'OK' })).toBeDisabled()
  })

  it('une autre heure passe par un récapitulatif à confirmer', () => {
    ouvrir({ medicaments: [{ ...SIROP, dose: 100 }] })
    tap('Médicament')
    tap('30 min')
    tap('Dose habituelle 100 mg')
    expect(lire(CLE_SANTE)).toEqual([])
    expect(within(screen.getByLabelText('Récapitulatif')).getByText('Sirop A 100 mg à 16h30')).toBeInTheDocument()
    tap('Confirmer')
    expect(lire(CLE_SANTE)[0]).toMatchObject({ dose: 100, timestamp: at(21, 16, 30) })
  })
})

describe('carte d’un médicament', () => {
  it('dernière prise, total 24 h, sans réglage : aucun intervalle ni maximum', () => {
    ouvrir({ medicaments: [SIROP], sante: [prise(14, 0), prise(8, 0)] })
    expect(carte().getByText(/il y a 3 h/)).toBeInTheDocument()
    expect(carte().getByText('24 h : 200 mg, 2 prises')).toBeInTheDocument()
    expect(carte().queryByText(/Intervalle saisi|Maximum/)).toBeNull()
  })

  it('l’intervalle et le maximum sont présentés comme saisis', () => {
    ouvrir({ medicaments: [{ ...SIROP, intervalleH: 6, maxPrises: 2 }], sante: [prise(14, 0), prise(8, 0)] })
    expect(carte().getByText('Intervalle saisi (6 h) : fin à 20h00, dans 3 h')).toBeInTheDocument()
    expect(carte().getByText(/Maximum saisi atteint : 2 sur 2 prises \(24 h\)\. Sort des 24 h à 8h00/i)).toBeInTheDocument()
  })

  it('chaque médicament a sa carte, ses prises à lui', () => {
    ouvrir({ medicaments: [SIROP, GOUTTES], sante: [prise(14, 0), prise(15, 0, 3, GOUTTES)] })
    expect(carte('Sirop A').getByText('24 h : 100 mg, 1 prise')).toBeInTheDocument()
    expect(carte('Gouttes B').getByText('24 h : 3 gouttes, 1 prise')).toBeInTheDocument()
  })

  it('jamais de conseil', () => {
    ouvrir({ medicaments: [{ ...SIROP, intervalleH: 6, maxPrises: 1 }], sante: [prise(14, 0)] })
    act(() => vi.advanceTimersByTime(60000))
    expect(screen.queryByText(/tu peux|tu dois|il faut|redonner|danger|surdos|normal|fièvre|urgence/i)).toBeNull()
  })

  it('une prise se corrige : la dose, dans son unité', () => {
    ouvrir({ medicaments: [{ ...SIROP, unite: 'ml' }], sante: [prise(14, 0, 7.5, { ...SIROP, unite: 'ml' })] })
    tap('Journée')
    fireEvent.click(screen.getByRole('button', { name: /Sirop A 7,5 ml/ }))
    fireEvent.change(screen.getByLabelText('Dose en ml'), { target: { value: '8' } })
    tap('Enregistrer')
    expect(lire(CLE_SANTE)[0].dose).toBe(8)
  })
})

describe('reprise du Doliprane d’avant', () => {
  it('l’ancien réglage devient une fiche, les anciennes prises la retrouvent', () => {
    const ancienne = { id: 'x', type: 'doliprane', timestamp: at(21, 14, 0), enfantId: 'e2', dose: 100, unite: 'mg' }
    ouvrir({
      enfant: { ...fille, items: ['ventoline', 'doliprane', 'temperature'] },
      doliprane: [{ id: 'e2', unite: 'mg', dose: 100, intervalleH: 6 }],
      sante: [ancienne],
    })
    expect(lire(CLE_MEDICAMENTS)).toEqual([
      { id: 'doliprane-e2', enfantId: 'e2', nom: 'Doliprane', unite: 'mg', dose: 100, intervalleH: 6, creeLe: 0 },
    ])
    expect(carte('Doliprane').getByText('24 h : 100 mg, 1 prise')).toBeInTheDocument()
    expect(carte('Doliprane').getByText('Intervalle saisi (6 h) : fin à 20h00, dans 3 h')).toBeInTheDocument()
    // L'ancienne prise n'a pas été réécrite.
    expect(lire(CLE_SANTE)).toEqual([ancienne])
  })
})
