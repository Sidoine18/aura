import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

// Seeded random: the same tree on every visit
function rng(seed: number) { return () => ((seed = (seed * 16807) % 2147483647) / 2147483647) }
type Item = { p: THREE.Vector3; q: THREE.Quaternion; s: number; c: string }
const UP = new THREE.Vector3(0, 1, 0)

function build() {
  const r = rng(2026), sprigs: Item[] = [], baubles: Item[] = [], crystals: Item[] = [], bulbs: Item[] = []
  const greens = ['#0B4938', '#0f5c45', '#12705a', '#083a30']
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)]
  const item = (p: THREE.Vector3, s: number, c: string, dir = UP): Item =>
    ({ p, s, c, q: new THREE.Quaternion().setFromUnitVectors(UP, dir.clone().normalize()) })
  const N = 190
  for (let i = 0; i < N; i++) {
    const t = i / N, a = i * 2.39996 + r() * 0.3
    const len = (2.45 * Math.pow(1 - t, 0.85) + 0.2) * (0.78 + r() * 0.32)
    const y = 0.8 + t * 5 + (r() - 0.5) * 0.2
    const at = (u: number) => new THREE.Vector3(Math.cos(a) * len * u, y - u * len * 0.38 + u * u * len * 0.22, Math.sin(a) * len * u)
    const steps = Math.ceil(len * 5) + 2
    for (let k = 1; k <= steps; k++) {
      const u = k / steps
      for (const side of k === steps ? [0] : [-1, 1]) {
        const b = a + side * 0.9
        sprigs.push(item(at(u), 0.75 + r() * 0.35, pick(greens), new THREE.Vector3(Math.cos(b), 0.1 + r() * 0.4, Math.sin(b))))
      }
    }
    const tip = at(1.06)
    if (i % 5 === 0) baubles.push(item(tip.add(new THREE.Vector3(0, -0.14, 0)), 0.09 + (1 - t) * 0.07, pick(['#73E8FF', '#8C75FF', '#F5D78E', '#F5FAFF'])))
    else if (i % 11 === 3) crystals.push(item(tip.add(new THREE.Vector3(0, -0.2, 0)), 0.09, '#cdf6ff'))
  }
  const M = 240
  for (let i = 0; i < M; i++) {
    const t = i / M, a = t * Math.PI * 14, rad = 2.3 * Math.pow(1 - t, 0.85) + 0.22
    const y = 0.55 + t * 5.2 + Math.sin(a * 4) * 0.05
    bulbs.push(item(new THREE.Vector3(Math.cos(a) * rad, y, Math.sin(a) * rad), 0.032, i % 9 === 0 ? '#73E8FF' : i % 13 === 0 ? '#8C75FF' : '#F5D78E'))
  }
  return { sprigs, baubles, crystals, bulbs }
}

// One sprig: a short cluster of thin needles around the local Y axis
function sprigGeometry() {
  const r = rng(7), v: number[] = []
  for (let i = 0; i < 34; i++) {
    const y = (i / 34) * 0.36, a = i * 2.4, l = 0.11 + r() * 0.07
    v.push(-0.012, y, 0, 0.012, y, 0, Math.cos(a) * l, y + 0.09, Math.sin(a) * l)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3))
  g.computeVertexNormals()
  return g
}

function Instances({ items, geometry, meshRef, children }: { items: Item[]; geometry: THREE.BufferGeometry; meshRef?: React.RefObject<THREE.InstancedMesh | null>; children: React.ReactNode }) {
  const own = useRef<THREE.InstancedMesh>(null)
  const ref = meshRef ?? own
  useLayoutEffect(() => {
    const m = ref.current!, mat = new THREE.Matrix4(), col = new THREE.Color()
    items.forEach((it, i) => {
      m.setMatrixAt(i, mat.compose(it.p, it.q, new THREE.Vector3().setScalar(it.s)))
      m.setColorAt(i, col.set(it.c))
    })
    m.instanceMatrix.needsUpdate = true
    m.instanceColor!.needsUpdate = true
    m.computeBoundingSphere()
  }, [items, ref])
  return <instancedMesh ref={ref} args={[geometry, undefined, items.length]}>{children}</instancedMesh>
}

function starGeometry() {
  const s = new THREE.Shape()
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + Math.PI / 2, d = i % 2 ? 0.14 : i % 4 ? 0.28 : 0.52
    s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * d, Math.sin(a) * d)
  }
  return new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelThickness: 0.05, bevelSize: 0.03, bevelSegments: 2 }).center()
}

export function Tree({ lights }: { lights: boolean }) {
  const data = useMemo(build, [])
  const geo = useMemo(() => ({ sprig: sprigGeometry(), ball: new THREE.SphereGeometry(1, 20, 16), gem: new THREE.OctahedronGeometry(1).scale(0.8, 1.7, 0.8), bulb: new THREE.SphereGeometry(1, 8, 8), star: starGeometry() }), [])
  const halo = useMemo(() => {
    const c = document.createElement('canvas'); c.width = c.height = 128
    const x = c.getContext('2d')!, g = x.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, '#F5D78Ecc'); g.addColorStop(1, '#F5D78E00')
    x.fillStyle = g; x.fillRect(0, 0, 128, 128)
    return new THREE.CanvasTexture(c)
  }, [])
  const bulbs = useRef<THREE.InstancedMesh>(null)
  const star = useRef<THREE.Group>(null)
  const col = useMemo(() => new THREE.Color(), [])
  const calm = useMemo(() => matchMedia('(prefers-reduced-motion: reduce)').matches, [])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    // The awakening: the garland lights from the base upwards in 2.5 s
    const reveal = calm ? 1 : t / 2.5
    data.bulbs.forEach((b, i) => {
      const on = lights && i / data.bulbs.length <= reveal
      const glow = calm ? 1.6 : 1.5 + Math.sin(t * 1.4 + i * 1.7) * 0.5
      bulbs.current!.setColorAt(i, col.set(b.c).multiplyScalar(on ? glow : 0.12))
    })
    bulbs.current!.instanceColor!.needsUpdate = true
    star.current!.scale.setScalar(calm ? 1 : Math.min(1, Math.max(0, t - 2)) * (1 + Math.sin(t * 2) * 0.03))
  })

  return (
    <group>
      <mesh position={[0, 2.9, 0]}><cylinderGeometry args={[0.03, 0.24, 5.8, 10]} /><meshStandardMaterial color="#2b1d18" roughness={1} /></mesh>
      <Instances items={data.sprigs} geometry={geo.sprig}><meshStandardMaterial side={THREE.DoubleSide} roughness={0.75} emissive="#04241b" /></Instances>
      <Instances items={data.baubles} geometry={geo.ball}><meshPhysicalMaterial metalness={0.65} roughness={0.08} clearcoat={1} envMapIntensity={1.8} /></Instances>
      <Instances items={data.crystals} geometry={geo.gem}><meshPhysicalMaterial transparent opacity={0.7} roughness={0.03} metalness={0.3} flatShading envMapIntensity={3} /></Instances>
      <Instances items={data.bulbs} geometry={geo.bulb} meshRef={bulbs}><meshBasicMaterial toneMapped={false} /></Instances>
      <group position={[0, 6.35, 0]}>
        <group ref={star}>
          <mesh geometry={geo.star}><meshStandardMaterial color="#F5D78E" emissive="#F5D78E" emissiveIntensity={1.3} metalness={0.6} roughness={0.25} /></mesh>
          <sprite scale={2}><spriteMaterial map={halo} blending={THREE.AdditiveBlending} depthWrite={false} /></sprite>
        </group>
      </group>
    </group>
  )
}
