import { useId, type ReactNode } from 'react'
import { glossary, type TermId } from '../data/glossary'
import { useLocale, useTranslation } from '../i18n'

export default function GlossaryTerm({ term, children }: { term: TermId; children?: ReactNode }) {
  const id = useId()
  const locale = useLocale()
  const t = useTranslation()
  const [name, definition] = glossary[term][locale]
  return (
    <>
      <button type="button" popoverTarget={id} className="min-h-6 min-w-6 font-semibold text-ink underline decoration-pitch-deep decoration-dotted underline-offset-4">
        {children ?? name}
      </button>
      <span id={id} popover="auto" role="group" aria-labelledby={`${id}-title`} className="glossary-popover rounded-xl border border-slate-700 bg-paper p-5 text-left font-sans font-normal normal-case tracking-normal text-ink shadow-xl print:hidden">
        <strong id={`${id}-title`} className="block text-base">{name}</strong>
        <span className="mt-2 block text-sm leading-relaxed">{definition}</span>
        <button type="button" popoverTarget={id} popoverTargetAction="hide" className="mt-3 min-h-[44px] rounded-md border border-slate-700 px-3 text-sm font-semibold">
          {t('Cerrar definición')}
        </button>
      </span>
    </>
  )
}
