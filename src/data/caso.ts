import type { Locale } from '../i18n'

export type Factor = {
  id: string
  label: string
  shortLabel: string
  detail: string
  weight: number
  kind: 'erroneo' | 'proxy'
}

export const mateoProfile = [
  { k: 'Edad', v: '23 años' },
  { k: 'Domicilio', v: 'Barrio del conurbano bonaerense' },
  { k: 'Trayectoria', v: 'Ex jugador de inferiores, lesión de rodilla' },
  { k: 'Trabajo', v: 'Repartidor' },
  { k: 'Antecedentes', v: 'Ninguna causa penal' },
  { k: 'Condenas', v: 'Ninguna' },
]

// Desglose ilustrativo del caso hipotético de la monografía.
export const scoreFactors: Factor[] = [
  {
    id: 'registro',
    label: 'Registro policial previo',
    shortLabel: 'Registro',
    detail: 'Un antecedente cargado en la base que no corresponde a Mateo: fue atribuido por error a su legajo.',
    weight: 31,
    kind: 'erroneo',
  },
  {
    id: 'territorio',
    label: 'Código postal / territorio',
    shortLabel: 'Territorio',
    detail: 'Mayor presencia policial en el barrio genera más detenciones, que realimentan el modelo.',
    weight: 22,
    kind: 'proxy',
  },
  {
    id: 'educacion',
    label: 'Nivel educativo',
    shortLabel: 'Educación',
    detail: 'Una condición social convertida en variable matemática, sin vínculo con un hecho concreto.',
    weight: 14,
    kind: 'proxy',
  },
  {
    id: 'entorno',
    label: 'Entorno y contactos',
    shortLabel: 'Entorno',
    detail: 'Amistades, llamadas y lugares que frecuenta (incluida la cancha de los domingos).',
    weight: 12,
    kind: 'proxy',
  },
  {
    id: 'trabajo',
    label: 'Situación laboral informal',
    shortLabel: 'Trabajo',
    detail: 'Trabajo de reparto sin registración, leído como “inestabilidad”.',
    weight: 10,
    kind: 'proxy',
  },
]

export const formatScore = (hundredths: number, locale: Locale = 'es') => {
  const score = (hundredths / 100).toFixed(2)
  return locale === 'en' ? score : score.replace('.', ',')
}

export function summarizeScore(factors: readonly Factor[]) {
  const total = factors.reduce((sum, f) => sum + f.weight, 0)
  const wrong = factors.reduce((sum, f) => sum + (f.kind === 'erroneo' ? f.weight : 0), 0)
  return { total, wrongShare: total ? Math.round(wrong * 100 / total) : 0 }
}

export const fullScore = summarizeScore(scoreFactors)
export const displayedScore = formatScore(fullScore.total)

export const technicalGaps = [
  { k: 'Validación local', v: 'Ausente: el modelo no fue validado para la población donde se aplica' },
  { k: 'Versión del modelo', v: 'No informada' },
  { k: 'Margen de error', v: 'No informado' },
  { k: 'Finalidad del modelo', v: 'Estima reincidencia, no peligro de fuga ni entorpecimiento' },
]

export const prosecutionGrounds = [
  { label: 'Puntaje algorítmico {0} “refuerza” el peligro procesal', algorithmic: true },
  { label: 'Gravedad abstracta del hecho investigado', algorithmic: false },
]

export const defenseFacts = [
  'Domicilio fijo y conocido en su barrio',
  'Trabajo estable como repartidor',
  'Sin causas penales ni condenas previas',
  'Sin indicios de contacto con testigos ni de alteración de prueba',
]
