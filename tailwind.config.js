/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      // Fort contraste pour le plein soleil : encre presque noire sur blanc.
      colors: {
        fond: '#FFFFFF',
        encre: '#111111',
        doux: '#4A4A4A', // texte secondaire, 9:1 sur blanc
        surface: '#EFEFEF',
        filet: '#C8C8C8',
      },
      minHeight: { cible: '56px' },
      height: { cible: '56px' },
      width: { cible: '56px' },
    },
  },
  plugins: [],
}
