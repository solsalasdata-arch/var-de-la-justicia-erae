import { useLocale, useTranslation } from '../i18n'
import TeacherPrompt from './TeacherPrompt'
import GlossaryTerm from './GlossaryTerm'
import RotationControls from './RotationControls'
import { lazy, Suspense, useCallback, useState } from 'react'
import { ArrowRight, ArrowUpRight, Move3d, Radio, Trophy } from 'lucide-react'
import SceneBoundary from './three/SceneBoundary'
import { hasWebGL, useInView, useReducedMotion } from '../hooks/useMediaFlags'
import { pillars } from '../data/erae'
import { formatScore, fullScore, scoreFactors } from '../data/caso'

const base = import.meta.env.BASE_URL
const BallScene = lazy(() => import('./three/BallScene'))

/** Pelota 3D de bronce; mientras carga (o sin WebGL) se ve la ilustración estática. */
function Ball3D() {
  const t = useTranslation()
  const reduced = useReducedMotion()
  const { ref, inView } = useInView<HTMLDivElement>('0px')
  const [scene, setScene] = useState<'static' | 'loading' | 'ready' | 'failed'>('static')
  const [angle, setAngle] = useState(0)
  const [manuallyRotated, setManuallyRotated] = useState(false)
  const onReady = useCallback(() => setScene((current) => current === 'loading' ? 'ready' : current), [])
  const onFailure = useCallback(() => setScene('failed'), [])
  const ready = scene === 'ready'
  const loadScene = () => {
    if (scene === 'static') setScene(hasWebGL() ? 'loading' : 'failed')
    else if (ready) {
      setScene('static')
      setAngle(0)
      setManuallyRotated(false)
    }
  }
  return (
    <>
      <div ref={ref} className="relative aspect-[500/560]">
        <img
          src={`${base}balon-bronce.svg`}
          alt=""
          width={500}
          height={560}
          className={`relative h-auto w-full drop-shadow-[0_30px_40px_rgba(17,18,20,0.25)] transition-opacity duration-500 ${ready ? 'opacity-0' : 'opacity-100'}`}
        />
        {(scene === 'loading' || ready) && (
          <div className={`absolute inset-0 touch-pan-y transition-opacity duration-700 ${ready ? 'opacity-100' : 'opacity-0'}`}>
            <SceneBoundary fallback={null} onFailure={onFailure}>
              <Suspense fallback={null}>
                <BallScene active={inView} reduced={reduced} angle={angle} spin={inView && !reduced && !manuallyRotated} onReady={onReady} onFailure={onFailure} />
              </Suspense>
            </SceneBoundary>
          </div>
        )}
        {ready && (
          <p className="pointer-events-none absolute bottom-[16%] left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white px-3 py-1 text-[11px] text-ink">
            {t("Arrastrá para revisar la jugada")}
          </p>
        )}
        <button
          type="button"
          onClick={loadScene}
          aria-disabled={scene === 'loading' || scene === 'failed'}
          className="absolute bottom-[5%] left-1/2 z-10 flex min-h-11 -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-white px-3 py-1 text-xs font-semibold text-ink"
        >
          <Move3d className="h-3.5 w-3.5" aria-hidden />
          {ready ? t("Volver a la imagen") : scene === 'loading' ? t("Cargando pelota 3D…") : scene === 'failed' ? t("Pelota 3D no disponible") : t("Ver pelota en 3D")}
        </button>
        <span role="status" className="sr-only">{ready ? t("Pelota 3D lista.") : scene === 'failed' ? t("Se muestra la imagen estática.") : ''}</span>
      </div>
      <div className="min-h-11">
        {ready && (
          <RotationControls left="Girar pelota a la izquierda" right="Girar pelota a la derecha" angle={angle}
            onRotate={(direction) => {
              setManuallyRotated(true)
              setAngle((current) => (current + direction * 90) % 360)
            }} />
        )}
      </div>
    </>
  )
}

const maxWeight = Math.max(...scoreFactors.map((f) => f.weight))

function ScoreChart() {
  const t = useTranslation()
  const locale = useLocale()
  return (
    <div className="frost rounded-3xl p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-ink">{t("Desglose del puntaje de Mateo")}</p>
        <span className="rounded-full border border-slate-700 bg-white/70 px-2.5 py-1 font-mono text-xs font-semibold text-ink">
          {formatScore(fullScore.total, locale)}
        </span>
      </div>
      <div className="mt-4">
        <ul
          className="flex h-40 items-end justify-between gap-2.5"
          aria-label={t("Peso de cada variable en el puntaje (centésimos)")}
        >
          {scoreFactors.map((f) => (
            <li key={f.id} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
              <span className="sr-only">
                {t(f.label)}: {f.weight} {t("centésimos")}
                {f.kind === 'erroneo' ? ` (${t('Dato erróneo').toLowerCase()})` : ''}
              </span>
              <span aria-hidden className="font-mono text-[10px] font-semibold text-slate-300">
                {f.weight}
              </span>
              <div
                aria-hidden
                className={`w-full max-w-[22px] rounded-t-md ${
                  f.kind === 'erroneo'
                    ? 'bg-gradient-to-b from-kick to-alert'
                    : 'bg-gradient-to-b from-[#B9B5AE] to-[#4A443E]'
                }`}
                style={{ height: `${(f.weight / maxWeight) * 74}%` }}
              />
              <span aria-hidden className="text-[10px] text-slate-400">
                {t(f.shortLabel)}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export default function Hero() {
  const t = useTranslation()
  return (
    <section id="inicio" className="tv-floodlights relative overflow-hidden pb-16 pt-28 lg:pb-10 lg:pt-32">
      <div className="relative mx-auto max-w-6xl px-5 lg:min-h-[640px]">
        {/* Titular */}
        <div className="relative z-10 max-w-2xl">
          <h1 className="tv-rise headline-gradient font-serif text-[clamp(2.9rem,7.4vw,6rem)] font-semibold uppercase leading-[0.92] tracking-[-0.035em]">
            {t("El VAR")}
            <br />
            {t("de la Justicia")}
          </h1>
          <p className="tv-rise mt-6 max-w-[330px] text-[15px] leading-relaxed text-slate-400 [animation-delay:80ms]">
            <span className="font-semibold text-slate-200">{t("¿Quién arbitra cuando el algoritmo decide?")}</span>{' '}
            {t("Inteligencia artificial, evaluación de riesgo y el Estándar de Revisabilidad Algorítmica Efectiva")} (<GlossaryTerm term="erae" />) {t("en el proceso penal.")}
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <a
              href="#erae"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-kick px-6 py-3.5 text-sm font-semibold text-ink shadow-[0_12px_30px_-12px_rgba(242,100,30,0.8)] transition-colors hover:bg-kick-soft"
            >
              {t("Explorar el Estándar ERAE")} <ArrowRight className="h-4 w-4" aria-hidden />
            </a>
            <a
              href="#caso"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white bg-white/80 px-6 py-3.5 text-sm font-semibold text-ink shadow-sm transition-colors hover:bg-white"
            >
              <Radio className="h-4 w-4 text-alert" aria-hidden /> {t("Seguir el caso Mateo")}
            </a>
          </div>
        </div>

        {/* Imagen central: la pelota como estatua, bajo revisión VAR */}
        <div className="relative mx-auto mt-10 w-[min(88vw,460px)] lg:absolute lg:left-[54%] lg:top-[-12px] lg:mt-0 lg:w-[500px] lg:-translate-x-1/2">
          <figure
            className="relative"
            aria-label={t("Pelota de fútbol de bronce bajo revisión VAR")}
          >
            <Ball3D />
            {/* encuadre VAR */}
            <div aria-hidden className="pointer-events-none absolute inset-x-[6%] top-[2%] h-[84%]">
              <span className="absolute left-0 top-0 h-8 w-8 border-l-2 border-t-2 border-ink/70" />
              <span className="absolute right-0 top-0 h-8 w-8 border-r-2 border-t-2 border-ink/70" />
              <span className="absolute bottom-0 left-0 h-8 w-8 border-b-2 border-l-2 border-ink/70" />
              <span className="absolute bottom-0 right-0 h-8 w-8 border-b-2 border-r-2 border-ink/70" />
              <span className="absolute inset-y-[-6%] left-[63%] w-[3px] rounded-full bg-pitch shadow-[0_0_14px_rgba(215,242,58,0.9)]" />
            </div>
            <figcaption className="absolute left-[4%] top-[-4%] flex items-center gap-2 rounded-full bg-ink px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-white">
              <span className="tv-pulse h-2 w-2 rounded-full bg-alert" aria-hidden /> {t("Revisión VAR · 90:00")}
            </figcaption>
          </figure>
        </div>

        {/* Dato destacado */}
        <div className="tv-rise mt-8 max-w-[220px] [animation-delay:300ms] lg:absolute lg:right-5 lg:top-2 lg:mt-0">
          <p className="font-serif text-6xl font-light tracking-tight text-ink">{fullScore.wrongShare}%</p>
          <div className="mt-3 flex items-center gap-2">
            <div className="flex -space-x-2">
              {pillars.map((p) => {
                const Icon = p.icon
                return (
                  <span
                    key={p.id}
                    title={t(p.title)}
                    className="grid h-9 w-9 place-items-center rounded-full border-2 border-white bg-[#D9D6D0] text-ink"
                  >
                    <Icon className="h-4 w-4" aria-hidden />
                  </span>
                )
              })}
            </div>
            <a
              href="#caso"
              aria-label={t("Seguir el caso Mateo")}
              className="grid h-9 w-9 place-items-center rounded-full bg-white text-ink shadow-sm transition-colors hover:bg-pitch"
            >
              <ArrowUpRight className="h-4 w-4" aria-hidden />
            </a>
          </div>
          <p className="mt-3 text-sm leading-snug text-slate-400">
            {t("del puntaje ficticio de Mateo sale de un registro policial que no es suyo.")}
          </p>
        </div>

        {/* Gráfico flotante */}
        <div className="tv-rise mt-6 [animation-delay:420ms] lg:absolute lg:bottom-6 lg:right-5 lg:mt-0 lg:w-[330px]">
          <ScoreChart />
        </div>

        {/* Tarjeta inferior izquierda */}
        <div className="tv-rise mt-6 flex items-end gap-4 [animation-delay:500ms] lg:absolute lg:bottom-6 lg:left-5 lg:mt-0">
          <div className="relative grid h-28 w-36 shrink-0 place-items-center overflow-hidden rounded-2xl bg-gradient-to-b from-[#3B8A47] to-[#1F5A2A]">
            <svg viewBox="0 0 144 112" className="absolute inset-0 h-full w-full text-white/30" aria-hidden>
              <rect x="6" y="6" width="132" height="100" fill="none" stroke="currentColor" />
              <line x1="72" y1="6" x2="72" y2="106" stroke="currentColor" />
              <circle cx="72" cy="56" r="18" fill="none" stroke="currentColor" />
              <rect x="108" y="30" width="30" height="52" fill="none" stroke="currentColor" />
            </svg>
            <span className="absolute inset-y-0 left-[62%] w-0.5 bg-pitch" aria-hidden />
            <a
              href="#prologo"
              aria-label={t("Ir al prólogo")}
              className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-white text-ink"
            >
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </a>
          </div>
          <div>
            <p className="font-serif text-xl font-semibold uppercase leading-tight tracking-tight text-ink">
              {t("Revisar antes")}
              <br />
              <span className="text-slate-300">{t("de decidir")}</span>
            </p>
            <a
              href="#prologo"
              className="mt-3 inline-block text-xs font-semibold uppercase tracking-wider text-ink underline underline-offset-4"
            >
              {t("Empezar la previa")}
            </a>
          </div>
        </div>

        {/* Píldora del premio */}
        <div className="mt-6 flex justify-center lg:absolute lg:bottom-6 lg:left-[46%] lg:mt-0 lg:-translate-x-1/2">
          <p className="frost tv-rise flex w-fit items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-semibold text-slate-200 [animation-delay:560ms]">
            <Trophy className="h-4 w-4 text-kick" aria-hidden /> {t("1.er Premio")}
            <span className="lg:hidden xl:inline">{t("Monografías · IA en la Justicia,")}</span>
            <span className="hidden lg:inline xl:hidden">·</span> Tucumán 2026
          </p>
        </div>
      </div>
      <TeacherPrompt section="inicio" />
    </section>
  )
}
