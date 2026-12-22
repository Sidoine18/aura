import type { RefObject } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Environment, Lightformer, Stars, PerformanceMonitor, Stats } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette, ToneMapping } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import type { OrbitControls as Controls } from 'three-stdlib'
import { Tree } from './Tree'
import { Aurora, Snow, Ground, Forest } from './Winter'
import { Framing } from './Framing'
import { Director } from './Director'
import type { Palette } from './fx'

type Props = { lights: boolean; snow: number; low: boolean; palette: Palette; pulse: boolean; finale: boolean; controls: RefObject<Controls | null>; onSlow: () => void; onFinaleEnd: () => void }

export default function Scene({ lights, snow, low, palette, pulse, finale, controls, onSlow, onFinaleEnd }: Props) {
  return (
      <Canvas dpr={low ? 1 : [1, 1.75]} camera={{ position: [0, 0.5, 11.5], fov: 40 }} aria-label="Interactive 3D Christmas tree">
        <color attach="background" args={['#07152F']} />
        <fog attach="fog" args={['#07152F', 14, 32]} />
        <hemisphereLight args={['#73E8FF', '#07152F', 0.7]} />
        <directionalLight position={[4, 6, 6]} intensity={1.6} color="#F5FAFF" />
        <pointLight position={[0, 0, 2.5]} intensity={lights ? 14 : 0} color="#F5D78E" />
        <pointLight position={[-4, 1, -2]} intensity={25} color="#8C75FF" />
        <Environment resolution={64}>
          <Lightformer position={[4, 3, 4]} scale={4} color="#73E8FF" intensity={3} />
          <Lightformer position={[-5, 1, 2]} scale={4} color="#8C75FF" intensity={3} />
          <Lightformer position={[0, 5, -3]} scale={5} color="#F5D78E" intensity={2} />
        </Environment>
        <group position={[0, -3.1, 0]}>
          <Tree lights={lights || finale} palette={palette} />
          <Director pulse={pulse} finale={finale} onEnd={onFinaleEnd} />
          <Ground />
          <Forest />
          <pointLight position={[0, 1.1, 1]} intensity={lights ? 9 : 0} distance={7} color="#F5D78E" />
        </group>
        <Aurora />
        <Stars radius={30} depth={15} count={low ? 600 : 1800} factor={1.3} saturation={0} fade speed={0.4} />
        <Snow count={[150, 600, 1500][snow] * (low ? 0.5 : 1)} />
        <PerformanceMonitor onDecline={onSlow} />
        {location.search.includes('fps') && <Stats />}
        <Framing controls={controls} />
        <OrbitControls ref={controls} enablePan={false} minDistance={7} maxDistance={18} minPolarAngle={1} maxPolarAngle={1.65} enableDamping />
        {!low && (
          <EffectComposer>
            <Bloom mipmapBlur luminanceThreshold={1} intensity={0.9} />
            <Vignette offset={0.25} darkness={0.6} />
            <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          </EffectComposer>
        )}
      </Canvas>
  )
}
