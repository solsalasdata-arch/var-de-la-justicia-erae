export const glossary = {
  var: {
    es: ['VAR', 'Asistencia arbitral por video. Permite revisar jugadas previstas por el reglamento sin reemplazar la decisión final del árbitro. El sitio usa esa revisión como metáfora.'],
    en: ['VAR', 'Video assistant referee. Video supports review of incidents covered by the rules without replacing the referee’s final decision. This site uses that review as a metaphor.'],
    pt: ["VAR","Árbitro assistente de vídeo. O vídeo ajuda a revisar lances previstos nas regras sem substituir a decisão final do árbitro. O site usa essa revisão como metáfora."],
  },
  erae: {
    es: ['ERAE', 'Estándar de Revisabilidad Algorítmica Efectiva, propuesto en la monografía. Examina si un puntaje puede revisarse en tres planos: técnico, procesal y judicial.'],
    en: ['ERAE', 'The Effective Algorithmic Reviewability Standard proposed in the monograph (ERAE in Spanish). It examines whether a score can be reviewed on technical, procedural, and judicial grounds.'],
    pt: ["ERAE","Padrão de Revisabilidade Algorítmica Efetiva proposto na monografia. Examina se uma pontuação pode ser revista em três planos: técnico, processual e judicial."],
  },
  score: {
    es: ['Puntaje algorítmico', 'Resultado numérico calculado por un modelo a partir de datos de entrada. Su significado depende de qué se diseñó para medir y de cómo se validó; no equivale a una prueba de conducta.'],
    en: ['Algorithmic score', 'A numeric output a model calculates from input data. Its meaning depends on what it was designed to measure and how it was validated; it is not evidence of conduct.'],
    pt: ["Pontuação algorítmica","Resultado numérico calculado por um modelo a partir de dados de entrada. Seu significado depende do que foi projetado para medir e de como foi validado; não é prova de conduta."],
  },
  proxy: {
    es: ['Variable proxy', 'Dato usado como indicador indirecto de algo que no se mide directamente. Puede recoger patrones sociales ajenos a la conducta que se quiere examinar.'],
    en: ['Proxy variable', 'A data point used as an indirect indicator of something that is not measured directly. It can capture social patterns unrelated to the conduct under examination.'],
    pt: ["Variável proxy","Dado usado como indicador indireto de algo que não se mede diretamente. Pode refletir padrões sociais alheios à conduta examinada."],
  },
  subtraction: {
    es: ['Prueba de sustracción argumental', 'Ejercicio propuesto en la monografía: retirar el resultado algorítmico del razonamiento y examinar si quedan razones fácticas y jurídicas independientes.'],
    en: ['Argument subtraction test', 'An exercise proposed in the monograph: remove the algorithmic result from the reasoning and examine whether independent factual and legal grounds remain.'],
    pt: ["Teste de subtração argumentativa","Exercício proposto na monografia: retirar o resultado algorítmico do raciocínio e verificar se restam fundamentos fáticos e jurídicos independentes."],
  },
  dueProcess: {
    es: ['Debido proceso', 'Garantías que protegen la participación y la defensa en un procedimiento. En este caso, importa que la defensa pueda conocer y cuestionar lo que se invoca en su contra.'],
    en: ['Due process', 'Safeguards that protect participation and the right to defend oneself in a proceeding. In this case, that means being able to see and challenge what is used against the defense.'],
    pt: ["Devido processo","Garantias que protegem a participação e a defesa em um procedimento. Neste caso, importa que a defesa possa conhecer e contestar o que se invoca contra ela."],
  },
  detention: {
    es: ['Prisión preventiva', 'Privación cautelar de la libertad durante el proceso, antes de una condena. No es una pena anticipada y exige fundamentos procesales concretos.'],
    en: ['Pretrial detention', 'A precautionary deprivation of liberty during proceedings, before conviction. It is not advance punishment and requires concrete procedural grounds.'],
    pt: ["Prisão preventiva","Privação cautelar da liberdade durante o processo, antes da condenação. Não é pena antecipada e exige fundamentos processuais concretos."],
  },
  validation: {
    es: ['Validación local', 'Evaluación del desempeño de un modelo en la población y las condiciones en las que se lo quiere utilizar. El desempeño en otro contexto no basta para presumir su validez.'],
    en: ['Local validation', 'Assessment of a model’s performance in the population and conditions where it is intended to be used. Performance elsewhere does not establish local validity.'],
    pt: ["Validação local","Avaliação do desempenho de um modelo na população e nas condições em que se pretende usá-lo. O desempenho em outro contexto não comprova sua validade local."],
undefined
  },
} as const

export type TermId = keyof typeof glossary
