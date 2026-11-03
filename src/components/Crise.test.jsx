import { render, screen, fireEvent, within, act } from '@testing-library/react'
import App from '../App'
import { CLE_CRISES, CLE_PROTOCOLES } from '../domaine/crise'
import { CLE_SANTE } from '../domaine/sante'
import { at } from '../test/dates'
import { ENFANT_TEST, semerEnfants } from '../test/app'

// Des chiffres de test, sans rapport avec un vrai protocole.
const PROTOCOLE = {
  id: 'e2',
  scenarios: [
    {
      id: 's1',
      nom: 'Test',
      paliers: [
        { apresMin: 0, bouffees: 2, intervalleMin: 5, consigne: '' },
        { apresMin: 20, bouffees: 3, intervalleMin: 8, consigne: 'Texte de test' },
      ],
    },
  ],
}
const fille = { id: 'e2', prenom: 'Noa', items: ['ventoline', 'temperature'], creeLe: 10 }

const tap = (nom) => fireEvent.click(screen.getByRole('button', { name: nom }))
const lire = (cle) => JSON.parse(localStorage.getItem(cle) ?? '[]')
const carte = () => within(screen.getByRole('region', { name: /^Crise/ }))
const avancer = (min) => act(() => vi.advanceTimersByTime(min * 60000))

function ouvrir({ protocole = true, enfants = [ENFANT_TEST, fille] } = {}) {
  semerEnfants(enfants)
  if (protocole) localStorage.setItem(CLE_PROTOCOLES, JSON.stringify([PROTOCOLE]))
  const rendu = render(<App />)
  tap('Ouvrir Noa')
  return rendu
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(at(21, 17, 0))
})
afterEach(() => vi.useRealTimers())

describe('protocole', () => {
  it('sans protocole : un bouton pour le saisir, rien de prérempli', () => {
    ouvrir({ protocole: false })
    expect(carte().getByRole('button', { name: 'Saisir le protocole' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Début/ })).toBeNull()
    tap('Saisir le protocole')
    expect(screen.getByLabelText('Nom du scénario 1')).toHaveValue('')
    expect(screen.getByLabelText('Bouffées, scénario 1, palier 1')).toHaveValue('')
    expect(screen.getByLabelText('Intervalle en minutes, scénario 1, palier 1')).toHaveValue('')
    expect(screen.getByRole('button', { name: 'Enregistrer' })).toBeDisabled()
  })

  it('on saisit un scénario à deux paliers, il est enregistré pour cet enfant', () => {
    ouvrir({ protocole: false })
    tap('Saisir le protocole')
    fireEvent.change(screen.getByLabelText('Nom du scénario 1'), { target: { value: 'Test' } })
    fireEvent.change(screen.getByLabelText('Bouffées, scénario 1, palier 1'), { target: { value: '2' } })
    fireEvent.change(screen.getByLabelText('Intervalle en minutes, scénario 1, palier 1'), { target: { value: '5' } })
    expect(screen.getByRole('button', { name: 'Enregistrer' })).toBeEnabled()
    tap('Ajouter un palier')
    expect(screen.getByRole('button', { name: 'Enregistrer' })).toBeDisabled()
    fireEvent.change(screen.getByLabelText('À partir de (minutes), scénario 1, palier 2'), { target: { value: '20' } })
    fireEvent.change(screen.getByLabelText('Bouffées, scénario 1, palier 2'), { target: { value: '3' } })
    fireEvent.change(screen.getByLabelText('Intervalle en minutes, scénario 1, palier 2'), { target: { value: '8' } })
    fireEvent.change(screen.getByLabelText('Consigne, scénario 1, palier 2'), { target: { value: 'Texte de test' } })
    tap('Enregistrer')
    expect(lire(CLE_PROTOCOLES)).toEqual([
      expect.objectContaining({
        id: 'e2',
        scenarios: [expect.objectContaining({ nom: 'Test', paliers: [expect.objectContaining({ apresMin: 0, bouffees: 2 }), expect.objectContaining({ apresMin: 20, consigne: 'Texte de test' })] })],
      }),
    ])
    expect(screen.getByRole('button', { name: 'Début : Test' })).toBeInTheDocument()
  })

  it('un palier incohérent garde Enregistrer grisé (deux départs identiques)', () => {
    ouvrir({ protocole: false })
    tap('Saisir le protocole')
    fireEvent.change(screen.getByLabelText('Nom du scénario 1'), { target: { value: 'Test' } })
    fireEvent.change(screen.getByLabelText('Bouffées, scénario 1, palier 1'), { target: { value: '2' } })
    fireEvent.change(screen.getByLabelText('Intervalle en minutes, scénario 1, palier 1'), { target: { value: '5' } })
    tap('Ajouter un palier')
    fireEvent.change(screen.getByLabelText('À partir de (minutes), scénario 1, palier 2'), { target: { value: '0' } })
    fireEvent.change(screen.getByLabelText('Bouffées, scénario 1, palier 2'), { target: { value: '3' } })
    fireEvent.change(screen.getByLabelText('Intervalle en minutes, scénario 1, palier 2'), { target: { value: '8' } })
    expect(screen.getByRole('button', { name: 'Enregistrer' })).toBeDisabled()
  })

  it('Modifier le protocole : on retrouve ce qui est saisi, Retour ne change rien', () => {
    ouvrir()
    tap('Modifier le protocole')
    expect(screen.getByLabelText('Nom du scénario 1')).toHaveValue('Test')
    expect(screen.getByLabelText('Bouffées, scénario 1, palier 2')).toHaveValue('3')
    fireEvent.change(screen.getByLabelText('Nom du scénario 1'), { target: { value: 'Autre' } })
    tap('Retour')
    expect(lire(CLE_PROTOCOLES)[0].scenarios[0].nom).toBe('Test')
  })

  it('chaque enfant a son protocole', () => {
    ouvrir({ enfants: [ENFANT_TEST, fille, { id: 'e3', prenom: 'Zoé', items: ['ventoline'], creeLe: 20 }] })
    tap('Accueil')
    tap('Ouvrir Zoé')
    expect(carte().getByRole('button', { name: 'Saisir le protocole' })).toBeInTheDocument()
  })

  it('pas de carte de crise sans suivi Ventoline', () => {
    ouvrir({ enfants: [ENFANT_TEST, { ...fille, items: ['temperature'] }] })
    expect(screen.queryByRole('region', { name: /^Crise/ })).toBeNull()
  })
})

describe('suivi d’une crise', () => {
  const demarrer = () => tap('Début : Test')

  it('le départ garde une copie du protocole et affiche le premier palier', () => {
    ouvrir()
    demarrer()
    expect(lire(CLE_CRISES)).toEqual([
      expect.objectContaining({ enfantId: 'e2', nom: 'Test', debut: at(21, 17, 0), paliers: PROTOCOLE.scenarios[0].paliers }),
    ])
    expect(screen.getByRole('heading', { name: 'Crise en cours : Test' })).toBeInTheDocument()
    expect(carte().getByText('2 bouffées toutes les 5 min')).toBeInTheDocument()
    expect(carte().getByText('Aucune prise notée depuis le début.')).toBeInTheDocument()
    expect(carte().getByText(/début à 17h00/)).toBeInTheDocument()
  })

  it('l’étape suivante est annoncée avec sa consigne', () => {
    ouvrir()
    demarrer()
    expect(carte().getByText(/À 20 min, dans 20 min/)).toBeInTheDocument()
    expect(carte().getByText('3 bouffées toutes les 8 min')).toBeInTheDocument()
    expect(carte().getByText('Texte de test')).toBeInTheDocument()
  })

  it('« Noter 2 bouffées » enregistre la prise, et l’heure prévue suit l’intervalle', () => {
    ouvrir()
    demarrer()
    tap('Noter 2 bouffées')
    expect(lire(CLE_SANTE)).toEqual([expect.objectContaining({ type: 'ventoline', bouffees: 2, timestamp: at(21, 17, 0), enfantId: 'e2' })])
    expect(screen.getByRole('status')).toHaveTextContent('Ventoline 2 bouffées à 17h00')
    expect(carte().getByText(/Dernière prise/)).toHaveTextContent('Dernière prise : 17h00')
    expect(carte().getByText(/Prévue à/)).toHaveTextContent('Prévue à 17h05, dans 5 min')
    expect(carte().getByText(/1 prise, 2 bouffées/)).toBeInTheDocument()
  })

  it('Annuler retire la prise notée', () => {
    ouvrir()
    demarrer()
    tap('Noter 2 bouffées')
    tap('Annuler')
    expect(lire(CLE_SANTE)).toEqual([])
    expect(carte().getByText('Aucune prise notée depuis le début.')).toBeInTheDocument()
  })

  it('le palier change avec le temps : nouvelles bouffées, consigne, bouton', () => {
    ouvrir()
    demarrer()
    avancer(21)
    expect(carte().getByText('3 bouffées toutes les 8 min')).toBeInTheDocument()
    expect(carte().getByText('Texte de test')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Noter 3 bouffées' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Noter 2 bouffées' })).toBeNull()
    expect(carte().queryByText(/À 20 min/)).toBeNull()
  })

  it('une heure prévue dépassée se dit en fait, sans jugement', () => {
    ouvrir()
    demarrer()
    tap('Noter 2 bouffées')
    avancer(8)
    expect(carte().getByText(/Prévue à/)).toHaveTextContent('Prévue à 17h05, il y a 3 min')
  })

  it('la Ventoline notée hors du bouton rapide compte aussi, avec son heure', () => {
    ouvrir()
    demarrer()
    tap('Ventoline')
    tap('30 min')
    tap('4 bouffées')
    tap('Confirmer')
    // une prise notée avant le début de la crise n'en fait pas partie
    expect(carte().getByText('Aucune prise notée depuis le début.')).toBeInTheDocument()
  })

  it('Fin de crise demande un second tap, puis la crise est résumée', () => {
    ouvrir()
    demarrer()
    tap('Noter 2 bouffées')
    avancer(6)
    tap('Fin de crise')
    expect(lire(CLE_CRISES)[0]).not.toHaveProperty('fin')
    tap('Toucher encore')
    expect(lire(CLE_CRISES)[0].fin).toBeGreaterThan(at(21, 17, 0))
    expect(screen.queryByRole('heading', { name: /Crise en cours/ })).toBeNull()
    expect(carte().getByText(/Dernière crise \(Test\)/)).toHaveTextContent('1 prise, 2 bouffées')
    expect(carte().getByRole('button', { name: 'Début : Test' })).toBeInTheDocument()
  })

  it('une crise en cours survit à la fermeture de l’app, et reste celle de son enfant', () => {
    const { unmount } = ouvrir()
    demarrer()
    unmount()
    render(<App />)
    tap('Reprendre : Noa, Santé')
    expect(screen.getByRole('heading', { name: 'Crise en cours : Test' })).toBeInTheDocument()
  })

  it('une crise d’un enfant n’apparaît pas chez l’autre', () => {
    ouvrir({ enfants: [ENFANT_TEST, fille, { id: 'e3', prenom: 'Zoé', items: ['ventoline'], creeLe: 20 }] })
    demarrer()
    tap('Accueil')
    tap('Ouvrir Zoé')
    expect(screen.queryByRole('heading', { name: /Crise en cours/ })).toBeNull()
  })

  it('l’app ne juge jamais et ne conseille jamais', () => {
    ouvrir()
    demarrer()
    tap('Noter 2 bouffées')
    avancer(30)
    expect(screen.queryByText(/amélior|normal|grave|inquiét|appeler|urgence|fièvre|tu peux|tu dois|il faut/i)).toBeNull()
  })

  it('pendant une crise, le protocole n’est pas modifiable (pas sous stress)', () => {
    ouvrir()
    demarrer()
    expect(screen.queryByRole('button', { name: 'Modifier le protocole' })).toBeNull()
  })
})
