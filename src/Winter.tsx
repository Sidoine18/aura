import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { fx, calm } from './fx'


export function Aurora() {
  const mat = useRef<THREE.ShaderMaterial>(null)
  const uniforms = useMemo(() => ({ time: { value: 0 }, boost: { value: 0 } }), [])
  useFrame((_, d) => {
    mat.current!.uniforms.boost.value = fx.boost + fx.flash
    if (!calm) mat.current!.uniforms.time.value += d * (1 + fx.boost * 3)
  })
  return (
    <mesh>
      <cylinderGeometry args={[24, 24, 26, 64, 1, true]} />
      <shaderMaterial ref={mat} uniforms={uniforms} side={THREE.BackSide} transparent depthWrite={false} blending={THREE.AdditiveBlending}
        vertexShader="varying vec2 v; void main(){v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"
        fragmentShader={`
          uniform float time; uniform float boost; varying vec2 v;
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
            gl_FragColor=vec4(c*(1.+boost*1.4),1.);
          }`} />
    </mesh>
  )
}

export function Snow({ count }: { count: number }) {
  const mat = useRef<THREE.ShaderMaterial>(null)
  const pos = useMemo(() => Float32Array.from({ length: 4500 }, (_, i) => (Math.random() - 0.5) * (i % 3 === 1 ? 14 : 24)), [])
  const uniforms = useMemo(() => ({ time: { value: 0 } }), [])
  useFrame((_, d) => { if (!calm) mat.current!.uniforms.time.value += d * (1 + fx.boost * 1.5) })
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

export function Forest() {
  const ref = useRef<THREE.InstancedMesh>(null)
  useLayoutEffect(() => {
    const o = new THREE.Object3D()
    for (let i = 0; i < 180; i++) {
      const k = Math.floor(i / 2), a = k * 2.39996, d = 15 + (k % 7), h = 1.6 + (k % 5) * 0.45
      o.position.set(Math.cos(a) * d, h * (i % 2 ? 0.75 : 0.45), Math.sin(a) * d)
      o.scale.set(h * (i % 2 ? 0.22 : 0.32), h * 0.7, h * (i % 2 ? 0.22 : 0.32))
      o.updateMatrix()
      ref.current!.setMatrixAt(i, o.matrix)
    }
    ref.current!.instanceMatrix.needsUpdate = true
    ref.current!.computeBoundingSphere()
  }, [])
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, 180]}>
      <coneGeometry args={[1, 1, 9]} /><meshStandardMaterial color="#0c2c3f" roughness={1} />
    </instancedMesh>
  )
}

export function Ground() {
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2}><circleGeometry args={[23, 64]} /><meshStandardMaterial color="#9db8dc" roughness={0.55} metalness={0.15} /></mesh>
      <mesh scale={[2.7, 0.22, 2.7]}><sphereGeometry args={[1, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#F5FAFF" roughness={0.8} /></mesh>
    </group>
  )
}
