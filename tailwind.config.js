/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Tema claro inspirado en estudio/galería: fondo neutro, tinta casi negra,
        // acento lima (identidad futbolera) y naranja para la acción principal.
        night: '#E9E8E4',
        mist: '#F3F2EF',
        paper: '#FFFFFF',
        white: '#FFFFFF',
        ink: '#111214',
        slate: {
          100: '#141517',
          200: '#24262A',
          300: '#3C3F43',
          400: '#64686C',
          500: '#878B8E',
          600: '#A7AAAC',
          700: '#CDCFCF',
          800: '#DCDDDA',
          850: '#F7F7F5',
          900: '#EFEFEC',
        },
        pitch: { DEFAULT: '#D7F23A', soft: '#E6FA7A', deep: '#4D7C0F' },
        var: { DEFAULT: '#D4D4CF', soft: '#3F4245' },
        alert: { DEFAULT: '#C8102E', soft: '#B4122B' },
        kick: { DEFAULT: '#F2641E', soft: '#FF7A35' },
      },
      fontFamily: {
        serif: ['"Geist"', 'system-ui', 'sans-serif'],
        sans: ['"Geist"', 'system-ui', 'sans-serif'],
        tv: ['"Geist"', 'system-ui', 'sans-serif'],
        mono: ['"Geist Mono"', 'ui-monospace', 'monospace'],
      },
      keyframes: {
        blink: { '0%,100%': { opacity: '1' }, '50%': { opacity: '0.35' } },
        scan: { '0%': { transform: 'translateY(-100%)' }, '100%': { transform: 'translateY(100%)' } },
        rise: { '0%': { opacity: '0', transform: 'translateY(12px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
      },
      animation: {
        blink: 'blink 1.1s ease-in-out infinite',
        scan: 'scan 3.5s linear infinite',
        rise: 'rise .5s ease-out both',
      },
    },
  },
  plugins: [],
}
