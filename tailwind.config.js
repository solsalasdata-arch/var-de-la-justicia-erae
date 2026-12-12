/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Tema claro inspirado en estudio/galería: fondo neutro, tinta casi negra,
        // acento lima (identidad futbolera) y naranja para la acción principal.
        night: 'rgb(var(--night) / <alpha-value>)',
        mist: 'rgb(var(--mist) / <alpha-value>)',
        paper: 'rgb(var(--paper) / <alpha-value>)',
        white: 'rgb(var(--white) / <alpha-value>)',
        ink: 'rgb(var(--ink) / <alpha-value>)',
        slate: {
          100: 'rgb(var(--slate-100) / <alpha-value>)',
          200: 'rgb(var(--slate-200) / <alpha-value>)',
          300: 'rgb(var(--slate-300) / <alpha-value>)',
          400: 'rgb(var(--slate-400) / <alpha-value>)',
          500: 'rgb(var(--slate-500) / <alpha-value>)',
          600: 'rgb(var(--slate-600) / <alpha-value>)',
          700: 'rgb(var(--slate-700) / <alpha-value>)',
          800: 'rgb(var(--slate-800) / <alpha-value>)',
          850: 'rgb(var(--slate-850) / <alpha-value>)',
          900: 'rgb(var(--slate-900) / <alpha-value>)',
        },
        pitch: { DEFAULT: '#D7F23A', soft: '#E6FA7A', deep: 'rgb(var(--pitch-deep) / <alpha-value>)' },
        var: { DEFAULT: 'rgb(var(--var) / <alpha-value>)', soft: 'rgb(var(--var-soft) / <alpha-value>)' },
        alert: { DEFAULT: '#C8102E', soft: 'rgb(var(--alert-soft) / <alpha-value>)' },
        kick: { DEFAULT: '#F2641E', soft: '#FF7A35', inverse: 'rgb(var(--kick-inverse) / <alpha-value>)' },
        'on-accent': '#111214',
        'on-alert': '#FFFFFF',
        'alert-ink': 'rgb(var(--alert-ink) / <alpha-value>)',
        inverse: 'rgb(var(--inverse) / <alpha-value>)',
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
