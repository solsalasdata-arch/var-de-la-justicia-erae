import { GraduationCap } from 'lucide-react'
import { useLocale, useTranslation } from '../i18n'
import { useTeacherMode } from '../teacher'

const prompts = {
  inicio: {
    es: ['¿En qué se parece revisar una jugada a revisar una decisión judicial? ¿Dónde deja de servir la comparación?', 'Antes de leer el caso, anoten dos similitudes y una diferencia. Retomen la lista después de la revisión ERAE.'],
    en: ['How is reviewing a play like reviewing a court decision? Where does the analogy stop working?', 'Before reading the case, write down two similarities and one difference. Revisit the list after the ERAE review.'],
    pt: ["Em que revisar uma jogada se parece com revisar uma decisão judicial? Onde a comparação deixa de funcionar?","Antes de ler o caso, anotem duas semelhanças e uma diferença. Retomem a lista depois da revisão ERAE."],
  },
  prologo: {
    es: ['¿Qué información aporta cada repetición que no aporta el puntaje del juzgado?', 'En parejas, recorran los ángulos de cámara y enumeren qué pedirían para poder revisar el informe.'],
    en: ['What does each replay reveal that the score in the courtroom does not?', 'In pairs, go through the camera angles and list what you would ask for in order to review the report.'],
    pt: ["O que cada replay revela que a pontuação no tribunal não revela?","Em duplas, explorem os ângulos da câmera e listem o que pediriam para revisar o relatório."],
  },
  caso: {
    es: ['¿Qué argumentos de la fiscalía se sostienen aunque se retire el informe?', 'Antes de leer la resolución, asignen a tres grupos los roles de fiscalía, defensa y juzgado. Pidan a cada grupo que distinga hechos, inferencias y datos pendientes.'],
    en: ['Which of the prosecution’s arguments still stand if the report is removed?', 'Before reading the ruling, assign three groups the roles of prosecution, defense, and court. Ask each to distinguish facts, inferences, and missing information.'],
    pt: ["Quais argumentos da acusação se sustentam sem o relatório?","Antes de ler a decisão, atribuam a três grupos os papéis de acusação, defesa e juízo. Peçam que distingam fatos, inferências e informações faltantes."],
  },
  balanza: {
    es: ['¿Por qué corregir el registro no convierte las variables restantes en pruebas?', 'Comparen el puntaje completo, el puntaje sin el dato erróneo y la sustracción. En cada escenario, separen qué cambia en el número de qué cambia en el argumento.'],
    en: ['Why does correcting the record not turn the remaining variables into evidence?', 'Compare the full score, the score without the incorrect record, and the subtraction test. In each scenario, separate changes in the number from changes in the argument.'],
    pt: ["Por que corrigir o registro não transforma as demais variáveis em provas?","Comparem a pontuação completa, a pontuação sem o registro incorreto e a subtração. Em cada cenário, separem o que muda no número do que muda no argumento."],
  },
  erae: {
    es: ['¿Qué verificaría cada dimensión del ERAE y quién podría hacerlo?', 'Completen una ficha en equipos. Por cada criterio marcado, indiquen qué dato lo respalda. Comparen los puntos que quedaron pendientes.'],
    en: ['What would each dimension of ERAE verify, and who could do it?', 'Complete a review sheet in groups. For every criterion you mark, identify the information that supports it. Compare what remains unverified.'],
    pt: ["O que cada dimensão do ERAE verificaria e quem poderia fazer isso?","Preencham uma ficha em grupos. Para cada critério marcado, indiquem o dado que o sustenta. Comparem os pontos ainda não verificados."],
  },
  autoevaluacion: {
    es: ['¿Qué parte de la revisión usaron para justificar cada respuesta?', 'Comparen sus respuestas en parejas y señalen el pasaje del caso o del ERAE que las sustenta.'],
    en: ['Which part of the review did you use to justify each answer?', 'Compare answers in pairs and point to the passage in the case or ERAE that supports them.'],
    pt: ['Que parte da revisão vocês usaram para justificar cada resposta?', 'Comparem as respostas em duplas e indiquem a passagem do caso ou do ERAE que as sustenta.'],
  },
  glosario: {
    es: ['¿Qué diferencia hay entre un dato erróneo y una variable proxy?', 'Elijan dos términos y expliquen cómo aparecen en el caso de Mateo, sin leer la definición en voz alta.'],
    en: ['What is the difference between an incorrect record and a proxy variable?', 'Choose two terms and explain how they appear in Mateo’s case without reading the definitions aloud.'],
    pt: ["Qual é a diferença entre um registro incorreto e uma variável proxy?","Escolham dois termos e expliquem como aparecem no caso de Mateo, sem ler as definições em voz alta."],
  },
  autoras: {
    es: ['¿Qué preguntas haría una persona especializada en derecho y qué preguntas haría una especialista en datos?', 'Armen una lista conjunta de la información que ambos perfiles necesitarían para revisar el informe.'],
    en: ['What would a legal specialist ask? What would a data specialist ask?', 'Together, list the information both specialists would need to review the report.'],
    pt: ['O que perguntaria uma pessoa especialista em direito? E uma especialista em dados?', 'Montem uma lista conjunta das informações de que ambos os perfis precisariam para revisar o relatório.'],
  },
} as const

export default function TeacherPrompt({ section }: { section: keyof typeof prompts }) {
  const active = useTeacherMode()
  const locale = useLocale()
  const t = useTranslation()
  if (!active) return null
  const [question, activity] = prompts[section][locale]

  return (
    <aside className="mx-auto mt-6 max-w-6xl px-5 print:hidden" aria-label={t('Sugerencias para el aula')}>
      <div className="rounded-xl border border-slate-700 border-l-4 border-l-pitch-deep bg-paper p-5">
        <p className="flex items-center gap-2 font-bold text-ink">
          <GraduationCap className="h-5 w-5" aria-hidden />
          {t('Sugerencias para el aula')}
        </p>
        <p className="mt-2"><strong>{t('Para debatir:')}</strong> {question}</p>
        <p className="mt-2"><strong>{t('Actividad sugerida:')}</strong> {activity}</p>
      </div>
    </aside>
  )
}
