// Drifting points (stars, plankton, embers, snow) as instanced quads: they stretch into streaks at warp speed.
// Everything is computed in the vertex shader from a static seed buffer.
import * as THREE from 'three';
import { rng, QUAD, mesh } from './core.js';

export const POINT_COUNT = [450, 1300, 2600, 4200], BOKEH_COUNT = [8, 20, 36, 56];

export function pointsMesh(env, near) {
  const max = near ? BOKEH_COUNT[env.quality] : POINT_COUNT[env.quality], r = rng(near ? 77 : 7), g = new THREE.InstancedBufferGeometry(), b = QUAD();
  g.index = b.index; g.setAttribute('position', b.attributes.position);
  const A = new Float32Array(max * 4), B = new Float32Array(max * 4);
  for (let i = 0; i < max; i++) {
    const z = near ? -14 - 40 * r() : -24 - 360 * Math.pow(r(), .75); let x = r() * 2 - 1; if (near) x = Math.sign(x) * (.35 + .75 * Math.abs(x));
    A.set([x, r(), z, Math.pow(r(), near ? 1.5 : 5)], i * 4); B.set([r(), r(), r(), r()], i * 4);
  }
  g.setAttribute('aA', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('aB', new THREE.InstancedBufferAttribute(B, 4)); g.instanceCount = max;
  const mat = new THREE.ShaderMaterial({
    defines: { Q: env.quality, ...(near ? { NEAR: 1 } : {}) }, depthTest: !near, depthWrite: false,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    uniforms: env.starU = env.starU || { ...env.U, uC0: { value: new THREE.Color() }, uC1: { value: new THREE.Color() }, uC2: { value: new THREE.Color() }, uP: { value: new THREE.Vector4() }, uP2: { value: new THREE.Vector4() } },
    vertexShader: /* glsl */`
attribute vec4 aA,aB; uniform vec4 uView,uP,uP2; uniform vec2 uPx; uniform float uTime,uScroll,uWarp; uniform vec3 uC0,uC1,uC2;
varying vec2 vQ; varying vec3 vCol; varying vec3 vS;
// uP: drift rate, sway, twinkle, size. uP2: brightness, softness, near brightness, flutter speed
void main(){
  float H=(uView.x-aA.z)*uView.y,W=H*uView.z,span=2.4*H;
  float y=fract(aA.y-(uScroll*(.7+.6*aB.w)-uTime*uP.x*(.5+aB.z))/span)*span-1.2*H;
  float ph=aB.x*6.2831853,sw=uP.y*(1.-aA.z*.004);
  vec3 p=vec3(aA.x*W*1.08+sin(uTime*uP2.w*(.4+aB.z)+ph)*sw,y+cos(uTime*uP2.w*.7*(.4+aB.y)+ph*3.)*sw*.5,aA.z);
  float px=2.*H/uPx.y; // world size of one pixel at this depth
#ifdef NEAR
  float s=(.10+.42*aA.w)*(1.+.3*aB.y)*uP.w,soft=1.,br=uP2.z*(.35+.65*aB.w)*smoothstep(.25,.9,abs(aA.x));
#else
  float s0=mix(.75,3.4,aA.w)*uP.w*uPx.y/900.,s=max(s0,1.15)*px,soft=uP2.y,br=uP2.x*mix(.32,1.,aB.y)*(1.+3.*aA.w)*min(1.,(s0*s0)/1.3);
#endif
  float tw=mix(1.,.35+.65*pow(.5+.5*sin(uTime*(.7+2.6*aB.z)+ph*7.),2.),uP.z); br*=tw;
  float edge=smoothstep(.25,.85,abs(aA.x)); // over the play field: fewer and dimmer until warp
#ifdef NEAR
  br*=mix(edge,1.,min(uWarp*2.,1.));
#else
  float busy=step(.45,aB.z)*smoothstep(-150.,-40.,aA.z); br*=mix(mix(.50*(1.-busy),1.,edge),1.,min(uWarp*2.,1.));
#endif
  float wk=max(uWarp,0.);wk*=sqrt(wk);float len=s+wk*(3.+9.*aB.w)*(1.+aB.y);
  vec2 q=position.xy; p.x+=q.x*s; p.y+=q.y*len; vQ=q; vS=vec3(len/s,soft,aA.w);
  br*=mix(1.,1.5,uWarp)/(1.+.16*(len/s-1.));
  vec3 c=aB.x<.55?uC0:aB.x<.85?uC1:uC2; vCol=c*br;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`,
    fragmentShader: /* glsl */`
varying vec2 vQ; varying vec3 vCol; varying vec3 vS; uniform float uFadeAll;
void main(){
  vec2 q=vQ; q.y=sign(q.y)*max(abs(q.y)*vS.x-(vS.x-1.),0.); float d=length(q); if(d>1.)discard;
#ifdef NEAR
  float a=smoothstep(1.,.72,d)*(.55+.45*smoothstep(.3,.95,d))/(1.+(vS.x-1.)*.25)*mix(1.,1.-vQ.y*vQ.y,smoothstep(1.,3.,vS.x));
#else
  float core=exp(-d*d*9.),halo=(1.-d)*(1.-d); float a=mix(core*1.3,halo*.8,vS.y);
  #if Q>1
  if(vS.z>.45&&vS.y<.5){float x=max(0.,1.-abs(vQ.x)*14.)*(1.-abs(vQ.y))+max(0.,1.-abs(vQ.y)*14.)*(1.-abs(vQ.x));a+=x*x*.35;}
  #endif
#endif
  gl_FragColor=vec4(vCol*a*uFadeAll,0.);
}`
  });
  return mesh(g, mat, near ? -20 : -900);
}
