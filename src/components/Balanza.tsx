import { useLocale, useTranslation } from '../i18n'
import TeacherPrompt from './TeacherPrompt'
import { lazy, Suspense, useCallback, useState } from 'react'
import { AlertOctagon, ArrowRight, HelpCircle, Move3d, RotateCcw, Scale } from 'lucide-react'
import SectionHeader from './SectionHeader'
import RotationControls from './RotationControls'
import { defenseFacts, formatScore, fullScore, scoreFactors, summarizeScore, type Factor } from '../data/caso'
import SceneBoundary from './three/SceneBoundary'
import { hasWebGL, useInView, useReducedMotion } from '../hooks/useMediaFlags'

const ScaleScene = lazy(() => import('./three/ScaleScene'))

type Preset = { id: string; label: string; active: ReadonlySet<string> }
const presets: Preset[] = [
  { id: 'todo', label: 'Puntaje completo', active: new Set(scoreFactors.map((f) => f.id)) },
  { id: 'sin-error', label: 'Sin el dato erróneo', active: new Set(scoreFactors.filter((f) => f.kind !== 'erroneo').map((f) => f.id)) },
  { id: 'sustraccion', label: 'Prueba de sustracción', active: new Set() },
]

function message(active: Factor[]) {
  if (active.length === 0)
    return 'Sin el puntaje, a la fiscalía le queda solo la gravedad abstracta del hecho: ninguna prueba fáctica autónoma de peligro de fuga o entorpecimiento.'
  if (!active.some((f) => f.kind === 'erroneo'))
    return 'Quitado el registro que no es de Mateo, las variables que quedan describen condiciones sociales, no hechos del caso.'
  if (active.length === scoreFactors.length)
    return `Así llegó el {0} al expediente: un número sin versión, sin margen de error y sin validación local, que “refuerza” el pedido de prisión preventiva.`
  return 'Cada variable que sacás muestra cuánto del puntaje depende de ella. Ninguna describe una conducta concreta de Mateo.'
}

/** Versión estática (sin WebGL): una balanza dibujada con CSS. */
function FlatScale({ tilt }: { tilt: number }) {
  return (
    <div className="relative grid h-full place-items-center" aria-hidden>
      <div className="relative h-56 w-72">
        <div className="absolute bottom-0 left-1/2 h-3 w-32 -translate-x-1/2 rounded-full bg-slate-200" />
        <div className="absolute bottom-3 left-1/2 h-44 w-1.5 -translate-x-1/2 rounded bg-[#B07A43]" />
        <div
          className="absolute left-1/2 top-8 h-1.5 w-64 -translate-x-1/2 rounded bg-[#B07A43] transition-transform duration-700"
          style={{ transform: `translateX(-50%) rotate(${(-tilt * 180) / Math.PI}deg)` }}
        >
          <span className="absolute -left-2 top-2 h-2 w-16 rounded-full bg-kick" />
          <span className="absolute -right-2 top-2 h-2 w-16 rounded-full bg-pitch" />
        </div>
      </div>
    </div>
  )
}

export default function Balanza() {
  const t = useTranslation()
  const locale = useLocale()
  const displayedScore = formatScore(fullScore.total, locale)
  const [active, setActive] = useState(presets[0].active)
  const reduced = useReducedMotion()
  const { ref, inView, seen } = useInView<HTMLDivElement>()
  const [scene, setScene] = useState<'loading' | 'ready' | 'failed'>('loading')
  const [angle, setAngle] = useState(0)
  const onReady = useCallback(() => setScene((current) => current === 'loading' ? 'ready' : current), [])
  const onFailure = useCallback(() => setScene('failed'), [])

  const activeFactors = scoreFactors.filter((f) => active.has(f.id))
  const { total: score, wrongShare } = summarizeScore(activeFactors)
  // Inclinación ilustrativa: el platillo del puntaje baja cuanto más pesa el número.
  const tilt = score * 0.0026 - 0.08
  const toggle = (id: string) => setActive((previous) => {
    const next = new Set(previous)
    if (!next.delete(id)) next.add(id)
    return next
  })
  const presetOn = presets.find((p) => p.active.size === active.size && [...p.active].every((id) => active.has(id)))?.id

  return (
    <section id="balanza" tabIndex={-1} aria-labelledby="balanza-titulo" className="relative border-t border-slate-800 py-24">
      <div className="mx-auto max-w-6xl px-5">
        <SectionHeader
          chapter={t("Sala VAR 3D")}
          tone="alert"
          title={
            <>
              <span id="balanza-titulo">{t("La balanza del")} <span className="text-alert-ink">{displayedScore}</span></span>
            </>
          }
          intro={t("Poné y sacá cada variable del puntaje de Mateo y mirá cómo se inclina la balanza. Los pesos son los del desglose del caso hipotético de la monografía.")}
        />

        <div className="grid items-stretch gap-6 lg:grid-cols-[1.25fr_1fr]">
          {/* Escena 3D */}
          <div
            ref={ref}
            className="tv-floodlights relative min-h-[360px] overflow-hidden rounded-3xl border border-white/80 shadow-[0_24px_60px_-28px_rgba(17,18,20,0.4)] sm:min-h-[440px]"
          >
            <div className="pointer-events-none absolute inset-x-4 top-4 z-10 flex items-start justify-between gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider">
              <span className="rounded-full bg-ink px-3 py-1.5 text-inverse">
                {t("Fiscalía ·")} <span className="text-kick-inverse">{formatScore(score, locale)}</span>
              </span>
              <span className="rounded-full bg-pitch px-3 py-1.5 text-on-accent">{t("Defensa ·")} {defenseFacts.length} {t("hechos")}</span>
            </div>
            {/* encuadre VAR */}
            <div aria-hidden className="pointer-events-none absolute inset-6 z-10">
              <span className="absolute bottom-0 left-0 h-7 w-7 border-b-2 border-l-2 border-ink/50" />
              <span className="absolute bottom-0 right-0 h-7 w-7 border-b-2 border-r-2 border-ink/50" />
            </div>

            <div className="absolute inset-0 touch-pan-y" role="img" aria-label={t('Balanza de la justicia. Puntaje activo {0} frente a {1} hechos verificables de la defensa.', formatScore(score, locale), defenseFacts.length)}>
              {seen && scene !== 'failed' && hasWebGL() ? (
                <SceneBoundary fallback={<FlatScale tilt={tilt} />} onFailure={onFailure}>
                  <Suspense fallback={<FlatScale tilt={tilt} />}>
                    <ScaleScene
                      factors={scoreFactors}
                      active={active}
                      tilt={tilt}
                      angle={angle}
                      defenseCount={defenseFacts.length}
                      running={inView}
                      reduced={reduced}
                      onToggle={toggle}
                      onReady={onReady}
                      onFailure={onFailure}
                    />
                  </Suspense>
                </SceneBoundary>
              ) : (
                <FlatScale tilt={tilt} />
              )}
            </div>
            {scene === 'ready' && (
              <div className="pointer-events-none absolute inset-x-4 bottom-4 z-10 space-y-2">
                <p className="mx-auto flex w-fit items-center gap-1.5 rounded-full bg-white px-3 py-1 text-center text-[11px] font-medium text-slate-300">
                  <Move3d className="h-3.5 w-3.5 shrink-0" aria-hidden /> {t("Arrastrá para girar · tocá un bloque para quitarlo")}
                </p>
                <RotationControls left="Girar balanza a la izquierda" right="Girar balanza a la derecha" angle={angle}
                  onRotate={(direction) => setAngle((current) => (current + direction * 30) % 360)} />
              </div>
            )}
          </div>

          {/* Controles */}
          <div className="frost flex flex-col rounded-3xl p-5 sm:p-6">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-300">{t("Puntaje simulado que llega al juez")}</p>
                <p className="font-mono text-6xl font-bold leading-none tabular-nums text-ink" aria-live="polite">
                  {formatScore(score, locale)}
                </p>
                <p className="mt-2 text-xs text-slate-400">{t("Puntaje original:")} {displayedScore}</p>
              </div>
              <div className="text-right">
                <p className="font-mono text-2xl font-bold tabular-nums text-alert-ink">{wrongShare}%</p>
                <p className="max-w-[140px] text-xs leading-snug text-slate-400">{t("sale de un dato que no es de Mateo")}</p>
              </div>
            </div>

            <div className="mt-4 flex h-3 overflow-hidden rounded-full bg-white/70" aria-hidden>
              {scoreFactors.map((f) => (
                <div
                  key={f.id}
                  style={{ width: `${active.has(f.id) ? (f.weight / fullScore.total) * 100 : 0}%` }}
                  className={`h-full border-r border-white transition-[width] duration-500 ${f.kind === 'erroneo' ? 'bg-alert' : 'bg-[#8F8577]'}`}
                />
              ))}
            </div>

            <ul className="mt-5 space-y-2">
              {scoreFactors.map((f) => {
                const wrong = f.kind === 'erroneo'
                return (
                  <li key={f.id}>
                    <button
                      type="button"
                      aria-pressed={active.has(f.id)}
                      onClick={() => toggle(f.id)}
                      className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors ${
                        active.has(f.id) ? 'border-white bg-white/85 shadow-sm' : 'border-slate-700 bg-transparent'
                      } hover:border-ink/40`}
                    >
                      {wrong ? (
                        <AlertOctagon className="h-4 w-4 shrink-0 text-alert-ink" aria-hidden />
                      ) : (
                        <HelpCircle className="h-4 w-4 shrink-0 text-slate-400" aria-hidden />
                      )}
                      <span className="flex-1">
                        <span className={`block text-sm font-semibold text-ink ${active.has(f.id) ? '' : 'line-through'}`}>{t(f.label)}</span>
                        <span className="block text-xs text-slate-300">{wrong ? t("Dato erróneo") : t("Variable proxy")}</span>
                      </span>
                      <span className="font-mono text-sm font-bold tabular-nums text-slate-200">+{formatScore(f.weight, locale)}</span>
                    </button>
                  </li>
                )
              })}
            </ul>

            <div className="mt-4 flex flex-wrap gap-2">
              {presets.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setActive(p.active)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
                    presetOn === p.id ? 'bg-ink text-inverse' : 'bg-white/80 text-ink hover:bg-white'
                  }`}
                >
                  {p.id === 'todo' ? <RotateCcw className="h-3.5 w-3.5" aria-hidden /> : <Scale className="h-3.5 w-3.5" aria-hidden />}
                  {t(p.label)}
                </button>
              ))}
            </div>

            <p className="mt-5 border-t border-slate-700 pt-4 text-sm leading-relaxed text-slate-300" aria-live="polite">
              {t(message(activeFactors), displayedScore)}
            </p>
            <p className="mt-auto pt-3 text-[11px] text-slate-400">{t("La inclinación de la balanza es ilustrativa.")}</p>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-700 bg-paper p-5">
          <div className="max-w-xl">
            <h3 className="font-tv text-xl font-bold uppercase text-ink">{t("El número cambia. La decisión no se automatiza.")}</h3>
            <p className="mt-1 text-sm text-slate-300">
              {t("Quitar variables muestra de dónde sale el puntaje. Para decidir qué valor darle, hace falta revisar cómo se obtuvo, si pudo impugnarse y cómo lo valoró el juez.")}
            </p>
          </div>
          <a href="#revision-erae" className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-pitch px-4 text-sm font-bold text-on-accent hover:bg-pitch-soft">
            {t("Ir a la mesa de revisión")} <ArrowRight className="h-4 w-4 shrink-0" aria-hidden />
          </a>
        </div>
      </div>
      <TeacherPrompt section="balanza" />
    </section>
  )
}
