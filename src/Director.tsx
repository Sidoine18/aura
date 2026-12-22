import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { fx, calm } from './fx'

const smooth = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t) }

export function Director({ pulse, finale, onEnd }: { pulse: boolean; finale: boolean; onEnd: () => void }) {
  const t = useRef(0)
  useFrame((_, d) => {
    t.current = finale ? t.current + d : 0
    const s = t.current
    const target = finale ? smooth(s / 3) * (1 - smooth((s - 10) / 2)) : pulse ? 0.45 : 0
    fx.boost += (target - fx.boost) * Math.min(1, d * 3)
    fx.flash = finale && !calm ? Math.exp(-((s - 9.5) ** 2) * 4) : 0 // one soft final pulse
    fx.finale = finale
    if (s > 12) { t.current = 0; onEnd() }
  })
  return null
}
