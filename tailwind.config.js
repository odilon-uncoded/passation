/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      // Fort contraste pour le plein soleil : chaque couleur tient 4,5:1 au moins.
      colors: {
        fond: '#FFFFFF', // cartes et texte sur fond sombre
        papier: '#F7F6F1', // le fond de l'écran, le crème de l'icône
        encre: '#14232E',
        doux: '#4F5B66', // texte secondaire, 6:1 sur papier
        surface: '#ECEAE2',
        filet: '#D6D2C6',
        canard: '#0E6A8A', // couleur principale, 6:1 avec du blanc
        canardclair: '#E3F1F6',
        sommeil: '#4B3F8F', // 8,7:1 avec du blanc
        sommeilclair: '#ECE9F7',
        selle: '#8A5200', // 6,4:1 avec du blanc
        selleclair: '#F8EDD9',
        humeur: '#A3345C', // 6,6:1 avec du blanc
        humeurclair: '#FBE8EF',
        dents: '#5E6B1F', // 5,8:1 avec du blanc
        dentsclair: '#EEF1DC',
        ventoline: '#1F7A4D', // 5,3:1 avec du blanc
        ventolineclair: '#E2F3EA',
        temp: '#B3402A', // 5,7:1 avec du blanc
        tempclair: '#FBE7E1',
        doli: '#2F5FA3', // 6,4:1 avec du blanc
        doliclair: '#E4ECF8',
      },
      minHeight: { cible: '56px' },
      height: { cible: '56px' },
      width: { cible: '56px' },
    },
  },
  plugins: [],
}
