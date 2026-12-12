import { useEffect, useState } from 'react'
import { GraduationCap, Menu, MonitorPlay, X } from 'lucide-react'
import { useLocale, useTranslation } from '../i18n'
import { useTeacherMode } from '../teacher'
import ThemeToggle from './ThemeToggle'

const links = [
  { id: 'inicio', label: 'Inicio' },
  { id: 'prologo', label: 'Prólogo' },
  { id: 'caso', label: 'Caso Mateo' },
  { id: 'balanza', label: 'Balanza 3D' },
  { id: 'erae', label: 'Estándar ERAE' },
  { id: 'autoevaluacion', label: 'Autoevaluación' },
  { id: 'glosario', label: 'Glosario' },
  { id: 'autoras', label: 'Autoría' },
]

const languages = [
  { locale: 'es', path: '/', label: 'ES — Español', lang: 'es' },
  { locale: 'en', path: '/en/', label: 'EN — English', lang: 'en' },
  { locale: 'pt', path: '/pt/', label: 'PT — Português', lang: 'pt-BR' },
]

export default function Navbar({ toggleTeacher, checklistFragment }: { toggleTeacher: () => void; checklistFragment: string }) {
  const t = useTranslation()
  const locale = useLocale()
  const teacher = useTeacherMode()
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState<string | null>(null)
  const [scrolled, setScrolled] = useState(false)
  const [progress, setProgress] = useState(0)
  const sectionHash = active === 'inicio' ? '' : active ? `#${active}` : window.location.hash
  const languageHash = active === 'erae' && checklistFragment ? checklistFragment : sectionHash

  useEffect(() => {
    const sections = links.map(({ id }) => document.getElementById(id))
    const onScroll = () => {
      setScrolled(window.scrollY > 24)
      const max = document.documentElement.scrollHeight - window.innerHeight
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0)
      const readingLine = (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0) + 1
      const anchoredAtBottom = window.scrollY >= max - 1 && sections.find((element) => {
        if (!element || `#${element.id}` !== window.location.hash) return false
        const { top } = element.getBoundingClientRect()
        return top >= readingLine && top < window.innerHeight
      })
      const section = anchoredAtBottom || sections.find((element) => {
        const bounds = element?.getBoundingClientRect()
        return bounds && bounds.top <= readingLine && bounds.bottom > readingLine
      })
      if (section) setActive(section.id)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    window.addEventListener('hashchange', onScroll)

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      window.removeEventListener('hashchange', onScroll)
    }
  }, [])

  return (
    <nav
      aria-label={t("Navegación principal")}
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled || open ? 'border-b border-white/70 bg-mist/75 backdrop-blur-xl' : 'bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-1 px-2 sm:gap-2 sm:px-5">
        <a href="#inicio" aria-label={t('El VAR de la Justicia')} className="flex shrink-0 items-center gap-2.5 text-ink" onClick={() => setOpen(false)}>
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-on-accent text-pitch">
            <MonitorPlay className="h-4 w-4" aria-hidden />
          </span>
          <span className={`hidden font-serif text-base font-semibold tracking-tight sm:inline ${teacher ? 'xl:hidden 2xl:inline' : ''}`}>{t('El VAR de la Justicia')}</span>
        </a>

        <ul className="hidden items-center rounded-full border border-white/80 bg-white/45 p-1 backdrop-blur-xl xl:flex">
          {links.map(({ id, label }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                aria-current={active === id ? 'true' : undefined}
                className={`whitespace-nowrap rounded-full px-2 py-1.5 text-sm font-medium transition-colors ${
                  active === id ? 'bg-white text-ink shadow-sm' : 'text-slate-400 hover:text-ink'
                }`}
              >
                {t(label)}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex shrink-0 items-center gap-1">
          <ThemeToggle />
          <button
            type="button"
            aria-pressed={teacher}
            aria-label={t('Modo docente')}
            onClick={toggleTeacher}
            className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-lg border border-slate-700 px-2 text-sm font-semibold ${teacher ? 'bg-pitch text-on-accent' : 'bg-paper text-ink'}`}
          >
            <GraduationCap className="h-5 w-5" aria-hidden />
            <span className="hidden sm:inline">{t('Modo docente')}</span>
          </button>
          {languages.filter((language) => language.locale !== locale).map(({ locale: id, path, label, lang }) => (
            <a key={id} href={`${path}${languageHash}`} lang={lang} hrefLang={lang} aria-label={label} className="grid min-h-[44px] min-w-[44px] place-items-center rounded-lg font-mono text-sm font-semibold uppercase text-ink hover:bg-paper">
              {id}
            </a>
          ))}
          <button
            type="button"
            className="grid min-h-[44px] min-w-[44px] place-items-center rounded-lg text-slate-300 hover:bg-slate-800 xl:hidden"
            aria-label={open ? t("Cerrar menú") : t("Abrir menú")}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <ul className="max-h-[calc(100dvh-73px)] space-y-1 overflow-y-auto overscroll-contain border-t border-slate-800 px-5 pb-5 pt-3 xl:hidden">
          {links.map(({ id, label }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                onClick={() => setOpen(false)}
                className={`block rounded-lg px-3 py-2.5 text-sm font-medium ${
                  active === id ? 'bg-white text-ink' : 'text-slate-300 hover:bg-white/60'
                }`}
              >
                {t(label)}
              </a>
            </li>
          ))}
        </ul>
      )}
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-0.5 bg-transparent">
        <div className="h-full origin-left bg-kick" style={{ transform: `scaleX(${progress})` }} />
      </div>
    </nav>
  )
}
