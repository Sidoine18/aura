import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export function Aurora() {
  const mat = useRef<THREE.ShaderMaterial>(null)
  const uniforms = useMemo(() => ({ time: { value: 0 } }), [])
  useFrame((_, d) => { if (!calm()) mat.current!.uniforms.time.value += d })
  return (
    <mesh>
      <cylinderGeometry args={[24, 24, 26, 64, 1, true]} />
      <shaderMaterial ref={mat} uniforms={uniforms} side={THREE.BackSide} transparent depthWrite={false} blending={THREE.AdditiveBlending}
        vertexShader="varying vec2 v; void main(){v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"
        fragmentShader={`
          uniform float time; varying vec2 v;
          void main(){
            float x=v.x*6.28318; vec3 c=vec3(0.);
            for(int i=0;i<3;i++){
              float f=float(i);
              float y=.52+f*.09+.05*sin(x*(2.+f)+time*.12*(f+1.))+.025*sin(x*7.-time*.2+f);
              float d=v.y-y;
              float band=d>0.?exp(-d*13.):exp(d*70.);
              float rays=.55+.45*sin(x*60.+sin(x*11.+time*.3)*4.+f*2.);
              c+=mix(vec3(.45,.91,1.),vec3(.55,.46,1.),f/2.)*band*rays*.28;
            }
            gl_FragColor=vec4(c,1.);
          }`} />
    </mesh>
  )
}

export function Snow({ count }: { count: number }) {
  const mat = useRef<THREE.ShaderMaterial>(null)
  const pos = useMemo(() => Float32Array.from({ length: 4500 }, (_, i) => (Math.random() - 0.5) * (i % 3 === 1 ? 14 : 24)), [])
  const uniforms = useMemo(() => ({ time: { value: 0 } }), [])
  useFrame((_, d) => { if (!calm()) mat.current!.uniforms.time.value += d })
  return (
    <points frustumCulled={false}>
      <bufferGeometry key={count}><bufferAttribute attach="attributes-position" args={[pos.subarray(0, count * 3), 3]} /></bufferGeometry>
      <shaderMaterial ref={mat} uniforms={uniforms} transparent depthWrite={false}
        vertexShader={`
          uniform float time;
          void main(){
            vec3 p=position; float s=fract(p.x*7.13+p.z*3.71);
            p.y=mod(p.y+7.-time*(.35+s*.6),14.)-7.;
            p.x+=sin(time*.6+s*20.)*.25;
            vec4 m=modelViewMatrix*vec4(p,1.);
            gl_PointSize=(18.+s*42.)/-m.z; gl_Position=projectionMatrix*m;
          }`}
        fragmentShader="void main(){float d=length(gl_PointCoord-.5); gl_FragColor=vec4(.96,.98,1.,smoothstep(.5,.1,d)*.8);}" />
    </points>
  )
}

export function Ground() {
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2}><circleGeometry args={[14, 64]} /><meshStandardMaterial color="#9db8dc" roughness={0.55} metalness={0.15} /></mesh>
      <mesh scale={[2.7, 0.22, 2.7]}><sphereGeometry args={[1, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#F5FAFF" roughness={0.8} /></mesh>
    </group>
  )
}
