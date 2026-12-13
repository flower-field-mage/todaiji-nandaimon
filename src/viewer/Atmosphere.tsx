import { BackSide, Color } from 'three';
import { useMemo } from 'react';

export const moods = {
  mist: {top:'#7899a8', horizon:'#d5d1bf', sun:'#ffe3bc', power:3.34, sky:'#dce7f4', bounce:'#ceb08c', fill:.60, env:.86, exposure:1.12, pos:[-38,46,52]},
  cloud: {top:'#899e9b', horizon:'#c6cbbc', sun:'#f4f5ef', power:1.1, sky:'#dde3dd', bounce:'#928b79', fill:.68, env:1, exposure:1.06, pos:[-29,64,32]},
  dusk: {top:'#31405b', horizon:'#b09682', sun:'#ffc48a', power:2.64, sky:'#869cc2', bounce:'#766055', fill:.45, env:.5, exposure:.95, pos:[-61,22,35]}
};
export function Atmosphere({mood}:{mood:keyof typeof moods}) {
  const uniforms=useMemo(()=>({
    zenith:{value:new Color(moods[mood].top)}, rim:{value:new Color(moods[mood].horizon)}
  }),[mood]);
  return <mesh frustumCulled={false} renderOrder={-10} raycast={()=>null}>
    <sphereGeometry args={[810,32,24]}/>
    <shaderMaterial key={mood} uniforms={uniforms} side={BackSide} depthWrite={false} toneMapped={false}
      vertexShader={`
        varying vec3 ray;
        void main(){
          ray=position;
          gl_Position=projectionMatrix * vec4(mat3(viewMatrix)*position,1.);
        }`}
      fragmentShader={`
        varying vec3 ray;
        uniform vec3 zenith, rim;
        void main(){
          vec3 dir=normalize(ray);
          float h=smoothstep(-.038,.58,dir.y);
          vec3 rgb=mix(rim,zenith,pow(h,.65));
          rgb+=vec3(.106,.079,.052)*pow(max(0.,dot(dir,normalize(vec3(-.85,.38,-1.)))),5.);
          rgb*=.96+.04*dir.y;
          gl_FragColor=vec4(rgb,1.);
          #include <colorspace_fragment>
          gl_FragColor.rgb+=(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5)/255.;
        }`}/>
  </mesh>;
}
