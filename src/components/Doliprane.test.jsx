import { render, screen, fireEvent, within, act } from '@testing-library/react'
import App from '../App'
import { CLE_DOLIPRANE } from '../domaine/doliprane'
import { CLE_SANTE } from '../domaine/sante'
import { at } from '../test/dates'
import { ENFANT_TEST, semerEnfants } from '../test/app'

const fille = { id: 'e2', prenom: 'Noa', items: ['ventoline', 'doliprane', 'temperature'], creeLe: 10 }
const tap = (nom) => fireEvent.click(screen.getByRole('button', { name: nom }))
const lire = (cle) => JSON.parse(localStorage.getItem(cle) ?? '[]')
const carte = () => within(screen.getByRole('listitem', { name: 'Doliprane' }))

// Des chiffres de test, sans rapport avec une vraie ordonnance.
function ouvrir({ reglage, sante } = {}) {
  semerEnfants([ENFANT_TEST, fille])
  if (reglage) localStorage.setItem(CLE_DOLIPRANE, JSON.stringify([{ id: 'e2', ...reglage }]))
  if (sante) localStorage.setItem(CLE_SANTE, JSON.stringify(sante))
  render(<App />)
  tap('Ouvrir Noa')
}
const prise = (h, m, dose = 100, unite = 'mg', jour = 21) => ({
  id: `d${jour}${h}${m}`, type: 'doliprane', timestamp: at(jour, h, m), enfantId: 'e2', dose, unite,
})

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(at(21, 17, 0))
})
afterEach(() => vi.useRealTimers())

describe('réglage Doliprane', () => {
  it('rien de prérempli ; seule l’unité est obligatoire', () => {
    ouvrir()
    expect(carte().getByText('Rien de noté')).toBeInTheDocument()
    tap('Régler le Doliprane')
    expect(screen.getByLabelText('Dose habituelle')).toHaveValue('')
    expect(screen.getByLabelText('Intervalle en heures')).toHaveValue('')
    expect(screen.getByLabelText('Prises sur 24 heures')).toHaveValue('')
    expect(screen.getByRole('button', { name: 'Enregistrer' })).toBeDisabled()
    fireEvent.click(screen.getByRole('radio', { name: 'ml' }))
    expect(screen.getByRole('button', { name: 'Enregistrer' })).toBeEnabled()
    fireEvent.change(screen.getByLabelText('Dose habituelle'), { target: { value: '7,5' } })
    fireEvent.change(screen.getByLabelText('Intervalle en heures'), { target: { value: '6' } })
    fireEvent.change(screen.getByLabelText('Prises sur 24 heures'), { target: { value: '4' } })
    tap('Enregistrer')
    expect(lire(CLE_DOLIPRANE)).toEqual([{ id: 'e2', unite: 'ml', dose: 7.5, intervalleH: 6, maxPrises: 4 }])
  })

  it('une dose illisible garde Enregistrer grisé', () => {
    ouvrir()
    tap('Régler le Doliprane')
    fireEvent.click(screen.getByRole('radio', { name: 'mg' }))
    fireEvent.change(screen.getByLabelText('Dose habituelle'), { target: { value: '7,5' } })
    expect(screen.getByRole('button', { name: 'Enregistrer' })).toBeDisabled()
  })
})

describe('saisie Doliprane', () => {
  it('sans réglage, la saisie renvoie vers le réglage', () => {
    ouvrir()
    tap('Doliprane')
    expect(screen.getByText(/Choisis d'abord l'unité/)).toBeInTheDocument()
  })

  it('Maintenant + dose habituelle : enregistré tout de suite, annulable', () => {
    ouvrir({ reglage: { unite: 'mg', dose: 100 } })
    tap('Doliprane')
    tap('Dose habituelle 100 mg')
    expect(lire(CLE_SANTE)).toEqual([expect.objectContaining({ type: 'doliprane', dose: 100, unite: 'mg', enfantId: 'e2', timestamp: at(21, 17, 0) })])
    expect(screen.getByRole('status')).toHaveTextContent('Doliprane 100 mg à 17h00')
    tap('Annuler')
    expect(lire(CLE_SANTE)).toEqual([])
  })

  it('une autre dose, avec la virgule en ml', () => {
    ouvrir({ reglage: { unite: 'ml' } })
    tap('Doliprane')
    fireEvent.change(screen.getByLabelText('Autre dose en ml'), { target: { value: '7,5' } })
    tap('OK')
    expect(lire(CLE_SANTE)[0]).toMatchObject({ dose: 7.5, unite: 'ml' })
  })

  it('une dose illisible ne s’enregistre pas', () => {
    ouvrir({ reglage: { unite: 'mg' } })
    tap('Doliprane')
    fireEvent.change(screen.getByLabelText('Autre dose en mg'), { target: { value: '7,5' } })
    expect(screen.getByRole('button', { name: 'OK' })).toBeDisabled()
  })

  it('une autre heure passe par un récapitulatif à confirmer', () => {
    ouvrir({ reglage: { unite: 'mg', dose: 100 } })
    tap('Doliprane')
    tap('30 min')
    tap('Dose habituelle 100 mg')
    expect(lire(CLE_SANTE)).toEqual([])
    expect(within(screen.getByLabelText('Récapitulatif')).getByText('Doliprane 100 mg à 16h30')).toBeInTheDocument()
    tap('Confirmer')
    expect(lire(CLE_SANTE)[0]).toMatchObject({ dose: 100, timestamp: at(21, 16, 30) })
  })
})

describe('carte Doliprane', () => {
  it('dernière prise, total 24 h, sans réglage : aucun intervalle ni maximum', () => {
    ouvrir({ reglage: { unite: 'mg' }, sante: [prise(14, 0), prise(8, 0)] })
    expect(carte().getByText(/il y a 3 h/)).toBeInTheDocument()
    expect(carte().getByText('24 h : 200 mg, 2 prises')).toBeInTheDocument()
    expect(carte().queryByText(/Intervalle saisi|Maximum/)).toBeNull()
  })

  it('l’intervalle et le maximum sont présentés comme saisis', () => {
    ouvrir({ reglage: { unite: 'mg', intervalleH: 6, maxPrises: 2 }, sante: [prise(14, 0), prise(8, 0)] })
    expect(carte().getByText('Intervalle saisi (6 h) : fin à 20h00, dans 3 h')).toBeInTheDocument()
    expect(carte().getByText(/Maximum saisi atteint : 2 sur 2 prises \(24 h\)\. Sort des 24 h à 8h00/i)).toBeInTheDocument()
  })

  it('l’intervalle écoulé se dit en fait', () => {
    ouvrir({ reglage: { unite: 'mg', intervalleH: 2 }, sante: [prise(14, 0)] })
    expect(carte().getByText('Intervalle saisi (2 h) : écoulé depuis 16h00')).toBeInTheDocument()
  })

  it('jamais de conseil', () => {
    ouvrir({ reglage: { unite: 'mg', intervalleH: 6, maxPrises: 1 }, sante: [prise(14, 0)] })
    act(() => vi.advanceTimersByTime(60000))
    expect(screen.queryByText(/tu peux|tu dois|il faut|redonner|danger|surdos|normal|fièvre|urgence/i)).toBeNull()
  })

  it('une prise se corrige : la dose, dans son unité', () => {
    ouvrir({ reglage: { unite: 'ml' }, sante: [prise(14, 0, 7.5, 'ml')] })
    tap('Journée')
    fireEvent.click(screen.getByRole('button', { name: /Doliprane 7,5 ml/ }))
    fireEvent.change(screen.getByLabelText('Dose en ml'), { target: { value: '8' } })
    tap('Enregistrer')
    expect(lire(CLE_SANTE)[0].dose).toBe(8)
  })
})
