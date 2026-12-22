import { useEffect, useRef, useState } from 'react'
import { chime, setSound } from './audio'

// Original, code-drawn cinematic: no external model, image or music
type C = CanvasRenderingContext2D
const END = 11.5
const clamp = (x: number) => Math.max(0, Math.min(1, x))

function shape(c: C, fill: string, d: string) { c.fillStyle = fill; c.fill(new Path2D(d)) }
function line(c: C, color: string, width: number, d: string) { c.strokeStyle = color; c.lineWidth = width; c.lineCap = c.lineJoin = 'round'; c.stroke(new Path2D(d)) }
function dot(c: C, x: number, y: number, r: number, fill: string) { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill() }

function reindeer(c: C, x: number, y: number, phase: number) {
  c.save(); c.translate(x, y + Math.sin(phase) * 5)
  const leg = (hx: number, p: number, color: string) => {
    const a = Math.sin(p) * 0.9, kx = hx + Math.sin(a) * 18, ky = 8 + Math.cos(a) * 18
    const b = a - 0.5 - Math.cos(p) * 0.6
    line(c, color, 5, `M${hx} 6L${kx} ${ky}L${kx + Math.sin(b) * 19} ${ky + Math.cos(b) * 19}`)
  }
  leg(-20, phase + 3.6, '#4a2e22'); leg(20, phase + 0.5, '#4a2e22')
  shape(c, '#8a5a3c', 'M-30-6C-20-20 12-16 24-12C34-22 36-34 44-36L58-30C62-24 52-22 46-22C44-8 36 8 20 12C4 16-18 14-28 8C-34 4-34 0-30-6Z')
  shape(c, '#e8d3b5', 'M-30-4l-9-9 3 13ZM22 8C34 4 40-8 43-18C36-12 30-2 18 6Z')
  line(c, '#e6c78a', 3, 'M46-35C42-52 34-58 24-60M40-52l2-13M33-57l-4-11M50-34C54-50 62-56 72-56M57-49l-1-14M64-54l7-9')
  dot(c, 50, -29, 1.8, '#160d0a')
  line(c, '#c0272d', 4, 'M28-13C24-4 26 4 30 7'); dot(c, 29, 8, 3.5, '#f5d78e')
  leg(-16, phase + 3.1, '#6e442e'); leg(24, phase, '#6e442e')
  c.restore()
}

function sleigh(c: C, t: number) {
  // sack of gifts, then Santa, then the sleigh hull in front of his legs
  shape(c, '#6b4a2b', 'M-78-8C-98-40-80-66-62-62L-54-74-44-62C-28-52-28-22-38-6Z')
  shape(c, '#b3151f', 'M-30 0C-34-36-20-52-2-52C18-50 24-28 22 0Z')
  line(c, '#fff8ee', 7, 'M2-48C6-32 8-16 6-2'); line(c, '#171016', 9, 'M-28-12C-12-8 6-9 21-13'); line(c, '#f5d78e', 4, 'M2-13h9v7h-9z')
  line(c, '#c41a24', 13, 'M-6-36C8-26 20-24 34-28'); dot(c, 38, -28, 7, '#1d1418'); line(c, '#fff8ee', 6, 'M31-33v11')
  dot(c, 2, -64, 14, '#f0b995'); dot(c, 11, -62, 4, '#e58a7d'); line(c, '#3a2520', 2, 'M7-69q3-3 6 0')
  for (const [x, y, r] of [[-6, -54, 9], [3, -48, 12], [12, -52, 9], [6, -40, 8], [10, -57, 5], [17, -56, 4]]) dot(c, x, y, r, '#fdfaf4')
  dot(c, 17, -63, 4, '#eca48c')
  const flap = Math.sin(t * 7) * 4
  shape(c, '#c41a24', `M-13-72C-10-96 6-98 14-74ZM-6-90C-18-94-30-88-36 ${-76 + flap}C-24-82-14-82-6-78Z`)
  line(c, '#fff8ee', 8, 'M-13-72C-4-76 6-77 15-73'); dot(c, -37, -74 + flap, 7, '#fff8ee')
  shape(c, '#a70f1d', 'M-88-34C-92-4-80 22-50 26L34 26C58 24 66 6 66-14C66-30 50-34 46-24C52-24 56-18 52-12C44 2 20-2 0-6C-30-12-54-4-66-16C-72-24-72-34-88-34Z')
  line(c, '#f5d78e', 3, 'M-88-34C-72-34-72-24-66-16C-54-4-30-12 0-6C20-2 44 2 52-12M-70 8C-40 20 10 18 46 12M-48 4q14-16 26 0t26 0')
  line(c, '#f5d78e', 5, 'M-92 40L40 40C70 40 82 22 70 14C62 10 58 20 66 22M-55 26v14M25 26v14')
}

export default function Intro({ onDone }: { onDone: (watched: boolean) => void }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const done = useRef(onDone); done.current = onDone
  const [sound, setOn] = useState(false)

  useEffect(() => {
    const cv = ref.current!, c = cv.getContext('2d')!
    let raw = 0, start = 0, bell = 0
    const stars = Array.from({ length: 160 }, () => [Math.random(), Math.random(), Math.random()])
    const trail: { x: number; y: number; born: number; dy: number }[] = []
    const frame = (now: number) => {
      start ||= now
      const t = (now - start) / 1000, dpr = Math.min(devicePixelRatio, 1.75), W = cv.clientWidth, H = cv.clientHeight
      if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr) }
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = 1
      const sky = c.createLinearGradient(0, 0, 0, H)
      sky.addColorStop(0, '#020817'); sky.addColorStop(0.7, '#102B59'); sky.addColorStop(1, '#07152F')
      c.fillStyle = sky; c.fillRect(0, 0, W, H)
      for (const [x, y, s] of stars) { c.globalAlpha = 0.3 + 0.6 * Math.abs(Math.sin(t * s * 2 + x * 9)); dot(c, x * W, y * H * 0.8, s * 1.4, '#F5FAFF') }
      // moon and its halo
      const mx = W * 0.5, my = H * 0.36, mr = Math.min(W, H) * 0.19
      c.globalAlpha = 1
      const halo = c.createRadialGradient(mx, my, mr * 0.8, mx, my, mr * 2.6)
      halo.addColorStop(0, '#cfe6ff55'); halo.addColorStop(1, '#cfe6ff00')
      c.fillStyle = halo; c.fillRect(0, 0, W, H)
      dot(c, mx, my, mr, '#dce9fa')
      for (const [x, y, r] of [[-0.35, -0.2, 0.2], [0.3, 0.25, 0.13], [0.1, -0.45, 0.09]]) dot(c, mx + x * mr, my + y * mr, r * mr, '#c5d7ef')
      // aurora veils
      c.globalCompositeOperation = 'lighter'
      for (let i = 0; i < 2; i++) for (let x = 0; x < W; x += 6) {
        const y = H * (0.16 + i * 0.13) + Math.sin(x / 170 + t * 0.5 + i * 2) * H * 0.06
        const g = c.createLinearGradient(0, y - H * 0.2, 0, y + 14)
        g.addColorStop(0, '#0000'); g.addColorStop(0.9, i ? '#8C75FF' : '#2fd6c4'); g.addColorStop(1, '#0000')
        c.globalAlpha = 0.14 + 0.07 * Math.sin(x / 41 + t + i); c.fillStyle = g; c.fillRect(x, y - H * 0.2, 6, H * 0.2 + 14)
      }
      // flight: fast at the edges, slow in the middle, like a following camera
      const p = clamp((t - 1.8) / 7), e = p + 0.12 * Math.sin(p * Math.PI * 2), arc = Math.sin(p * Math.PI)
      const k = Math.min(W / 560, H / 480, 1.5) * (0.3 + 0.7 * Math.sqrt(Math.max(0, arc)))
      const x = W * (-0.35 + 1.7 * e), y = H * (0.68 - 0.32 * arc)
      if (p > 0 && p < 1) for (let i = 0; i < 3; i++) trail.push({ x: x - 200 * k, y: y + (Math.random() * 30 - 5) * k, born: t, dy: Math.random() * 30 - 5 })
      while (trail.length && t - trail[0].born > 2) trail.shift()
      for (const q of trail) { const age = t - q.born; c.globalAlpha = 1 - age / 2; dot(c, q.x - age * 12, q.y + age * q.dy, 2.4 * (1 - age / 3), '#F5D78E') }
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1
      for (let i = 0; i < 6; i++) {
        const g = c.createRadialGradient(0, 0, 0, 0, 0, 60)
        g.addColorStop(0, '#8fb0e030'); g.addColorStop(1, '#8fb0e000')
        c.save(); c.translate(((i * 0.23 + t * 0.012) % 1.2 - 0.1) * W, H * (0.66 + (i % 3) * 0.08)); c.scale(W / 260, 1); c.fillStyle = g; c.fillRect(-60, -60, 120, 120); c.restore()
      }
      if (p > 0 && p < 1) {
        c.save(); c.translate(x, y); c.rotate(-0.22 * Math.cos(p * Math.PI)); c.scale(k, k); c.translate(-110, 0)
        line(c, '#f5d78e', 1.6, 'M38-28Q100 6 140-4Q190 6 232-8Q280 2 322-12')
        ;[140, 232, 324].forEach((dx, i) => reindeer(c, dx, -4 - i * 7, t * 9 + i * 1.3))
        sleigh(c, t)
        c.restore()
      }
      for (const [sx, sy, s] of stars.slice(0, 90)) { c.globalAlpha = 0.6; dot(c, (sx * W + Math.sin(t + sy * 9) * 12), (sy * H + t * (20 + s * 40)) % H, 0.8 + s * 1.8, '#fff') }
      // the gift of light falls toward the tree's star
      const gift = clamp((t - 8.3) / 1.3)
      if (gift > 0) {
        const tx = W / 2, ty = H * 0.19, gx = W * 0.8 + (tx - W * 0.8) * gift, gy = ty * gift * gift
        c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1
        const g = c.createRadialGradient(gx, gy, 0, gx, gy, 30 + clamp(t - 9.6) * Math.max(W, H))
        g.addColorStop(0, '#fff4cc'); g.addColorStop(0.15, '#F5D78Eaa'); g.addColorStop(1, '#F5D78E00')
        c.globalAlpha = 1 - clamp(t - 10.2); c.fillStyle = g; c.fillRect(0, 0, W, H)
        c.globalCompositeOperation = 'source-over'
      }
      cv.style.opacity = String(Math.min(clamp(t / 1.2), 1 - clamp(t - (END - 1))))
      if (now - bell > 420 && p > 0 && p < 1) { bell = now; chime(1568 + Math.random() * 500, 0.02 + arc * 0.03) }
      if (t >= END) done.current(true)
      else raw = requestAnimationFrame(frame)
    }
    raw = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raw)
  }, [])

  return (
    <div className="intro">
      <canvas ref={ref} role="img" aria-label="Santa Claus flies his reindeer sleigh past the moon and sends a golden light to the tree" />
      <div>
        <button className="hold" onClick={() => { setOn(!sound); void setSound(!sound) }}>Sound {sound ? 'on' : 'off'}</button>
        <button className="hold" onClick={() => done.current(false)}>Skip intro</button>
      </div>
    </div>
  )
}
