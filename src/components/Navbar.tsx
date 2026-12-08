import { useEffect, useState } from 'react'
import { ArrowUpRight, Menu, MonitorPlay, X } from 'lucide-react'

const links = [
  { id: 'inicio', label: 'Inicio' },
  { id: 'prologo', label: 'Prólogo' },
  { id: 'caso', label: 'Caso Mateo' },
  { id: 'balanza', label: 'Balanza 3D' },
  { id: 'erae', label: 'Estándar ERAE' },
  { id: 'autoras', label: 'Autoría' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('inicio')
  const [scrolled, setScrolled] = useState(false)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24)
      const max = document.documentElement.scrollHeight - window.innerHeight
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id)
        })
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    links.forEach(({ id }) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })

    return () => {
      window.removeEventListener('scroll', onScroll)
      observer.disconnect()
    }
  }, [])

  return (
    <nav
      aria-label="Navegación principal"
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled || open ? 'border-b border-white/70 bg-mist/75 backdrop-blur-xl' : 'bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-5">
        <a href="#inicio" className="flex items-center gap-2.5 text-ink" onClick={() => setOpen(false)}>
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-ink text-pitch">
            <MonitorPlay className="h-4 w-4" aria-hidden />
          </span>
          <span className="font-serif text-base font-semibold tracking-tight">El VAR de la Justicia</span>
        </a>

        <ul className="hidden items-center gap-0.5 rounded-full border border-white/80 bg-white/45 p-1 backdrop-blur-xl md:flex">
          {links.map(({ id, label }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                aria-current={active === id ? 'true' : undefined}
                className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
                  active === id ? 'bg-white text-ink shadow-sm' : 'text-slate-400 hover:text-ink'
                }`}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>

        <a
          href="#caso"
          className="hidden items-center gap-1.5 rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-200 md:inline-flex"
        >
          Revisar la jugada <ArrowUpRight className="h-4 w-4" aria-hidden />
        </a>

        <button
          type="button"
          className="rounded-lg p-2 text-slate-300 hover:bg-slate-800 md:hidden"
          aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <ul className="space-y-1 border-t border-slate-800 px-5 pb-5 pt-3 md:hidden">
          {links.map(({ id, label }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                onClick={() => setOpen(false)}
                className={`block rounded-lg px-3 py-2.5 text-sm font-medium ${
                  active === id ? 'bg-white text-ink' : 'text-slate-300 hover:bg-white/60'
                }`}
              >
                {label}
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
