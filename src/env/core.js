// Shared plumbing of the environment: seeded rng, GLSL noise, baked detail texture, the instanced prop shader.
import * as THREE from 'three';

export const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const lerp = (a, b, k) => a + (b - a) * k;
export const clamp = (x, a, b) => x < a ? a : x > b ? b : x;

// Tileable 2D noise: p in [0,1]^2 is one tile, F an integer frequency.
export const NOISE = /* glsl */`
uvec2 pcg(uvec2 v){v=v*1664525u+1013904223u;v.x+=v.y*1664525u;v.y+=v.x*1664525u;v^=v>>16u;v.x+=v.y*1664525u;v.y+=v.x*1664525u;v^=v>>16u;return v;}
vec2 h22(ivec2 i,int per,int s){i=((i%per)+per)%per;uvec2 h=pcg(uvec2(i)+uvec2(uint(s)*7919u,uint(s)*104729u));return vec2(h&0xffffu)/65536.;}
float gd(ivec2 i,vec2 f,int per,int s){float a=h22(i,per,s).x*6.2831853;return dot(vec2(cos(a),sin(a)),f);}
float gn(vec2 p,int per,int s){vec2 i=floor(p),f=p-i,u=f*f*f*(f*(f*6.-15.)+10.);ivec2 k=ivec2(i);
 return mix(mix(gd(k,f,per,s),gd(k+ivec2(1,0),f-vec2(1,0),per,s),u.x),mix(gd(k+ivec2(0,1),f-vec2(0,1),per,s),gd(k+ivec2(1,1),f-vec2(1,1),per,s),u.x),u.y);}
float fbm(vec2 p,int F,int o,int s){float a=1.,r=0.;for(int i=0;i<o;i++){r+=a*gn(p*float(F),F,s+i);F*=2;a*=.52;}return r;}
float bil(vec2 p,int F,int o,int s){float a=1.,r=0.;for(int i=0;i<o;i++){r+=a*abs(gn(p*float(F),F,s+i));F*=2;a*=.5;}return r;}
float rid(vec2 p,int F,int o,int s){float a=.6,r=0.,w=1.;for(int i=0;i<o;i++){float n=1.-2.*abs(gn(p*float(F),F,s+i));n*=n;r+=a*n*w;w=clamp(n*1.4,0.,1.);F*=2;a*=.5;}return r;}
vec2 wor(vec2 p,int F,int s){p*=float(F);vec2 i=floor(p),f=p-i;float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);vec2 o=h22(ivec2(i+g),F,s);float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return vec2(a,b);}
vec2 warp(vec2 p,int F,float a,int o,int s){return p+a/float(F)*vec2(fbm(p,F,o,s),fbm(p,F,o,s+31));}
`;

// Full-screen pass helper for bakes.
const FSV = `void main(){gl_Position=vec4(position.xy,0.,1.);}`;
export class Baker {
  constructor(renderer) {
    this.r = renderer; this.scene = new THREE.Scene(); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.geo = new THREE.BufferGeometry(); this.geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    this.mesh = new THREE.Mesh(this.geo); this.mesh.frustumCulled = false; this.scene.add(this.mesh);
  }
  material(frag, uniforms = {}) { return new THREE.ShaderMaterial({ vertexShader: FSV, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false, blending: THREE.NoBlending, glslVersion: null }); }
  // y0..y1 (0..1): bake only a horizontal strip, so that heavy bakes can be spread over frames
  run(mat, target, y0 = 0, y1 = 1) {
    const r = this.r, old = r.getRenderTarget(), ac = r.autoClear, tm = r.toneMapping; r.autoClear = false; r.toneMapping = THREE.NoToneMapping;
    this.mesh.material = mat; const a = Math.floor(target.height * y0), b = Math.floor(target.height * y1);
    target.scissorTest = true; target.scissor.set(0, a, target.width, b - a); target.viewport.set(0, 0, target.width, target.height);
    r.setRenderTarget(target); r.render(this.scene, this.cam); r.setRenderTarget(old); r.autoClear = ac; r.toneMapping = tm;
  }
  dispose() { this.geo.dispose(); }
}

// RG = gradient (0.5 = flat), B = fbm height, A = crack distance (0 on the crack)
export function bakeDetail(baker, size) {
  const t = new THREE.WebGLRenderTarget(size, size, { depthBuffer: false, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, magFilter: THREE.LinearFilter, minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true });
  t.texture.anisotropy = 4;
  const m = baker.material(`${NOISE}
  float H(vec2 p){return fbm(warp(p,6,.5,2,3),6,6,11);}
  void main(){vec2 p=gl_FragCoord.xy/${size}.;float e=1./512.,h=H(p);vec2 g=vec2(H(p+vec2(e,0))-h,H(p+vec2(0,e))-h)/e;
   vec2 w=wor(warp(p,8,.5,3,50),7,40);vec2 w2=wor(warp(p,16,.4,2,60),17,44);
   float c=min((w.y-w.x)*1.15,(w2.y-w2.x)*1.1+.28);
   gl_FragColor=vec4(.5+g*.045,.5+h*.62,clamp(c,0.,1.));}`);
  baker.run(m, t); m.dispose(); return t;
}

// ---- props ---------------------------------------------------------------------------------------
// All props live in "root space": x right, y up, z toward the camera, camera at (0,0,uView.x). An instance is
// anchored in frustum-relative coordinates, wraps vertically in the shader and needs no CPU work at all.
export const INST = /* glsl */`
attribute vec4 iA; // nx (-1..1 of the frustum half width at that depth), phase 0..1, z, scale
attribute vec4 iQ; // base orientation
attribute vec4 iS; // spin axis, speed
attribute vec4 iR; // random, scroll rate, wobble, random2
uniform vec4 uView; // camera distance, tan(fov/2), aspect, prop scale
uniform float uTime,uScroll;
varying float vDepth; varying vec4 vR; varying vec2 vNx;
vec3 qrot(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
#ifndef SPAN
#define SPAN 1.5
#endif
float gScale;
vec3 anchor(){
  float H=(uView.x-iA.z)*uView.y; gScale=iA.w*uView.w; float R=gScale*SPAN,span=2.*(H+R);
  float y=fract(iA.y-uScroll*iR.y/span)*span-H-R; vR=iR;
  return vec3(iA.x*H*uView.z*mix(1.18,1.,smoothstep(.5,1.4,uView.z))+sin(uTime*.13+iR.x*40.)*iR.z,y+sin(uTime*.17+iR.w*40.)*iR.z*.6,iA.z);
}
vec4 spinQ(){float a=uTime*iS.w+iR.x*0.;vec4 s=vec4(iS.xyz*sin(a*.5),cos(a*.5));return vec4(s.w*iQ.xyz+iQ.w*s.xyz+cross(s.xyz,iQ.xyz),s.w*iQ.w-dot(s.xyz,iQ.xyz));}
`;
export const FRAG = /* glsl */`
uniform vec3 uKeyDir,uKeyCol,uRimCol,uRimDir,uAmbUp,uAmbDn,uHaze; uniform vec4 uView; uniform float uFade,uTime,uFogD,uBeat,uDanger; uniform sampler2D tDet;
varying float vDepth; varying vec4 vR; varying vec2 vNx; uniform float uPropK;
// props crossing the play field step back so that enemies and bullets stay on top; narrow screens are mostly play field
float corr(){return mix(uPropK,1.,smoothstep(.34,.92,abs(vNx.x/vNx.y))*mix(.40,1.,smoothstep(.5,1.5,uView.z)));}
vec3 qrot(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
vec4 det(vec3 p,vec3 n,out vec3 g){
  vec3 b=abs(n);
#if Q>0
  b=pow(b,vec3(4.));b/=b.x+b.y+b.z;
  vec4 x=texture2D(tDet,p.zy),y=texture2D(tDet,p.xz),z=texture2D(tDet,p.xy);
  g=vec3(0,x.g-.5,x.r-.5)*b.x+vec3(y.r-.5,0,y.g-.5)*b.y+vec3(z.r-.5,z.g-.5,0)*b.z;
  return x*b.x+y*b.y+z*b.z;
#else
  vec4 t; if(b.z>b.x&&b.z>b.y){t=texture2D(tDet,p.xy);g=vec3(t.rg-.5,0);}else if(b.x>b.y){t=texture2D(tDet,p.zy);g=vec3(0,t.g-.5,t.r-.5);}else{t=texture2D(tDet,p.xz);g=vec3(t.r-.5,0,t.g-.5);}
  return t;
#endif
}
vec3 light(vec3 alb,vec3 n,vec3 v,float ao,float rough,float spec){
  float nl=dot(n,uKeyDir),w=max(nl*.8+.2,0.);
  vec3 c=alb*(uKeyCol*w*w*1.3+mix(uAmbDn,uAmbUp,n.y*.5+.5)*ao);
  float f=pow(1.-max(dot(n,v),0.),3.); c+=uRimCol*f*(max(dot(n,uRimDir),0.)*.9+.1)*ao;
  vec3 h=normalize(uKeyDir+v); c+=uKeyCol*spec*pow(max(dot(n,h),0.),mix(90.,8.,rough))*max(nl,0.);
  return c;
}
// aerial perspective: distance fades a prop into whatever sky is painted behind it
vec4 aerial(vec3 c,float a){float t=exp(-vDepth*uFogD);c*=corr();c=mix(uHaze,c,.35+.65*t);a*=uFade*mix(.12,1.,smoothstep(0.,.9,t*1.25));return max(vec4(c*a,a),0.);}
`;
export function propMaterial(env, sec, { vert, frag, uniforms = {}, side = THREE.FrontSide, depthWrite = true, defines = {} }) {
  const u = { ...env.U, ...sec.U, ...uniforms };
  return new THREE.ShaderMaterial({
    vertexShader: INST + vert.replace(/}\s*$/, 'vNx=gl_Position.xw;}'), fragmentShader: FRAG + frag, uniforms: u, side, depthWrite, depthTest: true, defines: { Q: env.quality, ...defines },
    // premultiplied blending while staying in the opaque list, so the backdrop is always painted first
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor
  });
}
const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3();
// list: {nx, ph, z, s, rot:[x,y,z], axis:[x,y,z], spin, rate, wob, r}
export function instanced(base, list) {
  const g = new THREE.InstancedBufferGeometry(); g.index = base.index; for (const k in base.attributes) g.setAttribute(k, base.attributes[k]);
  // ny: wanted screen height (-1..1) at scroll 0 instead of a raw phase, sp: the SPAN of the material
  list = list.map(o => { if (o.ny === undefined) return o; const H = (52 - o.z) * .268, R = o.s * (o.sp || 1.5); return { ...o, ph: (o.ny * H + H + R) / (2 * (H + R)) }; });
  list = [...list].sort((a, b) => a.z - b.z); const n = list.length;
  const A = new Float32Array(n * 4), Qa = new Float32Array(n * 4), S = new Float32Array(n * 4), R = new Float32Array(n * 4);
  list.forEach((o, i) => {
    A.set([o.nx, o.ph, o.z, o.s], i * 4); _q.setFromEuler(_e.set(...(o.rot || [0, 0, 0]))); Qa.set([_q.x, _q.y, _q.z, _q.w], i * 4);
    _v.set(...(o.axis || [0, 1, 0])).normalize(); S.set([_v.x, _v.y, _v.z, o.spin || 0], i * 4); const r = o.r ?? ((i * .6180339) % 1); R.set([r, o.rate ?? 1, o.wob || 0, o.r2 ?? ((i * .7548777) % 1)], i * 4);
  });
  g.setAttribute('iA', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('iQ', new THREE.InstancedBufferAttribute(Qa, 4)); g.setAttribute('iS', new THREE.InstancedBufferAttribute(S, 4)); g.setAttribute('iR', new THREE.InstancedBufferAttribute(R, 4));
  g.instanceCount = n; return g;
}
export function mesh(geo, mat, order) { const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.matrixAutoUpdate = false; m.renderOrder = order; return m; }
export const QUAD = () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };

// Generic solid prop vertex stage. Geometry may carry aC (rgb colour, a = tag).
export const SOLID_V = /* glsl */`
attribute vec4 aC; varying vec3 vN,vP,vO,vNO; varying vec4 vC,vQt;
void main(){vec3 a=anchor();vec4 q=spinQ();vQt=q;vO=position;vNO=normal;vC=aC;vN=qrot(q,normal);vec3 p=a+qrot(q,position*gScale);vP=p;vDepth=-p.z;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;

export const SOLID_F = /* glsl */`varying vec3 vN,vP,vO,vNO; varying vec4 vC,vQt;
`;
