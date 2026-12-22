import { useEffect, type RefObject } from 'react'
import { useThree } from '@react-three/fiber'
import type { OrbitControls } from 'three-stdlib'

// Keeps the whole tree in frame, including after a phone is rotated
export function Framing({ controls }: { controls: RefObject<OrbitControls | null> }) {
  const camera = useThree(s => s.camera)
  const { width, height } = useThree(s => s.size)
  useEffect(() => {
    const distance = Math.min(19, Math.max(13.5, 2.8 / (0.364 * (width / height))))
    camera.position.setLength(distance)
    // aim above the centre so the star stays clear of the title
    controls.current?.target.set(0, 0.6, 0)
    controls.current?.target0.set(0, 0.6, 0)
    controls.current?.position0.setLength(distance)
  }, [camera, controls, width, height])
  return null
}
