import { useEffect, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, PresentationControls } from '@react-three/drei'
import * as THREE from 'three'
import StudioEnv from './StudioEnv'
import DragInvalidate from './DragInvalidate'
import SceneLifecycle from './SceneLifecycle'
import type { Factor } from '../../data/caso'

const PIVOT_Y = 1.05
const ARM = 1.45
const HANG = 1.05

export type ScaleSceneProps = {
  factors: Factor[]
  active: ReadonlySet<string>
  tilt: number
  defenseCount: number
  running: boolean
  reduced: boolean
  onToggle: (id: string) => void
  onReady: () => void
  onFailure: () => void
}

const bronze = { color: '#B07A43', metalness: 0.85, roughness: 0.35 }

function Hanger({ children }: { children?: React.ReactNode }) {
  const rim = [0, (2 * Math.PI) / 3, (4 * Math.PI) / 3]
  return (
    <group>
      {rim.map((a) => {
        const end = new THREE.Vector3(Math.cos(a) * 0.68, -HANG, Math.sin(a) * 0.68)
        const mid = end.clone().multiplyScalar(0.5)
        const len = end.length()
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), end.clone().normalize())
        return (
          <mesh key={a} position={mid} quaternion={q}>
            <cylinderGeometry args={[0.008, 0.008, len, 6]} />
            <meshStandardMaterial color="#3C3F43" metalness={0.6} roughness={0.4} />
          </mesh>
        )
      })}
      <group position={[0, -HANG, 0]}>
        <mesh receiveShadow>
          <cylinderGeometry args={[0.78, 0.66, 0.07, 48]} />
          <meshStandardMaterial {...bronze} />
        </mesh>
        {children}
      </group>
    </group>
  )
}

/** Recuerda si el último gesto sobre el canvas fue un arrastre (para no confundirlo con un toque). */
function useDragGuard() {
  const el = useThree((s) => s.gl.domElement)
  const dragged = useRef(false)
  useEffect(() => {
    let x = 0
    let y = 0
    let down = false
    const onDown = (e: PointerEvent) => {
      down = true
      dragged.current = false
      x = e.clientX
      y = e.clientY
    }
    const onMove = (e: PointerEvent) => {
      if (down && Math.hypot(e.clientX - x, e.clientY - y) > 6) dragged.current = true
    }
    const onUp = () => {
      down = false
    }
    el.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    return () => {
      el.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }
  }, [el])
  return dragged
}

function FactorBlock({
  factor,
  x,
  on,
  reduced,
  onToggle,
  dragged,
}: {
  dragged: React.RefObject<boolean>
  factor: Factor
  x: number
  on: boolean
  reduced: boolean
  onToggle: () => void
}) {
  const ref = useRef<THREE.Group>(null)
  const h = factor.weight * 0.023
  const wrong = factor.kind === 'erroneo'
  const invalidate = useThree((s) => s.invalidate)
  useFrame((_, dt) => {
    const g = ref.current
    if (!g) return
    const target = on ? 1 : 0.0001
    const next = reduced ? target : THREE.MathUtils.damp(g.scale.y, target, 8, dt)
    g.scale.y = next
    if (Math.abs(next - target) > 0.002) invalidate()
  })
  return (
    <group position={[x, 0.035, 0]}>
      {/* huella siempre visible para poder volver a ponerla */}
      <mesh
        position={[0, h / 2, 0]}
        onClick={(e) => {
          e.stopPropagation()
          // si el gesto fue un arrastre para girar, no es un toque sobre el bloque
          if (dragged.current || e.delta > 6) return
          onToggle()
        }}
        onPointerOver={() => (document.body.style.cursor = 'pointer')}
        onPointerOut={() => (document.body.style.cursor = '')}
      >
        <boxGeometry args={[0.24, h, 0.24]} />
        <meshBasicMaterial color="#111214" wireframe transparent opacity={on ? 0 : 0.25} />
      </mesh>
      <group ref={ref}>
        <mesh position={[0, h / 2, 0]} castShadow>
          <boxGeometry args={[0.24, h, 0.24]} />
          <meshStandardMaterial
            color={wrong ? '#E2401E' : '#8F8577'}
            emissive={wrong ? '#C8102E' : '#000000'}
            emissiveIntensity={wrong ? 0.35 : 0}
            metalness={wrong ? 0.2 : 0.55}
            roughness={0.45}
          />
        </mesh>
      </group>
    </group>
  )
}

function Scale({ factors, active, tilt, defenseCount, reduced, onToggle }: Omit<ScaleSceneProps, 'running' | 'onReady' | 'onFailure'>) {
  const beam = useRef<THREE.Group>(null)
  const left = useRef<THREE.Group>(null)
  const right = useRef<THREE.Group>(null)
  const angle = useRef(reduced ? tilt : 0)
  const invalidate = useThree((s) => s.invalidate)
  const dragged = useDragGuard()

  useEffect(() => invalidate(), [tilt, active, reduced, invalidate])

  useFrame((_, dt) => {
    angle.current = reduced ? tilt : THREE.MathUtils.damp(angle.current, tilt, 3.2, dt)
    const a = angle.current
    if (beam.current) beam.current.rotation.z = a
    const c = Math.cos(a)
    const s = Math.sin(a)
    left.current?.position.set(-ARM * c, PIVOT_Y - ARM * s, 0)
    right.current?.position.set(ARM * c, PIVOT_Y + ARM * s, 0)
    if (!reduced && Math.abs(angle.current - tilt) > 0.0005) invalidate()
  })

  const spacing = 0.27
  const start = -((factors.length - 1) * spacing) / 2

  return (
    <group position={[0, -0.25, 0]}>
      {/* base y columna */}
      <mesh position={[0, -1.32, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[0.7, 0.85, 0.16, 48]} />
        <meshStandardMaterial color="#24262A" metalness={0.5} roughness={0.5} />
      </mesh>
      <mesh position={[0, -0.12, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.09, 2.35, 24]} />
        <meshStandardMaterial {...bronze} />
      </mesh>
      <mesh position={[0, PIVOT_Y + 0.12, 0]}>
        <sphereGeometry args={[0.1, 24, 16]} />
        <meshStandardMaterial {...bronze} />
      </mesh>

      {/* cruz de la balanza */}
      <group ref={beam} position={[0, PIVOT_Y, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.045, 0.045, ARM * 2 + 0.1, 16]} />
          <meshStandardMaterial {...bronze} />
        </mesh>
        {/* fiel / aguja, en verde lima como la línea del VAR */}
        <mesh position={[0, 0.32, 0]}>
          <boxGeometry args={[0.03, 0.6, 0.03]} />
          <meshStandardMaterial color="#D7F23A" emissive="#D7F23A" emissiveIntensity={0.6} />
        </mesh>
      </group>

      {/* platillo de la fiscalía: el puntaje y sus variables */}
      <group ref={left}>
        <Hanger>
          {factors.map((f, i) => (
            <FactorBlock
              key={f.id}
              factor={f}
              x={start + i * spacing}
              on={active.has(f.id)}
              reduced={reduced}
              dragged={dragged}
              onToggle={() => onToggle(f.id)}
            />
          ))}
        </Hanger>
      </group>

      {/* platillo de la defensa: hechos verificables */}
      <group ref={right}>
        <Hanger>
          {Array.from({ length: defenseCount }, (_, i) => (
            <mesh key={i} position={[0, 0.08 + i * 0.075, 0]} castShadow>
              <cylinderGeometry args={[0.42 - i * 0.04, 0.42 - i * 0.04, 0.06, 40]} />
              <meshStandardMaterial color={i % 2 ? '#F3F2EF' : '#D7F23A'} roughness={0.5} />
            </mesh>
          ))}
        </Hanger>
      </group>
    </group>
  )
}

/** Aleja la cámara en pantallas angostas para que entren los dos platillos. */
function FitCamera() {
  const camera = useThree((s) => s.camera)
  const aspect = useThree((s) => s.size.width / s.size.height)
  useEffect(() => {
    camera.position.z = aspect < 0.9 ? 8.6 : aspect < 1.2 ? 7.2 : 6.6
    camera.updateProjectionMatrix()
  }, [camera, aspect])
  return null
}

export default function ScaleScene({ running, reduced, onReady, onFailure, angle, ...rest }: ScaleSceneProps & { angle: number }) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      frameloop="demand"
      camera={{ position: [0, 0.4, 7], fov: 40 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
    >
      <SceneLifecycle onReady={onReady} onFailure={onFailure} />
      <FitCamera />
      <ambientLight intensity={0.5} />
      <directionalLight position={[3, 5, 4]} intensity={2} />
      <StudioEnv />
      <DragInvalidate />
      <PresentationControls global={false} snap={!reduced} damping={reduced ? 0 : 0.25} speed={1.2} polar={[-0.15, 0.25]} azimuth={[-0.6, 0.6]}>
        <group rotation-y={THREE.MathUtils.degToRad(angle)}>
          <Scale reduced={reduced || !running} {...rest} />
        </group>
      </PresentationControls>
      <ContactShadows position={[0, -1.65, 0]} opacity={0.3} scale={6} blur={2.4} far={3} resolution={256} />
    </Canvas>
  )
}
