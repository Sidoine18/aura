import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { fx, U, calm } from './fx'
import { chime } from './audio'

// Seeded random: the same tree on every visit
function rng(seed: number) { return () => ((seed = (seed * 16807) % 2147483647) / 2147483647) }
type Item = { p: THREE.Vector3; q: THREE.Quaternion; s: number; c: string }
const UP = new THREE.Vector3(0, 1, 0)

function build() {
  const r = rng(2026), sprigs: Item[] = [], baubles: Item[] = [], crystals: Item[] = [], bulbs: Item[] = [], golds: Item[] = []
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
        sprigs.push(item(at(u), 0.75 + r() * 0.35, k === steps ? '#2f9478' : pick(greens), new THREE.Vector3(Math.cos(b), 0.1 + r() * 0.4, Math.sin(b))))
      }
    }
    if (i % 8 === 2) golds.push(item(at(0.92).add(new THREE.Vector3(0, 0.1, 0)), 0.2, '#F5D78E'))
    const tip = at(1.06)
    if (i % 5 === 0) baubles.push(item(tip.add(new THREE.Vector3(0, -0.14, 0)), 0.09 + (1 - t) * 0.07, pick(['#73E8FF', '#8C75FF', '#F5D78E', '#F5FAFF'])))
    else if (i % 7 === 3) crystals.push(item(tip.add(new THREE.Vector3(0, -0.2, 0)), 0.09, '#cdf6ff'))
  }
  const M = 240
  for (let i = 0; i < M; i++) {
    const t = i / M, a = t * Math.PI * 14, rad = 2.3 * Math.pow(1 - t, 0.85) + 0.22
    const y = 0.55 + t * 5.2 + Math.sin(a * 4) * 0.05
    bulbs.push(item(new THREE.Vector3(Math.cos(a) * rad, y, Math.sin(a) * rad), 0.032, i % 9 === 0 ? '#73E8FF' : i % 13 === 0 ? '#8C75FF' : '#F5D78E'))
  }
  return { sprigs, baubles, crystals, bulbs, golds }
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

function Instances({ items, geometry, meshRef, onPick, children }: { onPick?: (id: number) => void; items: Item[]; geometry: THREE.BufferGeometry; meshRef?: React.RefObject<THREE.InstancedMesh | null>; children: React.ReactNode }) {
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
  return <instancedMesh ref={ref} args={[geometry, undefined, items.length]}
    onClick={onPick && (e => { if (e.delta < 6 && e.instanceId !== undefined) { e.stopPropagation(); onPick(e.instanceId) } })}>{children}</instancedMesh>
}

// Veins of light run through the needles themselves
function energize(shader: THREE.WebGLProgramParametersWithUniforms) {
  Object.assign(shader.uniforms, U)
  shader.vertexShader = 'varying vec3 vTree;\n' + shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\nvTree = (instanceMatrix * vec4(position, 1.)).xyz;')
  shader.fragmentShader = 'uniform float uTime, uWave, uBoost, uAge; uniform vec3 uTouch; varying vec3 vTree;\n' + shader.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
    float h = vTree.y / 6.2;
    float lit = smoothstep(h - .04, h + .04, uWave);
    float front = exp(-pow((uWave - h) * 11., 2.)) * step(.01, uWave);
    float vein = pow(max(0., sin(vTree.y * 4. - uTime * 2.2 + atan(vTree.z, vTree.x) * 2.)), 14.);
    totalEmissiveRadiance += mix(vec3(.05,.75,.5), vec3(.3,.7,1.), h) * (front * 1.6 + vein * lit * (.45 + uBoost));
    float ring = exp(-pow((distance(vTree, uTouch) - uAge * 2.2) * 5., 2.)) * max(0., 1. - uAge / 1.3);
    totalEmissiveRadiance += vec3(.9,.75,.4) * ring * lit;`)
}

function starGeometry() {
  const s = new THREE.Shape()
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + Math.PI / 2, d = i % 2 ? 0.14 : i % 4 ? 0.28 : 0.52
    s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * d, Math.sin(a) * d)
  }
  return new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelThickness: 0.05, bevelSize: 0.03, bevelSegments: 2 }).center()
}

export function Tree() {
  const ballMat = useRef<THREE.MeshPhysicalMaterial>(null)
  const gemMat = useRef<THREE.MeshPhysicalMaterial>(null)
  const spark = useRef<THREE.Sprite>(null)
  // A selected bauble answers with a fading glint and a bell note
  const pickBauble = (i: number) => {
    spark.current!.position.copy(data.baubles[i].p)
    spark.current!.scale.setScalar(1.4)
    chime(523.3 * (1 + (i % 5) / 8), 0.18)
  }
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

  const wire = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(data.bulbs.map(b => b.p)), 700, 0.006, 4), [data])

  const touch = (e: { point: THREE.Vector3 }) => {
    if (fx.wave < 1 || U.uAge.value < 0.7) return
    if (!calm) { U.uTouch.value = new THREE.Vector3(e.point.x, e.point.y + 3.1, e.point.z); U.uAge.value = 0 }
    fx.gift = Math.min(1, fx.gift + 0.18)
    chime(392 + e.point.y * 60, 0.05)
  }

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime
    data.bulbs.forEach((b, i) => {
      const on = i / data.bulbs.length < fx.wave
      const glow = calm ? 1.6 : 1.5 + Math.sin(t * 1.4 + i * 1.7) * 0.5
      col.set(b.c)
      let wave = 0
      if (fx.boost > 0.01 && !calm) {
        wave = Math.sin(t * 5 - b.p.y * 2.2)
        if (fx.finale) col.offsetHSL(Math.sin(t * 0.9 - b.p.y * 0.7) * 0.25 * fx.boost, 0, 0)
      }
      const touched = U.uAge.value < 1.3 && Math.abs(b.p.distanceTo(U.uTouch.value as THREE.Vector3) - U.uAge.value * 2.2) < 0.25 ? 2 : 0
      bulbs.current!.setColorAt(i, col.multiplyScalar(on ? glow * (1 + fx.boost * wave) + fx.flash * 3 + touched : 0.12))
    })
    bulbs.current!.instanceColor!.needsUpdate = true
    star.current!.scale.setScalar((0.45 + fx.sky * 0.55) * (calm ? 1 : 1 + Math.sin(t * 2) * 0.03) * (1 + fx.boost * 0.3 + fx.flash * 0.6))
    star.current!.rotation.y = fx.finale && !calm ? star.current!.rotation.y + delta * 1.5 : 0
    for (const m of [ballMat.current!, gemMat.current!]) {
      m.emissive.setHSL(calm ? 0.55 : 0.55 + Math.sin(t * 1.3) * 0.2, 0.9, 0.5)
      m.emissiveIntensity = fx.boost * 0.5 + fx.flash + fx.gift * 0.3
    }
    spark.current!.scale.multiplyScalar(Math.max(0, 1 - delta * 2.5))
  })

  return (
    <group>
      <mesh visible={false} position={[0, 3.3, 0]} onPointerMove={touch} onPointerDown={touch}><coneGeometry args={[2.5, 5.4, 16, 1, true]} /></mesh>
      <mesh position={[0, 2.9, 0]}><cylinderGeometry args={[0.03, 0.24, 5.8, 10]} /><meshStandardMaterial color="#2b1d18" roughness={1} /></mesh>
      <Instances items={data.sprigs} geometry={geo.sprig}><meshStandardMaterial onBeforeCompile={energize} side={THREE.DoubleSide} roughness={0.75} emissive="#04241b" /></Instances>
      <Instances items={data.baubles} geometry={geo.ball} onPick={pickBauble}><meshPhysicalMaterial ref={ballMat} metalness={0.65} roughness={0.08} clearcoat={1} envMapIntensity={1.8} /></Instances>
      <Instances items={data.crystals} geometry={geo.gem}><meshPhysicalMaterial ref={gemMat} transparent opacity={0.7} roughness={0.03} metalness={0.3} flatShading envMapIntensity={3} iridescence={1} iridescenceIOR={1.6} clearcoat={1} /></Instances>
      <Instances items={data.bulbs} geometry={geo.bulb} meshRef={bulbs}><meshBasicMaterial toneMapped={false} /></Instances>
      <mesh geometry={wire}><meshStandardMaterial color="#6b5a2e" metalness={0.8} roughness={0.4} /></mesh>
      <Instances items={data.golds} geometry={geo.star}><meshStandardMaterial metalness={0.9} roughness={0.2} emissive="#5a4310" envMapIntensity={2} /></Instances>
      <sprite ref={spark} scale={0}><spriteMaterial map={halo} blending={THREE.AdditiveBlending} depthWrite={false} /></sprite>
      <group position={[0, 6.35, 0]}>
        <group ref={star}>
          <mesh geometry={geo.star}><meshStandardMaterial color="#F5D78E" emissive="#F5D78E" emissiveIntensity={2.4} toneMapped={false} metalness={0.6} roughness={0.25} /></mesh>
          <sprite scale={2}><spriteMaterial map={halo} blending={THREE.AdditiveBlending} depthWrite={false} /></sprite>
        </group>
      </group>
    </group>
  )
}
