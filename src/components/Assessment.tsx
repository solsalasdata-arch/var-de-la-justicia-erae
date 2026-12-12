import { useLayoutEffect, useRef, useState } from 'react'
import { questions } from '../data/assessment'
import { useTranslation } from '../i18n'
import TeacherPrompt from './TeacherPrompt'

function Question({ question, index }: { question: typeof questions[number]; index: number }) {
  const t = useTranslation()
  const [choice, setChoice] = useState<number | null>(null)
  const [checked, setChecked] = useState(false)
  const feedback = useRef<HTMLParagraphElement>(null)

  useLayoutEffect(() => {
    if (checked) feedback.current?.scrollIntoView({ block: 'nearest' })
  }, [checked])

  return (
    <fieldset className="rounded-xl border border-slate-700 bg-paper p-4 sm:p-5">
      <legend className="max-w-full px-2 font-semibold text-ink">{index + 1}. {t(question.prompt)}</legend>
      {question.options.map((option, value) => (
        <label key={option} className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-lg px-2 py-2 hover:bg-mist">
          <input type="radio" name={`assessment-${index}`} checked={choice === value} onChange={() => {
            setChoice(value)
            setChecked(false)
          }} className="h-5 w-5 shrink-0 accent-pitch-deep" />
          {t(option)}
        </label>
      ))}
      <button type="button" disabled={choice === null} onClick={() => {
        if (checked) feedback.current?.scrollIntoView({ block: 'nearest' })
        else setChecked(true)
      }}
        className="mt-3 min-h-[44px] rounded-lg border border-slate-700 px-3 font-semibold text-ink hover:bg-mist disabled:cursor-not-allowed disabled:opacity-60">
        {t('Comprobar respuesta')}
      </button>
      <p ref={feedback} role="status" className="mt-2 text-sm">
        {checked && <><strong>{choice === question.answer ? t('Respuesta correcta.') : t('Todavía no.')}</strong> {t(question.feedback)}</>}
      </p>
    </fieldset>
  )
}

export default function Assessment() {
  const t = useTranslation()
  return (
    <section id="autoevaluacion" aria-labelledby="assessment-title" className="border-t border-slate-800 py-24">
      <div className="mx-auto max-w-6xl px-5">
        <h2 id="assessment-title" className="section-title">{t('Autoevaluación')}</h2>
        <p className="mb-8 mt-3 max-w-3xl text-slate-300">{t('Repasá el caso de Mateo, la prueba de sustracción y el ERAE. Tus respuestas no se guardan ni se envían.')}</p>
        <div className="grid gap-5 lg:grid-cols-2">
          {questions.map((question, index) => <Question key={question.prompt} question={question} index={index} />)}
        </div>
      </div>
      <TeacherPrompt section="autoevaluacion" />
    </section>
  )
}
