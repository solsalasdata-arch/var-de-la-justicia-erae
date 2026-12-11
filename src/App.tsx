import { useLayoutEffect, useRef, useState } from 'react'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Prologue from './components/Prologue'
import CaseRelato from './components/CaseRelato'
import Balanza from './components/Balanza'
import Erae from './components/Erae'
import Authors from './components/Authors'
import Footer from './components/Footer'
import Glossary from './components/Glossary'
import { useTranslation } from './i18n'
import { readTeacherMode, TeacherContext, teacherKey } from './teacher'

export default function App() {
  const t = useTranslation()
  const [teacherMode, setTeacherMode] = useState(readTeacherMode)
  const teacherAnchor = useRef<{ element: Element; top: number } | null>(null)
  const toggleTeacher = () => {
    const readingLine = (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0) + 1
    const hit = document.elementsFromPoint(window.innerWidth / 2, readingLine)
      .find((element) => element.matches('#contenido *'))
    const element = hit?.closest('button, a') ?? hit
    teacherAnchor.current = element ? { element, top: element.getBoundingClientRect().top } : null
    setTeacherMode((value) => !value)
  }

  useLayoutEffect(() => {
    document.documentElement.toggleAttribute('data-teacher', teacherMode)
    const anchor = teacherAnchor.current
    teacherAnchor.current = null
    if (anchor?.element.isConnected) {
      window.scrollBy({ top: anchor.element.getBoundingClientRect().top - anchor.top, behavior: 'instant' })
    }
    try {
      localStorage.setItem(teacherKey, teacherMode ? 'on' : 'off')
    } catch {
      // El modo sigue disponible durante esta visita.
    }
    return () => document.documentElement.removeAttribute('data-teacher')
  }, [teacherMode])
  useLayoutEffect(() => {
    const id = window.location.hash.slice(1)
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' })
  }, [])

  return (
    <TeacherContext.Provider value={teacherMode}>
      <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-white focus:px-4 focus:py-3 focus:text-ink">
        {t('Saltar al contenido')}
      </a>
      <Navbar toggleTeacher={toggleTeacher} />
      <main id="contenido" tabIndex={-1}>
        <Hero />
        <Prologue />
        <CaseRelato />
        <Balanza />
        <Erae />
        <Glossary />
        <Authors />
      </main>
      <Footer />
    </TeacherContext.Provider>
  )
}
