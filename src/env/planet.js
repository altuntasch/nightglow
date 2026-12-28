// Analytic planet impostor: one quad, crisp limb at any resolution, atmosphere, rings with mutual shadows.
import * as THREE from 'three';
import { propMaterial, instanced, mesh, QUAD } from './core.js';
const V = /* glsl */`uniform float uExt;varying vec2 vQ;void main(){vec3 a=anchor();vQ=position.xy*uExt;vDepth=-a.z;gl_Position=projectionMatrix*modelViewMatrix*vec4(a+vec3(vQ*gScale,0.),1.);}`;
const F = /* glsl */`
#define sat(x) clamp(x,0.,1.)
varying vec2 vQ; uniform vec3 uA,uB,uC,uD,uAtm,uSun; uniform vec4 uRing,uSty; uniform mat3 uRot; uniform vec3 uRN,uRingC,uRingC2;
// uRing: inner, outer, opacity, density seed. uSty: banding, surface scale, night glow, atmosphere strength
float ringD(float r){float t=(r-uRing.x)/(uRing.y-uRing.x);if(t<0.||t>1.)return 0.;
  float a=texture2D(tDet,vec2(t*.83+uRing.w,.37)).b,b=texture2D(tDet,vec2(t*3.1+uRing.w,.71)).b;
  float gap=1.-smoothstep(.018,.0,abs(t-.62))*.95;
  return sat(smoothstep(.18,.8,a*.7+b*.5))*gap*smoothstep(0.,.05,t)*smoothstep(1.,.86,t);}

void main(){
  float r=length(vQ),aa=fwidth(r)*1.2; vec3 L=uSun; vec4 o=vec4(0);
  float lim=smoothstep(1.+aa,1.-aa,r);
  float zS=r<1.?sqrt(1.-r*r):0.;
  if(r<1.+aa){
    vec3 n=vec3(vQ,zS); if(r>=1.)n=normalize(vec3(vQ,0.)); vec3 p=uRot*n;
    float lat=asin(clamp(p.y,-1.,1.)),lon=atan(p.x,p.z)+uTime*.004; vec2 uv=vec2(lon*.15915*2.,lat*.3183)*uSty.y;
    vec4 t0=texture2D(tDet,uv*.5),t1=texture2D(tDet,uv*1.5+(t0.rg-.5)*.5);
    vec4 bn=texture2D(tDet,vec2(uv.x*.12+t0.r*.10,uv.y*1.3+(t1.g-.5)*.10));
    float h=mix(t0.b*.65+t1.b*.45,bn.b*.8+t1.b*.25,uSty.x);
#if Q>0
    vec4 t2=texture2D(tDet,uv*5.+(t1.rg-.5)*.6);h+=(t2.b-.5)*.22;
#endif
    vec3 c=mix(uA,uB,smoothstep(.30,.52,h));c=mix(c,uC,smoothstep(.50,.66,h));c=mix(c,uD,smoothstep(.66,.84,h));
    vec3 nn=normalize(n+vec3(t1.rg-.5,0.)*.35*(1.-uSty.x));
    float nl=dot(nn,L),d=smoothstep(-.12,.9,nl); d*=d*.4+.6;
    float sh=1.; if(uRing.z>0.){float k=-dot(n,uRN)/dot(L,uRN);if(k>0.){float rr=length(n+L*k);sh=1.-.8*ringD(rr)*uRing.z;}}
    vec3 col=c*d*sh; float f=pow(1.-zS,2.6); float g=smoothstep(-.35,.7,dot(n,L));
    col+=uAtm*f*g*uSty.w*1.5+uAtm*pow(1.-zS,1.)*g*.10*uSty.w; col+=c*uAmbUp*.5+uAtm*.02;
    col+=uB*uSty.z*smoothstep(.62,.8,t1.b)*smoothstep(.1,-.3,nl);
    vec3 hv=normalize(L+vec3(0,0,1));col+=uAtm*pow(max(dot(n,hv),0.),30.)*.25*(1.-h)*step(0.,L.z);
    o=vec4(col,1.)*lim;
  }
  { // atmosphere outside the limb
    vec2 q=vQ/max(r,.001);float g=smoothstep(-.55,.9,dot(q,normalize(L.xy))*length(L.xy)+L.z*.25);
    float e=max(r-1.,0.);vec3 h=uAtm*(exp(-e*26.)*.55+exp(-e*6.)*.12)*g*uSty.w*smoothstep(uExtF,1.,r);o.rgb+=h*(1.-lim);
  }
  if(uRing.z>0.){
    float zr=-(uRN.x*vQ.x+uRN.y*vQ.y)/uRN.z; float rr=length(vec3(vQ,zr)); float d=ringD(rr)*uRing.z;
    if(d>.001&&(r>1.||zr>zS)){
      vec3 P=vec3(vQ,zr);float b=dot(P,L),sh=1.;if(b<0.){float q=length(P-L*b);sh=mix(.04,1.,smoothstep(.96,1.04,q));}
      float t=(rr-uRing.x)/(uRing.y-uRing.x);vec3 rc=mix(uRingC,uRingC2,sat(t*1.2-.1+(texture2D(tDet,vec2(t*2.,.2)).b-.5)))*sh;
      rc*=.75+.5*texture2D(tDet,vec2(t*9.,.5)).b;
      float a=d*.92;o=vec4(rc*a+o.rgb*(1.-a),a+o.a*(1.-a));}
  }
  vec4 q=vec4(mix(uHaze*o.a,o.rgb,uHz),o.a);q.rgb*=corr();gl_FragColor=q*uFade;
}`;
const nrm = a => { const v = new THREE.Vector3(...a); return v.normalize(); };
export function planet(env, sec, order, o) {
  const ext = o.ring ? o.ring[1] * 1.02 : 1.7, e = new THREE.Euler(...(o.rot || [0, 0, .3])), m4 = new THREE.Matrix4().makeRotationFromEuler(e).invert();
  const v = x => ({ value: x instanceof Array ? new THREE.Vector3(...x) : x });
  const mat = propMaterial(env, sec, {
    vert: V, frag: 'uniform float uHz;uniform float uExtF;\n' + F, depthWrite: false, uniforms: {
      uExt: { value: ext }, uExtF: { value: ext }, uA: v(o.cols[0]), uB: v(o.cols[1]), uC: v(o.cols[2]), uD: v(o.cols[3]), uAtm: v(o.atm), uSun: { value: nrm(o.sun) }, uHz: { value: o.clear ?? .85 },
      uRing: { value: new THREE.Vector4(...(o.ring || [2, 3, 0, 0])) }, uSty: { value: new THREE.Vector4(...(o.style || [.5, 1, 0, 1])) }, uRot: { value: new THREE.Matrix3().setFromMatrix4(m4) },
      uRN: { value: nrm(o.ringN || [.25, .9, .3]) }, uRingC: v(o.ringC || [.5, .5, .5]), uRingC2: v(o.ringC2 || [.8, .8, .8])
    }
  });
  return mesh(instanced(QUAD(), [o]), mat, order);
}
