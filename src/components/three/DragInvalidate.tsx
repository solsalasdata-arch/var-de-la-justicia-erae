import { useEffect } from 'react'
import { useThree } from '@react-three/fiber'

/**
 * Con el bucle "a demanda" (movimiento reducido o escena fuera de foco) nadie pide
 * fotogramas mientras se arrastra: esto los pide durante el gesto y un instante después.
 */
export default function DragInvalidate() {
  const invalidate = useThree((s) => s.invalidate)
  const el = useThree((s) => s.gl.domElement)
  useEffect(() => {
    let down = false
    let raf = 0
    const settle = (until: number) => {
      invalidate()
      if (performance.now() < until) raf = requestAnimationFrame(() => settle(until))
    }
    const onDown = () => {
      down = true
      invalidate()
    }
    const onMove = () => down && invalidate()
    const onUp = () => {
      if (!down) return
      down = false
      cancelAnimationFrame(raf)
      settle(performance.now() + 900)
    }
    el.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    return () => {
      cancelAnimationFrame(raf)
      el.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
    }
  }, [el, invalidate])
  return null
}
