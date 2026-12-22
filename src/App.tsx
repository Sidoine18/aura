import { lazy, Suspense, useRef, useState } from 'react'
import type { OrbitControls } from 'three-stdlib'
import { setSound } from './audio'
import { PALETTES, type Palette } from './fx'

const Scene = lazy(() => import('./Scene'))
const hasWebGL = !!document.createElement('canvas').getContext('webgl2')

export default function App() {
  const [lights, setLights] = useState(true)
  const [snow, setSnow] = useState(1)
  const [more, setMore] = useState(false)
  const [low, setLow] = useState(() => (navigator.hardwareConcurrency ?? 4) <= 4)
  const [palette, setPalette] = useState<Palette>('Gold')
  const [pulse, setPulse] = useState(false)
  const [finale, setFinale] = useState(false)
  const [sound, setSoundOn] = useState(false)
  const names = Object.keys(PALETTES) as Palette[]
  const turn = (e: React.KeyboardEvent) => {
    const c = controls.current
    if (!c || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return
    c.setAzimuthalAngle(c.getAzimuthalAngle() + (e.key === 'ArrowLeft' ? -0.2 : 0.2))
  }
  const controls = useRef<OrbitControls>(null)
  const chose = useRef(false) // a manual choice wins over the automatic one

  if (!hasWebGL) return <main className="p-8"><h1 className="text-4xl">Aurora Christmas</h1><p>This browser cannot display 3D. Try a recent version of Chrome, Firefox or Safari.</p></main>

  return (
    <main className="relative h-full overflow-hidden" tabIndex={0} onKeyDown={e => { if (e.key === 'Escape') setMore(false); turn(e) }}>
      <Suspense fallback={<p role="status" className="loading">Waking up the tree…</p>}>
        <Scene {...{ lights, snow, low, palette, pulse, finale, controls }} onSlow={() => { if (!chose.current) setLow(true) }} onFinaleEnd={() => setFinale(false)} />
      </Suspense>

      <header className="title">
        <h1 className="m-0 text-2xl md:text-5xl">Aurora Christmas</h1>
        <p className="m-0 text-sm opacity-70">The living tree. Drag to turn it, pinch or scroll to zoom.</p>
      </header>
      <p role="status" className="status">{finale ? 'Grand Finale playing' : pulse ? 'Aurora Pulse on' : ''}</p>
      <div className="dock">
        {more && (
          <div id="settings" className="panel" role="group" aria-label="Scene settings">
            <button className="ctl" onClick={() => setPalette(names[(names.indexOf(palette) + 1) % names.length])}>Palette: {palette}</button>
            <button className="ctl" onClick={() => setSnow((snow + 1) % 3)}>Snow: {['light', 'medium', 'heavy'][snow]}</button>
            <button className="ctl" aria-pressed={lights} onClick={() => setLights(!lights)}>Tree lights</button>
            <button className="ctl" aria-pressed={sound} onClick={() => { setSoundOn(!sound); void setSound(!sound) }}>Sound</button>
            <button className="ctl" aria-pressed={low} onClick={() => { chose.current = true; setLow(!low) }}>Low quality</button>
            <button className="ctl" onClick={() => controls.current?.reset()}>Reset view</button>
          </div>
        )}
        <nav aria-label="Scene controls" className="flex justify-center gap-2">
          <button className="ctl" aria-pressed={pulse} onClick={() => setPulse(!pulse)}>Aurora Pulse</button>
          <button className="ctl" aria-pressed={finale} onClick={() => { setMore(false); setFinale(!finale) }}>{finale ? 'Stop finale' : 'Grand Finale'}</button>
          <button className="ctl" aria-expanded={more} aria-controls="settings" onClick={() => setMore(!more)}>Settings</button>
        </nav>
      </div>
    </main>
  )
}
