import type { Config } from 'tailwindcss'

const v = (name: string) => `rgb(var(--${name}) / <alpha-value>)`

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.ts'],
  theme: {
    extend: {
      fontFamily: {
        festive: ['var(--font-festive)', 'serif'],
        display: ['var(--font-display)', 'serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
      },
      // Palette shades that change between the dark (night) and light (snow day)
      // themes are CSS variables, set in globals.css under [data-theme].
      colors: {
        holly: { 50: v('holly-50'), 400: v('holly-400'), 600: '#0f7a3d', 800: v('holly-800'), 900: v('holly-900'), 950: '#031a0e' },
        berry: { 300: v('berry-300'), 400: '#ff5252', 500: '#e11d2e', 600: '#b3121f', 800: v('berry-800'), 900: v('berry-900') },
        gold: { 200: v('gold-200'), 300: v('gold-300'), 400: '#f5c542', 500: '#d4a017', 700: v('gold-700') },
        frost: { 100: v('frost-100'), 200: v('frost-200'), 300: v('frost-300') },
        night: { 800: v('night-800'), 900: v('night-900'), 950: v('night-950') },
        ink: v('ink'),
        line: v('line'),
        coal: '#050a1a',
      },
    },
  },
  plugins: [],
}
export default config
