import { useTranslation } from '../i18n'
import TeacherPrompt from './TeacherPrompt'
import GlossaryTerm from './GlossaryTerm'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowRight, BookOpen, CheckCircle2, ChevronDown, Circle, Gavel, RotateCcw } from 'lucide-react'
import SectionHeader from './SectionHeader'
import Chapter from './Chapter'
import ReviewSheet from './ReviewSheet'
import { norms, pillars, precedents } from '../data/erae'
import { checklistHash, readChecklist, reviewAnchor } from '../data/erae-share'

const tone = {
  pitch: { text: 'text-pitch-deep', border: 'border-pitch', soft: 'border-pitch/50 bg-pitch/10', band: 'bg-pitch text-on-accent', solid: 'bg-pitch' },
  var: { text: 'text-var-soft', border: 'border-var', soft: 'border-var/50 bg-var/10', band: 'bg-var text-ink', solid: 'bg-var' },
  alert: { text: 'text-alert-soft', border: 'border-alert', soft: 'border-alert/50 bg-alert/10', band: 'bg-alert text-on-alert', solid: 'bg-alert' },
}

export default function Erae({ onChecklistFragmentChange }: { onChecklistFragmentChange?: (fragment: string) => void }) {
  const t = useTranslation()
  const [checked, setChecked] = useState(() => readChecklist(window.location.hash) ?? {})
  const [share, setShare] = useState<'copied' | string | null>(null)
  const [openPillar, setOpenPillar] = useState<string | null>(null)
  const [step, setStep] = useState<number | null>(null)
  const [caseId, setCaseId] = useState(precedents[0].id)
  const reviewHeading = useRef<HTMLHeadingElement>(null)
  const stepHeading = useRef<HTMLHeadingElement>(null)
  const guided = step !== null
  const result = step === pillars.length

  useLayoutEffect(() => {
    if (step !== null) stepHeading.current?.focus()
  }, [step])

  useEffect(() => {
    const consumeHash = () => window.history.replaceState(window.history.state, '', `#${reviewAnchor}`)
    if (readChecklist(window.location.hash) !== null) consumeHash()

    const restore = () => {
      const snapshot = readChecklist(window.location.hash)
      if (snapshot === null) return
      consumeHash()
      setChecked(snapshot)
      setShare(null)
      document.getElementById(reviewAnchor)?.scrollIntoView({ behavior: 'instant' })
    }
    window.addEventListener('hashchange', restore)
    return () => window.removeEventListener('hashchange', restore)
  }, [])

  const toggle = (key: string) => {
    setShare(null)
    setChecked((c) => ({ ...c, [key]: !c[key] }))
  }
  const resetChecklist = () => {
    reviewHeading.current?.focus()
    setShare(null)
    setChecked({})
  }
  const copyChecklist = async () => {
    const url = new URL(window.location.href)
    url.hash = checklistHash(checked)
    try {
      await navigator.clipboard.writeText(url.href)
      setShare('copied')
    } catch {
      setShare(url.href)
    }
  }
  const isChecked = (id: string, i: number) => !!checked[`${id}-${i}`]
  const pillarDone = (id: string, n: number) =>
    Array.from({ length: n }, (_, i) => isChecked(id, i)).filter(Boolean).length

  const totalChecks = pillars.reduce((a, p) => a + p.checks.length, 0)
  const doneChecks = pillars.reduce((a, p) => a + pillarDone(p.id, p.checks.length), 0)
  const complete = doneChecks === totalChecks
  const selected = precedents.find((p) => p.id === caseId) ?? precedents[0]

  useLayoutEffect(() => {
    onChecklistFragmentChange?.(doneChecks > 0 ? checklistHash(checked) : '')
  }, [checked, doneChecks, onChecklistFragmentChange])

  return (
    <section id="erae" className="relative border-t border-slate-800 py-24">
      <div className="mx-auto max-w-6xl px-5">
        <SectionHeader
          chapter={t("Revisión VAR")}
          tone="pitch"
          title={
            <>
              {t("Estándar de Revisabilidad Algorítmica Efectiva")} <span className="text-pitch-deep">(ERAE)</span>
            </>
          }
          intro={t("El VAR Jurídico: tres revisiones inseparables antes de que un puntaje pese sobre la libertad de alguien.")}
        />

        <div className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-700 bg-paper p-5">
          <div className="max-w-xl">
            <h3 id={reviewAnchor} tabIndex={-1} className="font-tv text-xl font-bold uppercase tracking-wide text-ink">{t("Mesa de revisión")}</h3>
            <p className="mt-1 text-sm text-slate-300">
              {t("Marcá solo lo que pudiste verificar. Podés recorrer las tres dimensiones paso a paso o a tu ritmo: las marcas se conservan al cambiar de modo.")}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setStep(guided ? null : 0)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-pitch px-4 py-2 text-sm font-bold text-on-accent hover:bg-pitch-soft"
          >
            {guided ? t("Volver a la revisión libre") : t("Iniciar revisión guiada")}
            {!guided && <ArrowRight className="h-4 w-4" aria-hidden />}
          </button>
        </div>

        {guided && (
          <ol aria-label={t("Etapas de la revisión guiada")} className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[...pillars.map((p) => t(p.title.replace('Revisabilidad ', ''))), t("Ficha")].map((label, index) => (
              <li
                key={label}
                aria-current={step === index ? 'step' : undefined}
                className={`rounded-lg border px-3 py-2 text-sm font-semibold ${step === index ? 'border-ink bg-ink text-inverse' : 'border-slate-700 text-slate-300'}`}
              >
                <span className="mr-2 font-mono text-xs">0{index + 1}</span>{label}
              </li>
            ))}
          </ol>
        )}

        <div className={guided ? 'grid' : 'grid gap-5 lg:grid-cols-3'}>
          {pillars.map((p, idx) => {
            if (guided && step !== idx) return null
            const style = tone[p.color]
            const n = pillarDone(p.id, p.checks.length)
            const isOpen = guided || openPillar === p.id
            const Icon = p.icon
            return (
              <article key={p.id} className={`flex flex-col overflow-hidden rounded-xl border-2 bg-slate-850/70 ${isOpen ? style.border : 'border-slate-800'}`}>
                <header className={`font-tv flex items-center justify-between gap-3 px-5 py-3 ${style.band}`}>
                  <span className="flex items-center gap-2 text-2xl font-extrabold uppercase leading-none tracking-wide">
                    <Icon className="h-5 w-5" aria-hidden /> {t(p.title.replace('Revisabilidad ', ''))}
                  </span>
                  <span className="font-mono text-base font-bold tabular-nums">
                    {n}/{p.checks.length}
                  </span>
                </header>
                <div className="flex flex-1 flex-col p-5">
                  <h3
                    ref={guided ? stepHeading : undefined}
                    tabIndex={guided ? -1 : undefined}
                    className={guided ? 'font-serif text-2xl font-bold text-ink' : 'sr-only'}
                  >
                    {t(p.title)}
                  </h3>
                  <p className="text-sm text-slate-400">{t("Dimensión")} {idx + 1} {t("de 3")}</p>
                  <p className="mt-2 leading-relaxed text-slate-200">{t(p.summary)}</p>

                  {!guided && <button
                    type="button"
                    onClick={() => setOpenPillar(isOpen ? null : p.id)}
                    aria-expanded={isOpen}
                    aria-controls={`checks-${p.id}`}
                    className="mt-5 inline-flex items-center gap-1.5 self-start text-sm font-semibold text-ink hover:underline"
                  >
                    {isOpen ? t("Ocultar checklist") : t("Auditar con checklist")}
                    <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} aria-hidden />
                  </button>}

                  <div id={`checks-${p.id}`} hidden={!isOpen} className="mt-4 space-y-2">
                    {p.checks.map((c, i) => {
                      const key = `${p.id}-${i}`
                      const on = isChecked(p.id, i)
                      return (
                        <button
                          key={key}
                          type="button"
                          role="checkbox"
                          aria-checked={on}
                          onClick={() => toggle(key)}
                          className={`flex w-full items-start gap-2.5 rounded-lg border px-3 py-2 text-left text-sm transition-colors ${
                            on ? `${style.soft} text-ink` : 'border-slate-800 text-slate-300 hover:border-slate-600'
                          }`}
                        >
                          {on ? (
                            <CheckCircle2 className={`mt-0.5 h-4 w-4 shrink-0 ${style.text}`} aria-hidden />
                          ) : (
                            <Circle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                          )}
                          {t(c)}
                        </button>
                      )
                    })}
                    <p className="pt-2 font-serif text-sm italic text-slate-200">{t(p.question)}</p>
                  </div>

                  <div className="mt-auto pt-6">
                    <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
                      <div className={`h-full ${style.solid} transition-[width] duration-500`} style={{ width: `${(n / p.checks.length) * 100}%` }} />
                    </div>
                  </div>
                </div>
              </article>
            )
          })}
        </div>

        {result && <ReviewSheet headingRef={stepHeading} isChecked={isChecked} complete={complete} />}

        {guided && (
          <div className="mt-4 flex flex-wrap justify-end gap-2">
            {step > 0 && (
              <button type="button" onClick={() => setStep(step - 1)} className="min-h-[44px] rounded-lg border border-slate-700 px-4 text-sm font-semibold text-ink hover:bg-paper">
                {t("Paso anterior")}
              </button>
            )}
            {!result && (
              <button type="button" onClick={() => setStep(step + 1)} className="min-h-[44px] rounded-lg bg-ink px-4 text-sm font-semibold text-inverse hover:bg-slate-200">
                {step === pillars.length - 1 ? t("Ver ficha de revisión") : t("Siguiente dimensión")}
              </button>
            )}
          </div>
        )}

        <div
          className={`mt-5 flex flex-col items-start justify-between gap-4 rounded-xl border-2 p-5 sm:flex-row sm:items-center ${
            complete ? 'border-pitch bg-pitch/10' : 'border-slate-800 bg-paper'
          }`}
          aria-live="polite"
        >
          <div>
            <h3 ref={reviewHeading} tabIndex={-1} className="font-tv text-lg font-bold uppercase tracking-wide text-slate-300">{t("Estado de la revisión")}</h3>
            <p className={`font-semibold ${complete ? 'text-pitch-deep' : 'text-ink'}`}>
              {complete
                ? t("Revisabilidad efectiva: el resultado puede valorarse como un elemento sometido a control.")
                : t("Revisabilidad incompleta: el puntaje no debería fundar una restricción de derechos.")}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {doneChecks > 0 && (
              <button
                type="button"
                onClick={resetChecklist}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md px-3 py-2 text-xs text-slate-300 hover:bg-slate-800 hover:text-ink"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden /> {t("Reiniciar")}
              </button>
            )}
            <span className={`font-mono text-3xl font-bold tabular-nums ${complete ? 'text-pitch-deep' : 'text-var-soft'}`}>
              {doneChecks}/{totalChecks}
            </span>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
          <button type="button" onClick={copyChecklist} className="min-h-[44px] rounded-lg border border-slate-700 px-3 text-sm font-semibold text-ink hover:bg-paper">
            {t('Copiar enlace')}
          </button>
          <span role="status" className="text-sm text-slate-300">{share === 'copied' ? t('Enlace copiado.') : ''}</span>
          {share && share !== 'copied' && (
            <label className="flex w-full max-w-xl flex-col gap-1 text-sm">
              {t('No se pudo copiar automáticamente. Copiá este enlace:')}
              <input readOnly value={share} onFocus={(event) => event.currentTarget.select()} className="min-h-[44px] rounded-lg border border-slate-700 bg-paper px-3" />
            </label>
          )}
        </div>

        <ol aria-label={t("Cómo opera el VAR Jurídico")} className="mt-12 grid gap-3 sm:grid-cols-5">
          {[
            [t("Informe IA"), t("Entra el puntaje"), 'border-alert text-alert-soft'],
            [t("Técnica"), t("¿Qué mide y con qué error?"), 'border-pitch text-pitch-deep'],
            [t("Procesal"), t("¿La defensa pudo refutarlo?"), 'border-pitch text-pitch-deep'],
            [t("Judicial"), t("¿Hay razones propias?"), 'border-pitch text-pitch-deep'],
            [t("Decisión humana"), t("Decide el juez, no el modelo"), 'border-white text-ink'],
          ].map(([t, d, c], i) => (
            <li key={t} className={`border-t-4 pt-3 ${c.split(' ')[0]}`}>
              <p className="font-mono text-xs text-slate-400">0{i + 1}</p>
              <p className={`font-tv text-xl font-bold uppercase tracking-wide ${c.split(' ')[1]}`}>{t}</p>
              <p className="text-sm text-slate-300">{d}</p>
            </li>
          ))}
        </ol>

        <figure className="mt-12 overflow-hidden rounded-xl shadow-[0_12px_32px_rgba(0,0,0,0.12)]">
          <figcaption className="font-tv flex items-center gap-2 bg-pitch px-5 py-2 text-lg font-extrabold uppercase tracking-wide text-on-accent">
            <BookOpen className="h-5 w-5" aria-hidden /> {t("Propuesta normativa de la monografía")}
          </figcaption>
          <blockquote className="bg-white px-5 py-6 font-serif text-lg leading-relaxed text-ink sm:px-8 sm:text-xl">
            <p className="max-w-[60ch]">
              <strong>{t('Principio de revisión algorítmica procesal.')}</strong>{' '}
              {t('La utilización de herramientas de inteligencia artificial en el proceso penal requiere transparencia técnica y plena facultad de contradicción sobre los datos y la metodología empleada. La decisión judicial no podrá delegarse en predicciones automatizadas ni privar de derechos si no median condiciones de auditabilidad efectiva y fundamentación humana independiente.')}
            </p>
          </blockquote>
        </figure>

        <div className="mt-12 space-y-4">
          <Chapter title={t("Jurisprudencia comparada")} meta={t('{0} fallos · EE. UU., Canadá, Alemania, Reino Unido, Europa y Corte IDH', precedents.length)}>
            <div className="grid gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
              <fieldset className="space-y-2">
                <legend className="sr-only">{t("Precedentes")}</legend>
                {precedents.map((p) => (
                  <label
                    key={p.id}
                    className={`relative flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left transition-colors focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ink ${
                      p.id === caseId ? 'border-pitch bg-pitch/10' : 'border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    <input className="sr-only" type="radio" name="precedente" checked={p.id === caseId} onChange={() => setCaseId(p.id)} />
                    <span>
                      <span className="block font-serif text-base font-semibold italic text-ink">{p.name}</span>
                      <span className="block text-xs text-slate-400">{t(p.court)}</span>
                    </span>
                    <span className="font-mono shrink-0 rounded-sm bg-var px-2 py-0.5 text-xs font-bold text-ink">{p.year}</span>
                  </label>
                ))}
              </fieldset>

              <article key={selected.id} className="tv-rise h-fit rounded-lg bg-night/60 p-5 sm:p-6">
                <h4 className="font-serif text-3xl font-semibold italic text-ink">{selected.name}</h4>
                <p className="mt-2 text-sm font-semibold text-var-soft">{t(selected.topic)}</p>
                <p className="mt-1 text-sm text-slate-400">
                  {t(selected.court)} · <span className="font-mono text-slate-300">{selected.citation}</span>
                </p>
                <p className="mt-5 leading-relaxed text-slate-200">{t(selected.summary)}</p>
                {selected.sourceUrl && (
                  <a href={selected.sourceUrl} className="mt-3 inline-block text-sm font-semibold text-pitch-deep underline underline-offset-4">
                    {t("Fuente oficial:")} {selected.name}
                  </a>
                )}
                <div className="mt-5 border-t border-slate-800 pt-4">
                  <p className="mb-1 flex items-center gap-2 text-sm font-semibold text-pitch-deep">
                    <Gavel className="h-4 w-4" aria-hidden /> {t("Aporte al ERAE")}
                  </p>
                  <p className="text-sm leading-relaxed text-slate-200">{t(selected.takeaway)}</p>
                </div>
              </article>
            </div>
          </Chapter>

          <Chapter title={t("Normativa argentina")} meta={t("Constitución Nacional, Ley 25.326, CPPF y Ley 27.785")}>
            <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
              {norms.map((n) => (
                <article key={n.id} className="border-t-2 border-slate-700 pt-3">
                  <p className="font-tv text-base font-bold uppercase tracking-wide text-var-soft">{n.id === 'ley27785' ? t(n.scope) : n.scope}</p>
                  <h4 className="mt-1 font-serif text-xl font-semibold text-ink">{n.name}</h4>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    {n.id === 'cn18' ? <><GlossaryTerm term="dueProcess" />{t(', inviolabilidad de la defensa en juicio y principio de inocencia.')}</> : t(n.detail)}
                  </p>
                  <a href={n.sourceUrl} className="mt-2 inline-block text-sm font-semibold text-pitch-deep underline underline-offset-4">
                    {t("Texto oficial:")} {n.name}
                  </a>
                </article>
              ))}
            </div>
          </Chapter>
        </div>
      </div>
      <TeacherPrompt section="erae" />
    </section>
  )
}
