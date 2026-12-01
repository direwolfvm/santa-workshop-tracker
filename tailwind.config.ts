import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.ts'],
  theme: {
    extend: {
      fontFamily: {
        festive: ['var(--font-festive)', 'serif'],
        display: ['var(--font-display)', 'serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
      },
      colors: {
        holly: { 50: '#ecfdf3', 400: '#3ddc84', 600: '#0f7a3d', 800: '#0b4d28', 900: '#06301a', 950: '#031a0e' },
        berry: { 300: '#ff8a8a', 400: '#ff5252', 500: '#e11d2e', 600: '#b3121f', 800: '#6e0a12', 900: '#45060b' },
        gold: { 200: '#fff1b8', 300: '#ffe27a', 400: '#f5c542', 500: '#d4a017', 700: '#8a6508' },
        frost: { 100: '#eef7ff', 200: '#d6ecff', 300: '#a9d6ff' },
        night: { 800: '#101a3a', 900: '#0a1128', 950: '#050a1a' },
      },
    },
  },
  plugins: [],
}
export default config
