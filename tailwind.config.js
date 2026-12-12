/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Tema claro inspirado en estudio/galería: fondo neutro, tinta casi negra,
        // acento lima (identidad futbolera) y naranja para la acción principal.
        night: 'rgb(from var(--night) r g b / <alpha-value>)',
        mist: 'rgb(from var(--mist) r g b / <alpha-value>)',
        paper: 'rgb(from var(--paper) r g b / <alpha-value>)',
        white: 'rgb(from var(--white) r g b / <alpha-value>)',
        ink: 'rgb(from var(--ink) r g b / <alpha-value>)',
        slate: {
          100: 'rgb(from var(--slate-100) r g b / <alpha-value>)',
          200: 'rgb(from var(--slate-200) r g b / <alpha-value>)',
          300: 'rgb(from var(--slate-300) r g b / <alpha-value>)',
          400: 'rgb(from var(--slate-400) r g b / <alpha-value>)',
          500: 'rgb(from var(--slate-500) r g b / <alpha-value>)',
          600: 'rgb(from var(--slate-600) r g b / <alpha-value>)',
          700: 'rgb(from var(--slate-700) r g b / <alpha-value>)',
          800: 'rgb(from var(--slate-800) r g b / <alpha-value>)',
          850: 'rgb(from var(--slate-850) r g b / <alpha-value>)',
          900: 'rgb(from var(--slate-900) r g b / <alpha-value>)',
        },
        pitch: { DEFAULT: '#D7F23A', soft: '#E6FA7A', deep: 'rgb(from var(--pitch-deep) r g b / <alpha-value>)' },
        var: { DEFAULT: 'rgb(from var(--var) r g b / <alpha-value>)', soft: 'rgb(from var(--var-soft) r g b / <alpha-value>)' },
        alert: { DEFAULT: '#C8102E', soft: 'rgb(from var(--alert-soft) r g b / <alpha-value>)' },
        kick: { DEFAULT: '#F2641E', soft: '#FF7A35', inverse: 'rgb(from var(--kick-inverse) r g b / <alpha-value>)' },
        'on-accent': '#111214',
        'on-alert': '#FFFFFF',
        'alert-ink': 'rgb(from var(--alert-ink) r g b / <alpha-value>)',
        inverse: 'rgb(from var(--inverse) r g b / <alpha-value>)',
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
      },
      animation: {
        blink: 'blink 1.1s ease-in-out infinite',
        scan: 'scan 3.5s linear infinite',
      },
    },
  },
  plugins: [],
}
