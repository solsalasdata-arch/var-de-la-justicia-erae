import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows, PresentationControls } from '@react-three/drei'
import * as THREE from 'three'
import StudioEnv from './StudioEnv'
import DragInvalidate from './DragInvalidate'
import SceneLifecycle from './SceneLifecycle'

/**
 * Pelota de fútbol de bronce: los paneles salen de un icosaedro truncado
 * (12 pentágonos + 20 hexágonos) y se calculan por píxel en el shader,
 * así las costuras quedan nítidas sin texturas que descargar.
 */
function panelCenters() {
  const ico = new THREE.IcosahedronGeometry(1, 0)
  const pos = ico.attributes.position
  const pent: THREE.Vector3[] = []
  const hex: THREE.Vector3[] = []
  for (let i = 0; i < pos.count; i += 3) {
    const a = new THREE.Vector3().fromBufferAttribute(pos, i)
    const b = new THREE.Vector3().fromBufferAttribute(pos, i + 1)
    const c = new THREE.Vector3().fromBufferAttribute(pos, i + 2)
    hex.push(a.clone().add(b).add(c).normalize())
    for (const v of [a, b, c]) if (!pent.some((p) => p.distanceTo(v) < 1e-3)) pent.push(v.clone().normalize())
  }
  ico.dispose()
  return { pent, hex }
}

function useBallMaterial() {
  return useMemo(() => {
    const { pent, hex } = panelCenters()
    const mat = new THREE.MeshStandardMaterial({ color: '#C08A4E', metalness: 0.9, roughness: 0.3 })
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uPent = { value: pent }
      shader.uniforms.uHex = { value: hex }
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vObjN;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvObjN = normalize(position);')
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
varying vec3 vObjN;
uniform vec3 uPent[12];
uniform vec3 uHex[20];`,
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
vec3 n = normalize(vObjN);
float d1 = 10.0; float d2 = 10.0; float isPent = 0.0;
for (int i = 0; i < 12; i++) { float d = 1.0 - dot(n, uPent[i]); if (d < d1) { d2 = d1; d1 = d; isPent = 1.0; } else if (d < d2) { d2 = d; } }
for (int i = 0; i < 20; i++) { float d = 1.0 - dot(n, uHex[i]); if (d < d1) { d2 = d1; d1 = d; isPent = 0.0; } else if (d < d2) { d2 = d; } }
float gap = d2 - d1;
float w = fwidth(gap);
float seam = 1.0 - smoothstep(0.006, 0.006 + w * 1.5, gap);
vec3 panel = mix(diffuseColor.rgb, vec3(0.20, 0.12, 0.07), isPent);
diffuseColor.rgb = mix(panel, vec3(0.08, 0.05, 0.03), seam);`,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.75, seam);',
        )
    }
    return mat
  }, [])
}

function Ball({ spin }: { spin: boolean }) {
  const ref = useRef<THREE.Mesh>(null)
  const material = useBallMaterial()
  useFrame((_, dt) => {
    if (spin && ref.current) {
      ref.current.rotation.y += dt * 0.35
      ref.current.rotation.x = Math.sin(performance.now() / 2400) * 0.12
    }
  })
  return (
    <mesh ref={ref} material={material} rotation={[0.35, 0.6, 0]}>
      <sphereGeometry args={[1, 96, 64]} />
    </mesh>
  )
}

type Props = { active: boolean; reduced: boolean; angle: number; onReady: () => void; onFailure: () => void }

export default function BallScene({ active, reduced, angle, onReady, onFailure }: Props) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      frameloop={active && !reduced ? 'always' : 'demand'}
      camera={{ position: [0, 0, 3.9], fov: 38 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
    >
      <SceneLifecycle onReady={onReady} onFailure={onFailure} />
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 4, 5]} intensity={2.2} />
      <directionalLight position={[-4, -1, 2]} intensity={0.6} color="#D7F23A" />
      <StudioEnv />
      <DragInvalidate />
      <PresentationControls
        global={false}
        cursor
        snap={!reduced}
        damping={reduced ? 0 : 0.25}
        speed={1.4}
        polar={[-0.5, 0.5]}
        azimuth={[-Infinity, Infinity]}
      >
        <group rotation-y={THREE.MathUtils.degToRad(angle)}>
          <Ball spin={active && !reduced && angle === 0} />
        </group>
      </PresentationControls>
      <ContactShadows position={[0, -1.15, 0]} opacity={0.35} scale={4} blur={2.6} far={2} frames={1} />
    </Canvas>
  )
}
