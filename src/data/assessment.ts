export const questions = [
  {
    prompt: "¿Qué reveló la revisión técnica del caso de Mateo?",
    options: ["Un registro policial que no le pertenecía.", "Una condena previa de Mateo.", "Una validación para la población local."],
    answer: 0,
    feedback: "El registro ajeno aportaba parte del puntaje ficticio. Corregirlo permite separar un error de datos de los demás problemas del informe.",
  },
  {
    prompt: "¿Qué intenta estimar el modelo del ejemplo?",
    options: ["El riesgo de fuga.", "La reincidencia.", "La obstrucción del proceso."],
    answer: 1,
    feedback: "El modelo del ejemplo estima reincidencia. Su puntaje no demuestra fuga ni entorpecimiento.",
  },
  {
    prompt: "¿Qué se quita en la prueba de sustracción argumental?",
    options: ["Los hechos verificables de la defensa.", "Todas las pruebas del expediente.", "El resultado algorítmico del razonamiento."],
    answer: 2,
    feedback: "La prueba pregunta si aún quedan fundamentos fácticos y jurídicos independientes cuando se deja de lado ese resultado.",
  },
  {
    prompt: "Tras quitar el puntaje, ¿qué queda del pedido de la fiscalía en el caso ficticio?",
    options: ["La gravedad abstracta del hecho, sin evidencia autónoma de riesgo procesal.", "Evidencia de que Mateo podría fugarse.", "Evidencia de manipulación de pruebas."],
    answer: 0,
    feedback: "En el caso ficticio no quedan fundamentos autónomos de fuga o entorpecimiento. Una predicción no reemplaza esa evidencia.",
  },
  {
    prompt: "¿Qué revisa la dimensión procesal del ERAE?",
    options: ["Si la defensa pudo cuestionar el resultado antes de la decisión.", "Qué peso dio el juez al resultado.", "Qué margen de error tiene el modelo."],
    answer: 0,
    feedback: "La revisión procesal exige una oportunidad real de cuestionar el resultado. El margen de error corresponde a la revisión técnica y la valoración independiente a la judicial.",
  },
  {
    prompt: "Si se verifican las tres dimensiones del ERAE, ¿quién decide?",
    options: ["El proveedor de la herramienta.", "El juez, con fundamentos propios.", "El modelo, según su puntaje."],
    answer: 1,
    feedback: "El resultado revisado puede ser ponderado, pero no sustituye la valoración ni la decisión judicial.",
  },
]
