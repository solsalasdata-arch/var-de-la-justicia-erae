import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'

export default function SceneLifecycle({ onReady, onFailure }: { onReady: () => void; onFailure: () => void }) {
  const canvas = useThree((state) => state.gl.domElement)
  const readyFrame = useRef<number | null>(null)

  useFrame(() => {
    if (readyFrame.current === null) readyFrame.current = requestAnimationFrame(onReady)
  })

  useEffect(() => {
    canvas.addEventListener('webglcontextlost', onFailure)
    return () => {
      canvas.removeEventListener('webglcontextlost', onFailure)
      if (readyFrame.current !== null) cancelAnimationFrame(readyFrame.current)
      readyFrame.current = null
    }
  }, [canvas, onFailure])

  return null
}
