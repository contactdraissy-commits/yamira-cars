/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Geist', 'sans-serif'] },
      colors: { gold: { 300: '#E7CD8A', 400: '#D8B460', 500: '#C9A24B', 600: '#A9842F' } },
    },
  },
  plugins: [],
}
