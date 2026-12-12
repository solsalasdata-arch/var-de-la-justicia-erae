import { useLayoutEffect, useRef, useState, type FocusEvent } from 'react'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Prologue from './components/Prologue'
import CaseRelato from './components/CaseRelato'
import Balanza from './components/Balanza'
import Erae from './components/Erae'
import Assessment from './components/Assessment'
import Authors from './components/Authors'
import Footer from './components/Footer'
import Glossary from './components/Glossary'
import { useTranslation } from './i18n'
import { readTeacherMode, TeacherContext, teacherKey } from './teacher'
import { readChecklist, reviewAnchor } from './data/erae-share'

function keepFocusVisible({ target }: FocusEvent) {
  if (!(target instanceof HTMLElement) || !target.matches(':focus-visible') || target.closest(':popover-open')) return
  const top = target.getBoundingClientRect().top
  const clearTop = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)
  if (top < clearTop) window.scrollBy({ top: top - clearTop, behavior: 'instant' })
}

export default function App() {
  const t = useTranslation()
  const [teacherMode, setTeacherMode] = useState(readTeacherMode)
  const [checklistFragment, setChecklistFragment] = useState('')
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
    const hash = window.location.hash
    const id = readChecklist(hash) !== null ? reviewAnchor : hash.slice(1)
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' })
  }, [])

  return (
    <TeacherContext.Provider value={teacherMode}>
      <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-white focus:px-4 focus:py-3 focus:text-ink">
        {t('Saltar al contenido')}
      </a>
      <Navbar toggleTeacher={toggleTeacher} checklistFragment={checklistFragment} />
      <main id="contenido" tabIndex={-1} onFocus={keepFocusVisible}>
        <Hero />
        <Prologue />
        <CaseRelato />
        <Balanza />
        <Erae onChecklistFragmentChange={setChecklistFragment} />
        <Assessment />
        <Glossary />
        <Authors />
      </main>
      <Footer />
    </TeacherContext.Provider>
  )
}
