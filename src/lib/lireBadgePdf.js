import jsQR from 'jsqr'
import { chercherCode } from '../domaine/badge'

// Lit le QR du PDF Paris Famille. Chargé à la demande, seulement à l'import :
// le lecteur PDF est lourd et ne doit pas ralentir l'ouverture de l'app.
// Tout reste sur le téléphone : le fichier n'est envoyé nulle part.

const LARGEUR_RENDU = 1400 // px : assez pour lire un QR imprimé petit

export async function lireBadgePdf(fichier) {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs')
  pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/legacy/build/pdf.worker.min.mjs', import.meta.url).href

  const donnees = new Uint8Array(await fichier.arrayBuffer())
  // Pas d'eval ni de polices injectées : la CSP du site les interdit, et le
  // texte de la page ne sert à rien pour lire le QR.
  const doc = await pdfjs.getDocument({ data: donnees, isEvalSupported: false, disableFontFace: true }).promise
  try {
    const pages = Math.min(doc.numPages, 3)
    for (let n = 1; n <= pages; n++) {
      const page = await doc.getPage(n)
      const base = page.getViewport({ scale: 1 })
      const viewport = page.getViewport({ scale: LARGEUR_RENDU / base.width })
      const canvas = document.createElement('canvas')
      canvas.width = Math.floor(viewport.width)
      canvas.height = Math.floor(viewport.height)
      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      ctx.fillStyle = '#fff'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      await page.render({ canvasContext: ctx, canvas, viewport }).promise
      const code = chercherCode(canvas.width, canvas.height, ({ x, y, l, h }) => {
        const { data } = ctx.getImageData(x, y, l, h)
        return jsQR(data, l, h, { inversionAttempts: 'dontInvert' })?.data ?? null
      })
      if (code) return code
    }
    return null
  } finally {
    doc.destroy()
  }
}
