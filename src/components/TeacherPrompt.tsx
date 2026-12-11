import { GraduationCap } from 'lucide-react'
import { useLocale } from '../i18n'
import { useTeacherMode } from '../teacher'

const prompts = {
  inicio: {
    es: ['¿En qué se parece revisar una jugada a revisar una decisión judicial? ¿Dónde deja de servir la comparación?', 'Antes de leer el caso, anoten dos similitudes y una diferencia. Retomen la lista después de la revisión ERAE.'],
    en: ['How is reviewing a play like reviewing a court decision? Where does the analogy stop working?', 'Before reading the case, write down two similarities and one difference. Revisit the list after the ERAE review.'],
  },
  prologo: {
    es: ['¿Qué información aporta cada repetición que no aporta el puntaje del juzgado?', 'En parejas, recorran los ángulos de cámara y enumeren qué pedirían para poder revisar el informe.'],
    en: ['What does each replay reveal that the score in the courtroom does not?', 'In pairs, go through the camera angles and list what you would ask for in order to review the report.'],
  },
  caso: {
    es: ['¿Qué argumentos de la fiscalía se sostienen aunque se retire el informe?', 'Antes de leer la resolución, asignen a tres grupos los roles de fiscalía, defensa y juzgado. Pidan a cada grupo que distinga hechos, inferencias y datos pendientes.'],
    en: ['Which of the prosecution’s arguments still stand if the report is removed?', 'Before reading the ruling, assign three groups the roles of prosecution, defense, and court. Ask each to distinguish facts, inferences, and missing information.'],
  },
  balanza: {
    es: ['¿Por qué corregir el registro no convierte las variables restantes en pruebas?', 'Comparen el puntaje completo, el puntaje sin el dato erróneo y la sustracción. En cada escenario, separen qué cambia en el número de qué cambia en el argumento.'],
    en: ['Why does correcting the record not turn the remaining variables into evidence?', 'Compare the full score, the score without the incorrect record, and the subtraction test. In each scenario, separate changes in the number from changes in the argument.'],
  },
  erae: {
    es: ['¿Qué verificaría cada dimensión del ERAE y quién podría hacerlo?', 'Completen una ficha en equipos. Por cada criterio marcado, indiquen qué dato lo respalda. Comparen los puntos que quedaron pendientes.'],
    en: ['What would each dimension of ERAE verify, and who could do it?', 'Complete a review sheet in groups. For every criterion you mark, identify the information that supports it. Compare what remains unverified.'],
  },
  glosario: {
    es: ['¿Qué diferencia hay entre un dato erróneo y una variable proxy?', 'Elijan dos términos y expliquen cómo aparecen en el caso de Mateo, sin leer la definición en voz alta.'],
    en: ['What is the difference between an incorrect record and a proxy variable?', 'Choose two terms and explain how they appear in Mateo’s case without reading the definitions aloud.'],
  },
  autoras: {
    es: ['¿Qué preguntas haría una persona especializada en derecho y qué preguntas haría una especialista en datos?', 'Armen una lista conjunta de la información que ambos perfiles necesitarían para revisar el informe.'],
    en: ['What would a legal specialist ask? What would a data specialist ask?', 'Together, list the information both specialists would need to review the report.'],
  },
} as const

export default function TeacherPrompt({ section }: { section: keyof typeof prompts }) {
  const active = useTeacherMode()
  const locale = useLocale()
  if (!active) return null
  const [question, activity] = prompts[section][locale]

  return (
    <aside className="mx-auto mt-6 max-w-6xl px-5 print:hidden" aria-label={locale === 'en' ? 'Classroom suggestions' : 'Sugerencias para el aula'}>
      <div className="rounded-xl border border-slate-700 border-l-4 border-l-pitch-deep bg-paper p-5">
        <p className="flex items-center gap-2 font-bold text-ink">
          <GraduationCap className="h-5 w-5" aria-hidden />
          {locale === 'en' ? 'Classroom suggestions' : 'Sugerencias para el aula'}
        </p>
        <p className="mt-2"><strong>{locale === 'en' ? 'Discuss:' : 'Para debatir:'}</strong> {question}</p>
        <p className="mt-2"><strong>{locale === 'en' ? 'Try:' : 'Actividad sugerida:'}</strong> {activity}</p>
      </div>
    </aside>
  )
}
