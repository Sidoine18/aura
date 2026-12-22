import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { fx, calm } from './fx'

const SPOTS = [[1.6, -0.8], [2.3, 0.6], [3.2, -0.25], [3.9, 0.85], [4.7, 0.05]].map(([y, a]) => {
  const r = 2.45 * Math.pow(1 - (y - 0.8) / 5, 0.85) + 0.4
  return new THREE.Vector3(Math.sin(a) * r, y, Math.cos(a) * r)
})

export function Memories({ found, onPick }: { found: number[]; onPick: (i: number) => void }) {
  const group = useRef<THREE.Group>(null)
  useFrame(({ clock }) => group.current!.children.forEach((c, i) => {
    c.rotation.y = calm ? 0 : clock.elapsedTime * 0.6 + i
    c.scale.setScalar(found.includes(i) || calm ? 1 : 1 + Math.sin(clock.elapsedTime * 2.4 + i) * 0.14)
  }))
  return (
    <group ref={group}>
      {SPOTS.map((p, i) => (
        <group key={i} position={p}>
          <mesh scale={[0.14, 0.26, 0.14]}>
            <octahedronGeometry />
            <meshStandardMaterial color="#2a7fa8" emissive={found.includes(i) ? '#c9962f' : '#1d8fb5'} emissiveIntensity={0.7} metalness={0.7} roughness={0.08} flatShading />
          </mesh>
          {/* larger invisible target for fingers */}
          <mesh visible={false} onClick={e => { if (e.delta < 8) { e.stopPropagation(); onPick(i) } }}><sphereGeometry args={[0.34, 8, 8]} /></mesh>
        </group>
      ))}
    </group>
  )
}

const SKY = [[-3.6, 1.5], [-2.5, 4.8], [0, 6.4], [2.5, 4.8], [3.6, 1.5]].map(([x, y]) => new THREE.Vector3(x, y, -6))

export function Constellation({ found }: { found: number[] }) {
  const line = useRef<THREE.LineBasicMaterial>(null)
  const stars = useRef<THREE.Group>(null)
  const points = useMemo(() => Float32Array.from([0, 2, 4, 1, 3].flatMap((a, k, o) => [...SKY[a].toArray(), ...SKY[o[(k + 1) % 5]].toArray()])), [])
  useFrame(() => {
    line.current!.opacity = fx.boost * 0.7
    line.current!.visible = fx.boost > 0.05
    stars.current!.children.forEach((s, i) => s.scale.setScalar(Math.max(found.includes(i) ? 1 : 0, fx.boost * 1.5)))
  })
  return (
    <group>
      <group ref={stars}>
        {SKY.map((p, i) => <mesh key={i} position={p}><sphereGeometry args={[0.07, 10, 10]} /><meshBasicMaterial color={[3, 2.6, 1.8]} toneMapped={false} fog={false} /></mesh>)}
      </group>
      <lineSegments>
        <bufferGeometry><bufferAttribute attach="attributes-position" args={[points, 3]} /></bufferGeometry>
        <lineBasicMaterial ref={line} color="#73E8FF" blending={THREE.AdditiveBlending} depthWrite={false} transparent opacity={0} fog={false} />
      </lineSegments>
    </group>
  )
}
