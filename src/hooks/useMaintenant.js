import { useEffect, useState } from 'react'

// Redessine le composant chaque minute, et au retour au premier plan : iOS
// suspend les minuteries d'une app en arrière-plan. Renvoie Date.now() lu au
// rendu, jamais une valeur gardée en état, pour qu'une saisie toute fraîche
// apparaisse sans attendre la minute suivante.
export function useMaintenant(intervalle = 60 * 1000) {
  const [, setTic] = useState(0)

  useEffect(() => {
    const tic = () => setTic((n) => n + 1)
    const id = setInterval(tic, intervalle)
    const auRetour = () => {
      if (document.visibilityState === 'visible') tic()
    }
    document.addEventListener('visibilitychange', auRetour)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', auRetour)
    }
  }, [intervalle])

  return Date.now()
}
