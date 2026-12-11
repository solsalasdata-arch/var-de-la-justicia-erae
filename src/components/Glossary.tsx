import { glossary } from '../data/glossary'
import { useLocale } from '../i18n'
import SectionHeader from './SectionHeader'
import TeacherPrompt from './TeacherPrompt'

export default function Glossary() {
  const locale = useLocale()
  return (
    <section id="glosario" className="border-t border-slate-800 py-24">
      <div className="mx-auto max-w-6xl px-5">
        <SectionHeader
          chapter={locale === 'en' ? 'Terms' : 'Términos'}
          title={locale === 'en' ? 'Glossary' : 'Glosario'}
          intro={locale === 'en' ? 'Open a term for a short legal or technical definition.' : 'Abrí un término para leer una definición jurídica o técnica breve.'}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          {Object.values(glossary).map(entry => {
            const [name, definition] = entry[locale]
            return (
              <details key={name} className="rounded-xl border border-slate-700 bg-paper px-5">
                <summary className="cursor-pointer py-4 font-semibold text-ink">{name}</summary>
                <p className="pb-4 leading-relaxed">{definition}</p>
              </details>
            )
          })}
        </div>
      </div>
      <TeacherPrompt section="glosario" />
    </section>
  )
}
