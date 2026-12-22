import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import type { OrbitControls } from 'three-stdlib'
import { setSound, chime } from './audio'
import { MESSAGES } from './messages'
import { fx, calm } from './fx'
import Intro from './Intro'

const Scene = lazy(() => import('./Scene'))
const hasWebGL = !!document.createElement('canvas').getContext('webgl2')

export default function App() {
  const [awake, setAwake] = useState(false)
  const [finale, setFinale] = useState(false)
  const [sound, setSoundOn] = useState(false)
  const [low, setLow] = useState(() => (navigator.hardwareConcurrency ?? 4) <= 4)
  const [found, setFound] = useState<number[]>([])
  const [message, setMessage] = useState('')
  useEffect(() => {
    if (!message) return
    const id = window.setTimeout(() => setMessage(''), 5000)
    return () => clearTimeout(id)
  }, [message])
  const remember = (i: number) => {
    setMessage(MESSAGES[i])
    fx.gift = Math.min(1, fx.gift + 0.5)
    chime(523.3 * (1 + i / 6), 0.18)
    if (found.includes(i)) return
    setFound([...found, i])
    if (found.length === 4) window.setTimeout(() => setFinale(true), 2500) // constellation complete
  }
  const [intro, setIntro] = useState(() => {
    try { return !calm && !localStorage.getItem('aurora-intro') } catch { return !calm }
  })
  const endIntro = (watched: boolean) => {
    try { localStorage.setItem('aurora-intro', 'seen') } catch (error) { console.warn('Intro preference not saved', error) }
    setIntro(false)
    if (watched) setAwake(true) // Santa's light awakens the tree
  }
  const replay = () => { fx.wave = fx.sky = 0; setFinale(false); setAwake(false); setFound([]); setMessage(''); setIntro(true) }
  const controls = useRef<OrbitControls>(null)
  const hold = (value: boolean) => { fx.holding = value }
  const isPress = (key: string) => key === 'Enter' || key === ' '
  const turn = (e: React.KeyboardEvent) => {
    const c = controls.current
    if (!c || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return
    c.setAzimuthalAngle(c.getAzimuthalAngle() + (e.key === 'ArrowLeft' ? -0.2 : 0.2))
  }

  if (!hasWebGL) return <main className="p-8"><h1 className="text-4xl">Aurora Christmas</h1><p>This browser cannot display 3D. Try a recent version of Chrome, Firefox or Safari.</p></main>

  return (
    <main className="relative h-full overflow-hidden" tabIndex={0} onKeyDown={turn}>
      <Suspense fallback={<p role="status" className="loading">Waking up the tree…</p>}>
        <Scene {...{ awake, finale, low, controls, found }} onMemory={remember} onAwake={() => setAwake(true)} onSlow={() => setLow(true)} onFinaleEnd={() => setFinale(false)} />
      </Suspense>
      {intro ? <Intro onDone={endIntro} /> : <>
      <header className="title">
        <p className="eyebrow">Christmas Dev Challenge 2026</p>
        <h1>Aurora Christmas</h1>
        <p className="sub">The tree that awakens the sky</p>
      </header>
      <div className="dock">
        <p aria-live="polite" className="message">{message}</p>
        {awake && found.length < 5 && (
          <button className="link" onClick={() => remember([0, 1, 2, 3, 4].find(i => !found.includes(i))!)}>Reveal a memory · {found.length}/5</button>
        )}
        {!awake && (
          <button className="hold" onContextMenu={e => e.preventDefault()}
            onPointerDown={() => hold(true)} onPointerUp={() => hold(false)} onPointerLeave={() => hold(false)} onPointerCancel={() => hold(false)}
            onKeyDown={e => { if (isPress(e.key)) { e.preventDefault(); hold(true) } }} onKeyUp={e => { if (isPress(e.key)) hold(false) }} onBlur={() => hold(false)}>
            Hold to awaken the tree
          </button>
        )}
        <nav aria-label="Scene controls">
          {!awake && <button className="link" onClick={() => setAwake(true)}>Skip</button>}
          <button className="link" aria-pressed={finale} onClick={() => { setAwake(true); setFinale(!finale) }}>{finale ? 'Stop finale' : 'Grand finale'}</button>
          <button className="link" aria-pressed={sound} onClick={() => { setSoundOn(!sound); void setSound(!sound) }}>Sound {sound ? 'on' : 'off'}</button>
          <button className="link" onClick={() => controls.current?.reset()}>Reset view</button>
          <button className="link" onClick={replay}>Replay Santa</button>
        </nav>
      </div>
      </>}
    </main>
  )
}
