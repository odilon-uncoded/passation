import { useState } from 'react'

// Identifiant stable par appareil, repris de naïko. Il n'y a pas de synchro
// en v1 : il sert seulement à garder le schéma d'événement exportable tel
// quel le jour où deux appareils écriraient dans la même base.

const KEY = 'ps-device-id'

function generate() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `dev-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

function readOrCreate() {
  try {
    const existing = localStorage.getItem(KEY)
    if (existing) return existing
    const fresh = generate()
    localStorage.setItem(KEY, fresh)
    return fresh
  } catch {
    return generate()
  }
}

export function useDeviceId() {
  const [id] = useState(() => readOrCreate())
  return id
}
