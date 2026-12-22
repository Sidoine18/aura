import { useEffect, type RefObject } from 'react'
import { useThree } from '@react-three/fiber'
import type { OrbitControls } from 'three-stdlib'

// Keeps the whole tree in frame, including after a phone is rotated
export function Framing({ controls }: { controls: RefObject<OrbitControls | null> }) {
  const camera = useThree(s => s.camera)
  const { width, height } = useThree(s => s.size)
  useEffect(() => {
    const distance = Math.min(18, Math.max(11.5, 2.8 / (0.364 * (width / height))))
    camera.position.setLength(distance)
    controls.current?.position0.setLength(distance)
  }, [camera, controls, width, height])
  return null
}
