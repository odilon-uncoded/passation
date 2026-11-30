import { defineConfig } from 'vite'
import { fileURLToPath } from 'url'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    // Installable sur l'écran d'accueil, utilisable hors ligne. Le service
    // worker ne met en cache que les fichiers de l'app : les données restent
    // dans localStorage et ne passent jamais par lui.
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'script',
      includeAssets: ['icon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Passation',
        short_name: 'Passation',
        description: 'Biberons, selles et sommeil, notés d’une main à la crèche.',
        lang: 'fr',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#F7F6F1',
        theme_color: '#FFFFFF',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png}'],
        // Le lecteur PDF ne sert qu'à importer le badge, une fois, avec du
        // réseau : il n'alourdit pas chaque mise à jour de l'app.
        globIgnores: ['**/assets/pdf-*.js', '**/assets/pdf.worker*', '**/assets/lireBadgePdf-*.js'],
      },
    }),
  ],
  test: {
    environment: 'jsdom',
    setupFiles: [fileURLToPath(new URL('./src/test/setup.js', import.meta.url))],
    globals: true,
    exclude: ['**/node_modules/**', '**/._*'],
  },
})
