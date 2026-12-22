import type { RefObject } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Environment, Lightformer, Stars, PerformanceMonitor, Stats } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette, ToneMapping } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import type { OrbitControls as Controls } from 'three-stdlib'
import { Tree } from './Tree'
import { Aurora, Snow, Ground } from './Winter'
import { Framing } from './Framing'
import { Director } from './Director'
import { Stream } from './Stream'
import { Memories, Constellation } from './Memories'

type Props = { found: number[]; onMemory: (i: number) => void; awake: boolean; finale: boolean; low: boolean; controls: RefObject<Controls | null>; onAwake: () => void; onSlow: () => void; onFinaleEnd: () => void }

export default function Scene({ found, onMemory, awake, finale, low, controls, onAwake, onSlow, onFinaleEnd }: Props) {
  return (
      <Canvas dpr={low ? 1 : [1, 1.75]} camera={{ position: [0, 0.5, 11.5], fov: 40 }} aria-label="Interactive 3D Christmas tree">
        <color attach="background" args={['#07152F']} />
        <fog attach="fog" args={['#07152F', 14, 32]} />
        <Environment resolution={64}>
          <Lightformer position={[4, 3, 4]} scale={4} color="#73E8FF" intensity={3} />
          <Lightformer position={[-5, 1, 2]} scale={4} color="#8C75FF" intensity={3} />
          <Lightformer position={[0, 5, -3]} scale={5} color="#F5D78E" intensity={2} />
        </Environment>
        <group position={[0, -3.1, 0]}>
          <Tree />
          {awake && <Memories found={found} onPick={onMemory} />}
          
          <Ground />
                  </group>
        <Aurora />
        <Constellation found={found} />
        <Stream count={low ? 350 : 900} />
        <Director awake={awake} finale={finale} onAwake={onAwake} onEnd={onFinaleEnd} />
        <Stars radius={30} depth={15} count={low ? 600 : 1800} factor={1.3} saturation={0} fade speed={0.4} />
        <Snow count={low ? 300 : 700} />
        <PerformanceMonitor onDecline={onSlow} />
        {location.search.includes('fps') && <Stats />}
        <Framing controls={controls} />
        <OrbitControls ref={controls} enablePan={false} minDistance={7} maxDistance={20} minPolarAngle={1} maxPolarAngle={1.65} enableDamping />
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
