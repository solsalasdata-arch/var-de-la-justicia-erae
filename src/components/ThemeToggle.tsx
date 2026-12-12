import { useEffect, useState } from 'react'
import { Moon, Sun } from 'lucide-react'
import { useTranslation } from '../i18n'

const preference = '(prefers-color-scheme: dark)'

function isDark() {
  const theme = document.documentElement.dataset.theme
  return theme ? theme === 'dark' : window.matchMedia(preference).matches
}

export default function ThemeToggle() {
  const t = useTranslation()
  const [dark, setDark] = useState(isDark)
  useEffect(() => {
    const media = window.matchMedia(preference)
    const sync = () => setDark(isDark())
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])

  function toggle() {
    const theme = dark ? 'light' : 'dark'
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem('erae-theme', theme)
    } catch {
      // The current page still applies the selection.
    }
    setDark(!dark)
  }

  return (
    <button type="button" aria-label={t("Modo oscuro")} aria-pressed={dark} onClick={toggle}
      className="grid min-h-[44px] min-w-[44px] place-items-center rounded-lg border border-slate-700 bg-paper text-ink">
      {dark ? <Sun className="h-5 w-5" aria-hidden /> : <Moon className="h-5 w-5" aria-hidden />}
    </button>
  )
}
