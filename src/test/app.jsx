import { render, screen, fireEvent } from '@testing-library/react'
import App from '../App'
import { CLE_ENFANTS } from '../domaine/enfants'

export const ENFANT_TEST = { id: 'enfant-1', prenom: '', items: ['biberon', 'sommeil', 'selle'], creeLe: 0 }

export function semerEnfants(enfants = [ENFANT_TEST]) {
  localStorage.setItem(CLE_ENFANTS, JSON.stringify(enfants))
}

// Ouvre l'app puis le module Passation du premier enfant, comme on le fait à la
// main : accueil, puis un tap sur l'enfant.
export function renderPassation() {
  if (!localStorage.getItem(CLE_ENFANTS)) semerEnfants()
  const rendu = render(<App />)
  fireEvent.click(screen.getByRole('button', { name: /^Ouvrir/ }))
  return rendu
}
