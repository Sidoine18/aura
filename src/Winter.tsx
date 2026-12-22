import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { fx, U, calm } from './fx'


export function Aurora() {
  const material = useMemo(() => new THREE.ShaderMaterial({
    uniforms: U, side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 v; void main(){v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `
      uniform float uTime, uSky, uBoost; varying vec2 v;
      void main(){
        float x=v.x*6.28318, t=uTime*(1.+uBoost); vec3 c=vec3(0.);
        for(int i=0;i<3;i++){
          float f=float(i);
          float d=v.y-(.7+f*.075+.045*sin(x*(2.+f)+t*.12*(f+1.))+.02*sin(x*7.-t*.2+f));
          float band=d>0.?exp(-d*14.):exp(d*55.);
          float rays=.55+.45*sin(x*60.+sin(x*11.+t*.3)*4.+f*2.);
          vec3 tint=mix(vec3(.08,.8,.55),vec3(.45,.91,1.),smoothstep(.2,.8,uSky));
          tint=mix(tint,vec3(.55,.46,1.),clamp(f*.45+uBoost*.5,0.,1.));
          c+=tint*band*rays*.34;
        }
        // the column rising behind the star
        c+=vec3(.3,.7,.9)*exp(-pow((v.x-.5)*38.,2.))*smoothstep(.58,.7,v.y)*(1.-smoothstep(.7,.92,v.y))*.3;
        gl_FragColor=vec4(c*(.04+uSky+uBoost*1.2),1.);
      }`,
  }), [])
  return <mesh material={material}><cylinderGeometry args={[24, 24, 26, 64, 1, true]} /></mesh>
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

export function Ground() {
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2}><circleGeometry args={[23, 64]} /><meshStandardMaterial color="#9db8dc" roughness={0.55} metalness={0.15} /></mesh>
      <mesh scale={[2.7, 0.22, 2.7]}><sphereGeometry args={[1, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#F5FAFF" roughness={0.8} /></mesh>
    </group>
  )
}
