import { useMemo } from 'react'
import * as THREE from 'three'
import { U } from './fx'

// Signature image: light leaves the star and opens into the sky
export function Stream({ count }: { count: number }) {
  const seeds = useMemo(() => Float32Array.from({ length: count * 3 }, Math.random), [count])
  const material = useMemo(() => new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      uniform float uTime, uSky, uBoost; varying float a; varying float k;
      void main(){
        k = fract(position.x + uTime*(.07+position.y*.05) );
        float strand = floor(position.z*5.);
        float ang = strand*1.2566 + k*4. + uTime*.15;
        float r = .08 + k*k*5. + (position.y-.5)*.35;
        vec3 p = vec3(cos(ang)*r, 3.25 + k*6., sin(ang)*r*.6 - k*2.);
        a = uSky * sin(k*3.14159) * (.7+uBoost);
        vec4 m = modelViewMatrix*vec4(p,1.);
        gl_PointSize = (30.+position.y*40.+uBoost*30.)/-m.z;
        gl_Position = projectionMatrix*m;
      }`,
    fragmentShader: `
      varying float a; varying float k;
      void main(){
        float d = length(gl_PointCoord-.5);
        vec3 c = mix(vec3(.96,.84,.55), mix(vec3(.45,.91,1.), vec3(.55,.46,1.), k), smoothstep(0.,.35,k));
        gl_FragColor = vec4(c, smoothstep(.5,0.,d)*a);
      }`,
  }), [])
  return (
    <points frustumCulled={false} material={material}>
      <bufferGeometry key={count}><bufferAttribute attach="attributes-position" args={[seeds, 3]} /></bufferGeometry>
    </points>
  )
}
