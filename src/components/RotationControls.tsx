import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useTranslation } from '../i18n'

type Props = {
  left: string
  right: string
  angle: number
  onRotate: (direction: number) => void
}

export default function RotationControls({ left, right, angle, onRotate }: Props) {
  const t = useTranslation()
  const formatted = angle < 0 ? `−${Math.abs(angle)}` : angle
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <button type="button" aria-label={t(left)} onClick={() => onRotate(-1)} className="pointer-events-auto grid h-11 w-11 place-items-center rounded-full bg-white text-ink">
        <ArrowLeft className="h-4 w-4" aria-hidden />
      </button>
      <output className="rounded-full bg-white px-3 py-1 text-xs text-ink">{t("Ángulo: {0}°", formatted)}</output>
      <button type="button" aria-label={t(right)} onClick={() => onRotate(1)} className="pointer-events-auto grid h-11 w-11 place-items-center rounded-full bg-white text-ink">
        <ArrowRight className="h-4 w-4" aria-hidden />
      </button>
    </div>
  )
}
