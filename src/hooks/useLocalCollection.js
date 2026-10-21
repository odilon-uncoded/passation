import { useState, useRef } from 'react'

// Collection indexée par id qui ne quitte jamais l'appareil. Reprise de naïko,
// même forme de retour : [items, { add, update, remove }].
//
// Limite héritée : deux composants qui montent ce hook sur la même clé ne se
// voient pas. La collection d'événements est donc montée une seule fois, en
// haut de l'app, et descendue en props.
//
// Les items doivent porter un `id` de type string.

function readLocal(key, defaultValue) {
  try {
    const item = localStorage.getItem(key)
    return item !== null ? JSON.parse(item) : defaultValue
  } catch {
    return defaultValue
  }
}

function writeLocal(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* ok */ }
}

// Ce qui traîne dans localStorage n'est pas forcément un tableau propre
// (stockage corrompu, saisie à la main dans la console).
export function toArray(raw) {
  if (!Array.isArray(raw)) return []
  return raw.filter((x) => x && typeof x === 'object' && x.id)
}

export function useLocalCollection(localKey, defaultValue = []) {
  const [items, setItems] = useState(() => toArray(readLocal(localKey, defaultValue)))

  // Ref sur l'état courant : les helpers d'écriture sont recréés à chaque
  // rendu, mais un appelant peut en garder un ancien dans un handler (le
  // bouton Annuler du bandeau, par exemple, vit plusieurs secondes).
  const itemsRef = useRef(items)
  itemsRef.current = items

  const commit = (next) => {
    itemsRef.current = next
    setItems(next)
    writeLocal(localKey, next)
  }

  const add = (item) => {
    if (!item || !item.id) return
    commit([item, ...itemsRef.current.filter((i) => i.id !== item.id)])
  }

  const update = (id, patch) => {
    const current = itemsRef.current.find((i) => i.id === id)
    if (!current) return
    commit(itemsRef.current.map((i) => (i.id === id ? { ...current, ...patch } : i)))
  }

  const removeItem = (id) => {
    commit(itemsRef.current.filter((i) => i.id !== id))
  }

  return [items, { add, update, remove: removeItem }]
}
