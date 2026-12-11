import { useTranslation } from '../i18n'
import type { Ref } from 'react'
import { Printer } from 'lucide-react'
import { pillars } from '../data/erae'

type Props = {
  headingRef: Ref<HTMLHeadingElement>
  isChecked: (id: string, index: number) => boolean
  complete: boolean
}

export default function ReviewSheet({ headingRef, isChecked, complete }: Props) {
  const t = useTranslation()
  const printSheet = () => {
    const root = document.documentElement
    root.classList.add('print-review-sheet')
    window.addEventListener('afterprint', () => root.classList.remove('print-review-sheet'), { once: true })
    window.print()
  }

  return (
    <article id="ficha-erae" aria-labelledby="ficha-erae-titulo" className="rounded-2xl border border-slate-700 bg-paper p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-wide text-slate-400">{t("El VAR de la Justicia · ERAE")}</p>
          <h3 id="ficha-erae-titulo" ref={headingRef} tabIndex={-1} className="mt-1 font-serif text-2xl font-bold text-ink">{t("Ficha de revisión")}</h3>
          <p className="mt-2 text-sm text-slate-300">
            {complete
              ? t("Marcaste todos los criterios. Eso permite examinar el puntaje, no reemplaza la valoración judicial ni justifica por sí solo una restricción.")
              : t("Quedan criterios sin verificar. La ficha te indica qué revisar antes de atribuirle valor al puntaje.")}
          </p>
        </div>
        <button type="button" onClick={printSheet} className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-700 px-4 text-sm font-semibold text-ink hover:bg-night print:hidden">
          <Printer className="h-4 w-4" aria-hidden /> {t("Imprimir o guardar PDF")}
        </button>
      </div>
      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        {pillars.map((pillar) => (
          <section key={pillar.id} className="rounded-xl border border-slate-700 p-4 print:break-inside-avoid">
            <h4 className="font-semibold text-ink">{t(pillar.title)}</h4>
            <ul className="mt-2 space-y-2 text-sm text-slate-300">
              {pillar.checks.map((criterion, index) => {
                const checked = isChecked(pillar.id, index)
                return (
                  <li key={t(criterion)}>
                    <span className={`font-semibold ${checked ? 'text-pitch-deep' : 'text-alert-soft'}`}>{checked ? t("Marcado") : t("Por verificar")}:</span>{' '}
                    {t(criterion)}
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </div>
      <p className="mt-4 text-xs text-slate-400">{t("Ejercicio académico. Esta ficha registra tus marcas, no una auditoría ni una decisión jurídica.")}</p>
    </article>
  )
}
