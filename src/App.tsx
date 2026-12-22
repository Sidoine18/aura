import { useRef, useState, type ComponentRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Environment, Lightformer } from '@react-three/drei'
import { Tree } from './Tree'
import { Aurora, Snow, Ground } from './Winter'

const hasWebGL = !!document.createElement('canvas').getContext('webgl2')

export default function App() {
  const [lights, setLights] = useState(true)
  const [snow, setSnow] = useState(true)
  const [low, setLow] = useState(() => (navigator.hardwareConcurrency ?? 4) <= 4)
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null)
  const portrait = window.innerWidth < window.innerHeight

  if (!hasWebGL) return <main className="p-8"><h1 className="text-4xl">Aurora Christmas</h1><p>This browser cannot display 3D. Try a recent version of Chrome, Firefox or Safari.</p></main>

  return (
    <main className="relative h-full overflow-hidden">
      <Canvas dpr={low ? 1 : [1, 1.75]} camera={{ position: [0, 0.5, portrait ? 16 : 11.5], fov: 40 }} aria-label="Interactive 3D Christmas tree">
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
          <Tree lights={lights} />
          <Ground />
        </group>
        <Aurora />
        <Snow count={snow ? (low ? 500 : 1500) : 150} />
        <OrbitControls ref={controls} enablePan={false} minDistance={7} maxDistance={18} minPolarAngle={1} maxPolarAngle={1.65} enableDamping />
      </Canvas>

      <header className="pointer-events-none absolute left-6 top-6">
        <h1 className="m-0 text-3xl md:text-5xl">Aurora Christmas</h1>
        <p className="m-0 text-sm opacity-70">The living tree. Drag to turn it, pinch or scroll to zoom.</p>
      </header>
      <nav aria-label="Scene controls" className="absolute inset-x-0 flex flex-wrap justify-center gap-2 px-3" style={{ bottom: 'calc(20px + env(safe-area-inset-bottom))' }}>
        <button className="ctl" aria-pressed={lights} onClick={() => setLights(!lights)}>Tree lights</button>
        <button className="ctl" aria-pressed={snow} onClick={() => setSnow(!snow)}>Heavy snow</button>
        <button className="ctl" aria-pressed={low} onClick={() => setLow(!low)}>Low quality</button>
        <button className="ctl" onClick={() => controls.current?.reset()}>Reset view</button>
      </nav>
    </main>
  )
}
