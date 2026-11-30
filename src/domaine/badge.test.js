import jsQR from 'jsqr'
import { badgeDe, badgeValide, chercherCode, codeBadgeValide, creerBadge, matriceQr, zonesDeRecherche } from './badge'

// Codes fictifs uniquement : un vrai code identifie un enfant.
const CODE = 'TEST0000BADGE1'

// Dessine la matrice en pixels RGBA, avec la marge blanche qu'exige un QR.
function pixels(matrice, taille = 6, marge = 4) {
  const n = matrice.length
  const cote = (n + 2 * marge) * taille
  const data = new Uint8ClampedArray(cote * cote * 4).fill(255)
  matrice.forEach((ligne, r) =>
    ligne.forEach((noir, c) => {
      if (!noir) return
      for (let y = 0; y < taille; y++)
        for (let x = 0; x < taille; x++) {
          const i = (((r + marge) * taille + y) * cote + (c + marge) * taille + x) * 4
          data[i] = data[i + 1] = data[i + 2] = 0
        }
    }),
  )
  return { data, cote }
}

describe('code du badge', () => {
  it('garde un texte simple, sans les espaces autour', () => {
    expect(codeBadgeValide(`  ${CODE} `)).toBe(CODE)
  })

  it('écarte le vide, le trop long, les caractères de contrôle et ce qui n’est pas du texte', () => {
    expect(codeBadgeValide('')).toBeNull()
    expect(codeBadgeValide('   ')).toBeNull()
    expect(codeBadgeValide('x'.repeat(201))).toBeNull()
    expect(codeBadgeValide('AB\u0000CD')).toBeNull()
    expect(codeBadgeValide(null)).toBeNull()
    expect(codeBadgeValide(42)).toBeNull()
  })

  it('un badge par enfant, illisible = absent', () => {
    expect(creerBadge('enfant-2', CODE, 5)).toEqual({ id: 'enfant-2', code: CODE, le: 5 })
    expect(creerBadge('enfant-2', '')).toBeNull()
    expect(badgeValide({ id: 'enfant-2', code: 12 })).toBeNull()
    const badges = [{ id: 'enfant-1', code: CODE, le: 1 }, { id: 'enfant-2', code: 'AUTRE', le: 2 }]
    expect(badgeDe(badges, 'enfant-2').code).toBe('AUTRE')
    expect(badgeDe(badges, 'enfant-3')).toBeNull()
  })
})

describe('recherche du QR dans la page', () => {
  it('essaie d’abord la page entière, puis des fenêtres qui se chevauchent', () => {
    const zones = zonesDeRecherche(1200, 1700)
    expect(zones[0]).toEqual({ x: 0, y: 0, l: 1200, h: 1700 })
    // Toutes les zones restent dans la page.
    expect(zones.every((z) => z.x >= 0 && z.y >= 0 && z.x + z.l <= 1200 && z.y + z.h <= 1700)).toBe(true)
    // Fenêtres 2 x 2 à mi-pas : 3 x 3 positions.
    expect(zones.filter((z) => z.l === 600 && z.h === 850)).toHaveLength(9)
  })

  it('rend le premier code valide trouvé, sinon null', () => {
    const lus = []
    const lire = (z) => {
      lus.push(z)
      return lus.length === 3 ? CODE : null
    }
    expect(chercherCode(1200, 1700, lire)).toBe(CODE)
    expect(lus).toHaveLength(3)
    expect(chercherCode(1200, 1700, () => null)).toBeNull()
  })
})

describe('QR redessiné', () => {
  it('se relit à l’identique', () => {
    const matrice = matriceQr(CODE)
    expect(matrice.length).toBeGreaterThanOrEqual(21)
    const { data, cote } = pixels(matrice)
    expect(jsQR(data, cote, cote).data).toBe(CODE)
  })

  it('garde les accents', () => {
    const { data, cote } = pixels(matriceQr('Crèche-Été 01'))
    expect(jsQR(data, cote, cote).data).toBe('Crèche-Été 01')
  })
})
