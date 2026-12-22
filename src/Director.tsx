import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { fx, U, calm } from './fx'

const smooth = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t) }
type Props = { awake: boolean; finale: boolean; onAwake: () => void; onEnd: () => void }

export function Director({ awake, finale, onAwake, onEnd }: Props) {
  const time = useRef(0)
  const hemi = useRef<THREE.HemisphereLight>(null), sun = useRef<THREE.DirectionalLight>(null), warm = useRef<THREE.PointLight>(null)
  useFrame((_, d) => {
    // Holding sends the energy up the tree; letting go early lets it sink back
    fx.wave = awake ? Math.min(1.25, fx.wave + d * 0.8) : Math.max(0, Math.min(1, fx.wave + d * (fx.holding ? 0.55 : -0.8)))
    if (!awake && fx.wave >= 1) onAwake()
    fx.sky += ((awake && fx.wave > 0.9 ? 1 : 0) - fx.sky) * Math.min(1, d * 0.9)
    time.current = finale ? time.current + d : 0
    const s = time.current
    fx.boost += ((finale ? smooth(s / 3) * (1 - smooth((s - 10) / 2)) : 0) - fx.boost) * Math.min(1, d * 3)
    fx.flash = finale && !calm ? Math.exp(-((s - 9.5) ** 2) * 4) : 0
    fx.finale = finale
    if (s > 12) { time.current = 0; onEnd() }
    U.uTime.value += calm ? 0 : d
    U.uWave.value = fx.wave
    U.uSky.value = fx.sky
    fx.gift = Math.max(0, fx.gift - d * 0.07)
    U.uBoost.value = fx.boost + fx.flash + fx.gift * 0.6
    U.uAge.value += d
    hemi.current!.intensity = 0.25 + fx.sky * 0.45
    sun.current!.intensity = 0.4 + fx.sky * 1.2
    warm.current!.intensity = fx.wave * 9
  })
  return (
    <>
      <hemisphereLight ref={hemi} args={['#73E8FF', '#07152F']} />
      <directionalLight ref={sun} position={[4, 6, 6]} color="#F5FAFF" />
      <pointLight ref={warm} position={[0, -2, 1]} distance={8} color="#F5D78E" />
      <pointLight position={[-4, 1, -2]} intensity={18} color="#8C75FF" />
    </>
  )
}
