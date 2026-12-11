import { useEffect, useRef, useState } from 'react'
import { useTeacherMode } from '../teacher'

/** Respeta la preferencia del sistema de reducir el movimiento. */
export function useReducedMotion() {
  const teacher = useTeacherMode()
  const query = '(prefers-reduced-motion: reduce)'
  const [reduced, setReduced] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const onChange = () => setReduced(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return reduced || teacher
}

let webglCache: boolean | null = null
/** Detecta WebGL 2 una sola vez; si no hay, se muestran las versiones estáticas. */
export function hasWebGL() {
  if (webglCache !== null) return webglCache
  try {
    const canvas = document.createElement('canvas')
    // three.js solo usa WebGL 2; con WebGL 1 se quedan las versiones estáticas
    webglCache = !!canvas.getContext('webgl2')
  } catch {
    webglCache = false
  }
  return webglCache
}

/** Marca si un elemento está (o estuvo) cerca de la pantalla, para cargar y pausar escenas 3D. */
export function useInView<T extends Element>(rootMargin = '200px') {
  const ref = useRef<T>(null)
  const [inView, setInView] = useState(false)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting)
        if (entry.isIntersecting) setSeen(true)
      },
      { rootMargin },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [rootMargin])
  return { ref, inView, seen }
}
