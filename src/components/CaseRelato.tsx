import { useLocale, useTranslation } from '../i18n'
import TeacherPrompt from './TeacherPrompt'
import GlossaryTerm from './GlossaryTerm'
import type { ReactNode } from 'react'
import {
  AlertOctagon,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  CloudRain,
  FastForward,
  FileSearch,
  Flag,
  Gavel,
  HelpCircle,
  Megaphone,
  Pause,
  Play,
  RotateCcw,
  Siren,
  SkipForward,
  ToggleLeft,
  type LucideIcon,
} from 'lucide-react'
import SectionHeader from './SectionHeader'
import { defenseFacts, formatScore, fullScore, mateoProfile, prosecutionGrounds, scoreFactors, technicalGaps } from '../data/caso'
import { useCasePlayback } from '../hooks/useCasePlayback'

type Tone = 'pitch' | 'var' | 'alert' | 'slate'
type MatchPlay = { id: string; minute: string; tone: Tone; label: string; title: string; icon: LucideIcon }

const plays: MatchPlay[] = [
  { id: 'inicio', minute: "0'", tone: 'slate', label: 'Arranca', title: 'Mateo entra a la cancha', icon: Flag },
  { id: 'score', minute: "14'", tone: 'alert', label: 'Alerta', title: 'El algoritmo marca {0} / 1,00 — riesgo elevado', icon: Siren },
  { id: 'fiscal', minute: "27'", tone: 'alert', label: 'Pedido', title: 'La fiscalía pide prisión preventiva', icon: Megaphone },
  { id: 'defensa', minute: "38'", tone: 'var', label: 'VAR', title: 'La defensa pide revisar la jugada', icon: FileSearch },
  { id: 'auditoria', minute: "45'", tone: 'var', label: 'Revisión técnica', title: 'Se abre la caja negra', icon: FileSearch },
  { id: 'sustraccion', minute: "60'", tone: 'var', label: 'Revisión procesal', title: 'Prueba de sustracción argumental', icon: ToggleLeft },
  { id: 'resolucion', minute: "90+2'", tone: 'pitch', label: 'Decisión humana', title: 'El juez rechaza la prisión preventiva', icon: Gavel },
  { id: 'final', minute: 'Final', tone: 'slate', label: 'Final', title: 'Mateo sigue el proceso en libertad', icon: CloudRain },
]

const chip: Record<Tone, string> = {
  pitch: 'bg-pitch text-on-accent',
  var: 'bg-var text-ink',
  alert: 'bg-alert text-on-alert',
  slate: 'bg-slate-700 text-ink',
}

const indexOf = (id: string) => plays.findIndex((p) => p.id === id)

export default function CaseRelato() {
  const t = useTranslation()
  const locale = useLocale()
  const displayedScore = formatScore(fullScore.total, locale)
  const { shown, mode, subtracted, fullRes, primaryControl, finished, playing, dispatch } = useCasePlayback(plays.length)
  const reached = (id: string) => shown > indexOf(id)
  const status = finished ? t("Final") : playing ? t("En vivo") : mode === 'paused' ? t("En pausa") : t("Listo para empezar")

  const requested = reached('fiscal')
  const verdict = !requested
    ? t("Sin pedido de la fiscalía")
    : subtracted
      ? t("Queda la gravedad abstracta del hecho, sin pruebas fácticas autónomas de fuga o entorpecimiento.")
      : t("La fiscalía invoca un puntaje simulado; no acredita por sí solo un peligro procesal.")
  const current = plays[shown - 1]

  const bodies: Record<string, ReactNode> = {
    inicio: (
      <>
        <p>
          {t("Durante años corrió por una cancha de tierra con la camiseta de un club de inferiores. No llegó a primera: se lesionó, trabajó de repartidor, volvió al barrio. Nunca tuvo una causa penal.")}
        </p>
        <div className="relative mt-5 rounded-lg bg-white p-5 text-ink shadow-[0_12px_32px_rgba(0,0,0,0.12)]">
          <span className="font-tv absolute -top-3 right-4 rotate-2 rounded-sm border-2 border-alert bg-white px-2 py-0.5 text-xs font-bold uppercase text-alert-ink">
            {t("Caso hipotético")}
          </span>
          <p className="font-mono text-xs text-slate-400">{t("Expte. N° 0089/26 · Juzgado de Garantías")}</p>
          <p className="mt-1 font-semibold">{t("Ministerio Público Fiscal c/ Mateo s/ medidas de coerción")}</p>
          <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3">
            {mateoProfile.map(({ k, v }) => (
              <div key={t(k)} className="border-t border-slate-300 pt-2">
                <dt className="text-xs text-slate-400">{t(k)}</dt>
                <dd className="text-sm font-medium">{t(v)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </>
    ),
    score: (
      <p>
        {t("Durante la investigación, un sistema de IA lo clasifica como persona de")}{' '}
        <strong className="text-alert-soft">{t("riesgo elevado")}</strong>{t(". Nadie le explicó cómo se calculó ese número. No hay repetición en cámara lenta, ni explicación de variables, ni margen de error.")}
      </p>
    ),
    fiscal: (
      <p>
        {t("El fiscal pide")} <GlossaryTerm term="detention">{t("prisión preventiva")}</GlossaryTerm>{t(": dice que el algoritmo “refuerza” el peligro procesal. La defensa objeta. El juez duda.")}
      </p>
    ),
    defensa: (
      <p>
        {t("La defensa solicita conocer qué datos, variables y versión del modelo produjeron el")}{' '}
        <GlossaryTerm term="score">{t('puntaje algorítmico')}</GlossaryTerm>{' '}
        <span className="font-mono text-alert-soft">{displayedScore}</span>{t(". Como en la cancha, la jugada se frena para revisarla desde todos los ángulos.")}
      </p>
    ),
    auditoria: (
      <div className="space-y-4">
        <div className="flex items-end gap-4">
          <p className="font-mono text-6xl font-bold leading-none tabular-nums text-alert-soft">{fullScore.wrongShare}%</p>
          <p className="pb-1 text-base leading-snug text-slate-100">{t("del puntaje sale de un registro policial que no es de Mateo.")}</p>
        </div>
        <div className="flex h-4 overflow-hidden rounded-full bg-night" aria-hidden>
          {scoreFactors.map((f) => (
            <div
              key={f.id}
              style={{ width: `${(f.weight / fullScore.total) * 100}%` }}
              className={`h-full border-r-2 border-night ${f.kind === 'erroneo' ? 'bg-alert' : 'bg-var'}`}
            />
          ))}
        </div>
        <ul className="divide-y divide-slate-800">
          {scoreFactors.map((f) => (
            <li key={f.id} className="flex items-start gap-3 py-2.5">
              {f.kind === 'erroneo' ? (
                <AlertOctagon className="mt-0.5 h-4 w-4 shrink-0 text-alert-soft" aria-hidden />
              ) : (
                <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-var-soft" aria-hidden />
              )}
              <div className="flex-1">
                <p className="text-sm font-semibold text-ink">
                  {t(f.label)}{' '}
                  <span className={`font-tv ml-1 rounded-sm px-1.5 py-0.5 text-xs font-bold uppercase ${f.kind === 'erroneo' ? 'bg-alert text-on-alert' : 'bg-var text-ink'}`}>
                    {f.kind === 'erroneo' ? t("Dato erróneo") : <GlossaryTerm term="proxy" />}
                  </span>
                </p>
                <p className="text-sm text-slate-300">{t(f.detail)}</p>
              </div>
              <span className="font-mono text-sm font-bold tabular-nums text-slate-200">+{formatScore(f.weight, locale)}</span>
            </li>
          ))}
        </ul>
        <dl className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
          {technicalGaps.map(({ k, v }) => (
            <div key={t(k)} className="border-t border-slate-800 pt-2">
              <dt className="font-tv text-base font-bold uppercase tracking-wide text-alert-soft">{t(k)}</dt>
              <dd className="text-sm text-slate-200">{t(v)}</dd>
            </div>
          ))}
        </dl>
        <p>
          <strong className="text-ink">{t("Hallazgo:")}</strong> {t("el puntaje combina un registro que no pertenece a Mateo con condiciones sociales que funcionan como aproximaciones indirectas. Un sistema penal debe juzgar")}{' '}
          <em>{t("conductas probadas, no semejanzas calculadas")}</em>.
        </p>
      </div>
    ),
    sustraccion: (
      <div className="space-y-5">
        <blockquote className="rounded-lg bg-white px-4 py-3 font-serif text-lg italic leading-snug text-ink">
          {t("“Si se elimina el resultado algorítmico del razonamiento judicial, ¿subsisten fundamentos fácticos y jurídicos independientes?”")}
        </blockquote>
        <div className="flex items-center justify-between gap-4 rounded-lg border border-slate-700 bg-night/60 p-4">
          <span>
            <span id="switch-label" className="block text-sm font-semibold text-ink">
              {t("Sustraer puntaje algorítmico del expediente")}
            </span>
            <span className="block text-xs text-slate-400">{t("Retira el informe IA del razonamiento de la fiscalía")}</span>
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={subtracted}
            aria-labelledby="switch-label"
            onClick={() => dispatch('subtract')}
            className={`relative h-8 w-14 shrink-0 rounded-full border transition-colors ${subtracted ? 'border-pitch bg-pitch' : 'border-slate-500 bg-slate-800'}`}
          >
            <span className={`absolute top-1 h-6 w-6 rounded-full bg-white transition-[left] duration-200 ${subtracted ? 'left-7' : 'left-1'}`} />
          </button>
        </div>
        <ul className="space-y-2">
          {prosecutionGrounds.map((g) => {
            const removed = subtracted && g.algorithmic
            return (
              <li
                key={t(g.label, displayedScore)}
                className={`flex items-center justify-between gap-3 border-b border-slate-800 pb-2 text-sm ${removed ? 'text-slate-400 line-through' : 'text-slate-200'}`}
              >
                <span>{t(g.label, displayedScore)}</span>
                {removed && <span className="shrink-0 text-xs no-underline">{t("Retirado")}</span>}
              </li>
            )
          })}
        </ul>
        <div className="grid grid-cols-2 gap-3">
          {[t("Peligro de fuga"), t("Entorpecimiento")].map((k) => (
            <div key={t(k)} className="rounded-lg bg-night/60 p-3 text-center">
              <p className="font-tv text-base font-bold uppercase tracking-wide text-slate-300">{t(k)}</p>
              <p className={`font-mono text-3xl font-bold ${subtracted ? 'text-alert-soft' : 'text-slate-400'}`}>
                {subtracted ? '0' : '?'}
              </p>
              <p className="text-xs text-slate-400">{t("pruebas fácticas autónomas")}</p>
            </div>
          ))}
        </div>
        {subtracted && (
          <div className="tv-rise">
            <p className="mb-2 text-sm font-semibold text-pitch-deep">{t("Lo que sí consta en el expediente")}</p>
            <ul className="grid gap-1.5 text-sm text-slate-200 sm:grid-cols-2">
              {defenseFacts.map((f) => (
                <li key={t(f)} className="flex gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-pitch-deep" aria-hidden /> {t(f)}
                </li>
              ))}
            </ul>
            <p className="mt-3">
              {t("Retirado el puntaje, desaparecen las razones para restringir la libertad: indicio serio de que la decisión habría sido")} <strong className="text-ink">{t("delegada materialmente")}</strong> {t("en la herramienta.")}
            </p>
          </div>
        )}
      </div>
    ),
    resolucion: (
      <div className="space-y-4">
        <p>{t("Minuto noventa y dos. El juez pide un cuarto intermedio. Cuando vuelve, no dice que el algoritmo miente: dice algo más preciso.")}</p>
        <div className="relative rounded-lg bg-white p-5 text-ink shadow-[0_12px_32px_rgba(0,0,0,0.12)]">
          <span className="font-tv absolute -top-3 right-4 rotate-2 rounded-sm border-2 border-alert bg-white px-2 py-0.5 text-xs font-bold uppercase text-alert-ink">
            {t("Caso hipotético")}
          </span>
          <p className="font-mono text-xs text-slate-400">{t("Extracto de la resolución · Audiencia de medidas de coerción")}</p>
          <p className="font-tv text-lg font-extrabold uppercase tracking-wide">{t("Resuelvo")}</p>
          <p className="mt-1 text-lg font-semibold"><mark className="bg-pitch px-1 text-on-accent">{t("I. RECHAZAR el pedido de prisión preventiva.")}</mark> {t("Mateo continuará el proceso en libertad.")}</p>
          <p className="mt-1">{t("II. Excluir el informe algorítmico como fundamento de la medida de coerción.")}</p>
        </div>
        <button
          type="button"
          aria-expanded={fullRes}
          aria-controls="resolucion-completa"
          onClick={() => dispatch('resolution')}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-pitch-deep hover:text-pitch-deep"
        >
          {fullRes ? t("Ocultar fundamentos") : t("Leer los fundamentos de la resolución")}
          <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${fullRes ? 'rotate-180' : ''}`} aria-hidden />
        </button>
        <div id="resolucion-completa" hidden={!fullRes} className="space-y-4 font-serif text-[15px] leading-relaxed text-slate-100">
          <p>
            <span className="font-tv text-base font-bold uppercase tracking-wide text-slate-300">{t("Y vistos:")} </span>
            {t("el pedido de prisión preventiva formulado por la fiscalía respecto de Mateo, de 23 años, sustentado en un informe automatizado que lo clasifica con un puntaje de")} {displayedScore} {t("/ 1,00.")}
          </p>
          <div>
            <p className="font-tv mb-2 text-base font-bold uppercase tracking-wide text-slate-300">{t("Y considerando:")}</p>
            <ol className="list-decimal space-y-2 pl-5 marker:font-mono marker:text-pitch-deep">
              <li>
                {t("Que rige el")} <strong>{t("principio de inocencia")}</strong> {t("(art. 18 CN; art. 8.2 CADH, art. 75 inc. 22 CN): la prisión preventiva es excepcional, exige razones procesales concretas, necesidad y proporcionalidad, y no puede operar como pena anticipada (Corte IDH,")} <em>Bayarri vs. Argentina</em>).
              </li>
              <li>
                {t("Que conforme al")} <strong>{t("derecho penal de acto")}</strong> {t("(art. 19 CN) la coerción no puede fundarse en condiciones de vida, domicilio, escolaridad o entorno del imputado.")}
              </li>
              <li>
                {t("Que el informe no satisface el")} <strong>{t("Estándar de Revisabilidad Algorítmica Efectiva")}</strong>{t(": contiene un registro policial que no corresponde al imputado, emplea variables territoriales y sociales cuya pertinencia no fue explicada, carece de validación local y fue diseñado para estimar reincidencia, no peligro de fuga ni de entorpecimiento.")}
              </li>
              <li>
                {t("Que aplicada la")} <strong>{t("prueba de sustracción argumental")}</strong>{t(", no subsisten elementos fácticos autónomos que acrediten los peligros procesales invocados.")}
              </li>
              <li>
                {t("Que una predicción no es una prueba; que un perfil no es un hecho; que la libertad no puede depender de un número que nadie puede explicar.")}
              </li>
            </ol>
          </div>
        </div>
      </div>
    ),
    final: (
      <>
        <p className="font-serif text-lg italic text-slate-100">
          {t("Mateo sale del juzgado bajo la lluvia. En la vereda, un nene juega a la pelota contra una pared. Mateo hace una gambeta imaginaria y sigue caminando. Su futuro permanece abierto.")}
        </p>
        <a href="#balanza" className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-pitch px-3 font-semibold text-on-accent hover:bg-pitch-soft">
          {t("Probar qué pasa al quitar variables")} <ArrowRight className="h-4 w-4 shrink-0" aria-hidden />
        </a>
      </>
    ),
  }

  return (
    <section id="caso" className="relative border-t border-slate-800 py-24">
      <div className="mx-auto max-w-6xl px-5">
        <SectionHeader
          chapter={t("En vivo")}
          tone="alert"
          title={t("Una estadística puede convertirse en una celda")}
          intro={t('Caso hipotético, dinámicas reales. El {0} es un puntaje inventado para el relato: no mide el peligro procesal ni la suficiencia de un pedido de prisión preventiva.', displayedScore)}
        />

        <div role="group" aria-label={t("Controles del relato")} className="sticky top-[72px] z-30 mb-6 flex flex-wrap gap-1 rounded-xl border border-slate-700 bg-paper p-2">
          <button
            ref={primaryControl}
            type="button"
            onClick={() => dispatch('primary')}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-ink px-3 text-sm font-semibold text-inverse hover:bg-slate-200"
          >
            {finished ? <RotateCcw className="h-4 w-4" aria-hidden /> : playing ? <Pause className="h-4 w-4" aria-hidden /> : <Play className="h-4 w-4" aria-hidden />}
            {finished ? t("Repetir el partido") : playing ? t("Pausar") : mode === 'ready' ? t("Iniciar relato") : t("Reanudar")}
          </button>
          {!finished && (
            <>
              <button type="button" onClick={() => dispatch('next')} className="inline-flex min-h-[44px] items-center gap-2 rounded-lg px-3 text-sm font-semibold text-ink hover:bg-slate-800">
                <SkipForward className="h-4 w-4" aria-hidden /> {t("Siguiente jugada")}
              </button>
              <button type="button" onClick={() => dispatch('all')} className="inline-flex min-h-[44px] items-center gap-2 rounded-lg px-3 text-sm font-semibold text-ink hover:bg-slate-800">
                <FastForward className="h-4 w-4" aria-hidden /> {t("Ver todo")}
              </button>
            </>
          )}
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
          {/* Compact live bar (mobile) */}
          <div className="-mx-5 flex items-center gap-3 border-y border-slate-700 bg-paper/95 px-5 py-2.5 lg:hidden">
            <span className="font-tv flex items-center gap-1.5 rounded-sm bg-alert px-2 py-0.5 text-sm font-bold uppercase text-on-alert">
              {status}
            </span>
            <span className="font-mono text-base font-bold tabular-nums text-ink">{t(current.minute)}</span>
            <span className="min-w-0 flex-1 text-xs text-slate-300">
              {!requested ? t("Sin pedido fiscal") : subtracted ? t("Sin el informe IA") : t("Con el informe IA")}
            </span>
          </div>

          {/* Live scoreboard */}
          <aside className="hidden h-fit overflow-hidden rounded-xl border-2 border-slate-700 bg-paper lg:sticky lg:top-36 lg:block">
            <div className="font-tv flex items-center justify-between bg-alert px-4 py-2 text-lg font-bold uppercase tracking-wider text-on-alert">
              <span className="flex items-center gap-2">
                {status} {t("· Sala VAR")}
              </span>
              <span className="font-mono text-base tabular-nums">{t(current.minute)}</span>
            </div>

            <div className="border-b border-slate-800 px-5 py-4">
              <p className="font-serif text-2xl font-semibold text-ink">Mateo</p>
              <p className="text-sm text-slate-400">{t("Imputado · 23 años · sin antecedentes")}</p>
            </div>

            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
              <span className="font-tv text-lg font-bold uppercase tracking-wide text-slate-300">{t("Informe IA simulado")}</span>
              <span
                className={`font-mono text-2xl font-bold tabular-nums ${
                  subtracted ? 'text-slate-400 line-through decoration-alert decoration-2' : reached('score') ? 'text-alert-soft' : 'text-slate-400'
                }`}
              >
                {reached('score') ? `${displayedScore} ${t('/ 1,00')}` : '— / —'}
              </span>
            </div>

            <div className="px-5 py-4" aria-live="polite">
              <p className="font-tv text-lg font-bold uppercase tracking-wide text-slate-300">{t("Argumento de la fiscalía")}</p>
              <p className={`mt-2 text-sm font-semibold ${!requested ? 'text-slate-400' : subtracted ? 'text-alert-soft' : 'text-var-soft'}`}>
                {verdict}
              </p>
            </div>

          </aside>

          {/* Minute-by-minute feed */}
          <ol className="relative space-y-4 [&_button]:scroll-mt-32" aria-label={t("Relato minuto a minuto")}>
            {plays.slice(0, shown).map((p) => {
              const Icon = p.icon
              return (
                <li key={p.id} className="tv-rise grid grid-cols-[3.75rem_minmax(0,1fr)] gap-3 sm:grid-cols-[4.5rem_minmax(0,1fr)] sm:gap-4">
                  <div className="pt-1 text-right">
                    <span className="font-mono text-lg font-bold tabular-nums text-ink sm:text-xl">{t(p.minute)}</span>
                  </div>
                  <article className="rounded-xl border border-slate-800 bg-slate-850/70 p-4 sm:p-5">
                    <header className="flex flex-wrap items-center gap-x-3 gap-y-2">
                      <span className={`font-tv inline-flex items-center gap-1.5 rounded-sm px-2 py-0.5 text-sm font-bold uppercase tracking-wide ${chip[p.tone]}`}>
                        <Icon className="h-3.5 w-3.5" aria-hidden /> {t(p.label)}
                      </span>
                      <h3 className="font-tv text-xl font-bold uppercase leading-tight tracking-wide text-ink sm:text-2xl">{p.id === 'sustraccion' ? <GlossaryTerm term="subtraction" /> : t(p.title, displayedScore)}</h3>
                    </header>
                    <div className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-[15px]">{bodies[p.id]}</div>
                  </article>
                </li>
              )
            })}
            {!finished && (
              <li className="grid grid-cols-[3.75rem_minmax(0,1fr)] gap-3 sm:grid-cols-[4.5rem_minmax(0,1fr)] sm:gap-4">
                <span />
                <p className="flex items-center gap-2 rounded-xl border border-dashed border-slate-700 px-4 py-3 text-sm text-slate-400">
                  <span className={`h-2 w-2 rounded-full bg-var ${playing ? 'tv-pulse' : ''}`} />
                  {playing ? t("Se viene la próxima jugada…") : mode === 'ready' ? t("Elegí cómo seguir el relato.") : t("Relato en pausa")}
                </p>
              </li>
            )}
          </ol>
        </div>

        <p className="mx-auto mt-8 max-w-3xl text-center text-sm text-slate-400">
          {t("Caso hipotético con fines académicos. El desglose del puntaje y la resolución son ilustrativos y reconstruyen la aplicación del ERAE propuesta en la monografía.")}
        </p>
      </div>
      <TeacherPrompt section="caso" />
    </section>
  )
}
