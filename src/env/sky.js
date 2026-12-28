// Painted skies. Each sector has its own heavy painting shader, baked once (in strips) into a tile that repeats
// vertically; per frame the sky costs one texture fetch on low and a handful on ultra.
import * as THREE from 'three';
import { NOISE } from './core.js';
import { GROUNDS } from './planets.js'; import { seaGrounds } from './seas.js'; import { shoreGrounds } from './shores.js';

const LIB = /* glsl */`
float sat(float x){return clamp(x,0.,1.);} 
vec3 ramp(float t,vec3 a,vec3 b,vec3 c,vec3 d){t=sat(t)*3.;return t<1.?mix(a,b,t):t<2.?mix(b,c,t-1.):mix(c,d,t-2.);}
// self shadowing: march the density towards the light
#define LIT(DF,p,L,ST,K,OUT) {float d0=DF(p),s=0.,w=1.;for(int i=1;i<=5;i++){float e=DF(p+L*ST*float(i)*(1.+.35*float(i)));s+=max(e-d0*.35,0.)*w;w*=.8;}OUT=exp(-s*K);}
float stars(vec2 p,int F,int s,float th){vec2 q=p*float(F),i=floor(q),f=q-i;ivec2 c=ivec2(i);vec2 h=h22(c,F,s),k=h22(c,F,s+5);float cl=sat(.55+1.5*fbm(p,4,2,s+9));float d=length(f-.15-.7*h),b=k.y*k.y;b*=b;
 return step(th+.25*(1.-cl),k.x)*(.10+1.5*b*b)*cl*(exp(-d*d*mix(420.,130.,b))+b*b*.05*exp(-d*9.));}
`;

export const SKIES = [
/* 0 Sığlık: sunlit shallow water that happens to be space */`
float D(vec2 p){vec2 q=warp(warp(p,2,.9,3,1),5,.5,3,9);return sat(.42+.75*fbm(q,3,6,20));}
float web(vec2 p,int F,int s){vec2 q=warp(p,F,.8,2,s);vec2 w=wor(q,F,s+3);return pow(sat(1.-(w.y-w.x)*1.25),5.);}
vec3 sky(vec2 p){
  float d=D(p),l;LIT(D,p,vec2(-.004,.011),1.,1.5,l)
  float big=.5+.5*fbm(p,2,3,70);
  vec3 c=mix(vec3(.002,.030,.060),vec3(.006,.105,.150),big);
  c+=ramp(d*1.15-.1,vec3(0),vec3(.004,.05,.075),vec3(.03,.24,.27),vec3(.30,.78,.72))*(.15+l*1.0);
  float s=rid(warp(p,3,1.1,4,33),4,5,40);c+=vec3(.06,.42,.42)*pow(s,3.)*.35*l;
  float w=web(p,7,80)*.7+web(p,13,90)*.4;c+=vec3(.12,.55,.52)*w*(.10+.55*d*d)*smoothstep(.2,.8,big);
  c+=vec3(.7,1.,1.)*(stars(p,46,101,.45)+stars(p,120,102,.45)*.5)*(1.-d*.7);
  return c;}`,
/* 1 Mercan: billowing coral cumulus over turquoise depth */`
float D(vec2 p){vec2 q=warp(p,2,.75,3,1);float b=bil(warp(q,5,.30,3,9),5,6,20);return sat((.66+.70*fbm(q,2,3,60))-b*.70);}
vec3 sky(vec2 p){
  float d=D(p),l;LIT(D,p,vec2(-.005,.009),1.,2.1,l)
  float big=sat(.5+.7*fbm(p,2,3,70));
  vec3 c=mix(vec3(.001,.020,.036),vec3(.004,.135,.155),big*big);
  float t=rid(warp(p,3,1.,4,33),3,5,40);c+=vec3(.01,.26,.27)*t*t*.30*big;
  float m=smoothstep(.40,.60,d),hue=sat(.5+1.1*fbm(p+.3,3,3,90));
  vec3 lo=mix(vec3(.085,.006,.050),vec3(.120,.016,.012),hue),hi=mix(vec3(1.05,.20,.30),vec3(1.12,.40,.10),hue);
  float body=pow(l,1.5)*smoothstep(.36,.95,d);
  vec3 cl=mix(lo,hi,sat(body*1.5+.16*smoothstep(.5,.9,d)));
  cl+=vec3(1.,.70,.45)*pow(l,6.)*smoothstep(.70,.98,d)*.55;
  cl=mix(cl,vec3(.02,.12,.14),.30*(1.-l)*(1.-hue));
  c=mix(c,cl,m);
  c+=hi*exp(-abs(d-.42)*26.)*.055;
  c+=vec3(1.,.95,.85)*(stars(p,46,101,.5)+stars(p,110,102,.5)*.5)*(1.-m);
  return c;}`,
/* 2 Medusa: silk veils folded over each other */`
float veil(vec2 p,int s,float k,out float e){vec2 q=warp(warp(p,2,1.1,3,s),4,.45,2,s+9);float f=fbm(q,2,3,s+20)*k+q.x*6.2831853*1.;float a=.5+.5*sin(f);e=pow(sat(1.-abs(cos(f*.5))),4.);
  float fine=.5+.5*fbm(warp(q,8,.4,2,s+40),16,3,s+44);return pow(a,1.8)*(.6+.55*fine);}
vec3 sky(vec2 p){
  float big=sat(.42+.85*fbm(p,2,3,70)),e1,e2,e3;big*=big*1.3;
  vec3 c=mix(vec3(.007,.004,.030),vec3(.045,.010,.105),big);
  float a=veil(p,1,6.,e1),b=veil(p+vec2(.37,.2),101,7.,e2),g=veil(p+vec2(.1,.63),201,8.,e3);
  c=c*(1.-.5*a)+vec3(.050,.016,.21)*a*a+vec3(.30,.12,.85)*e1*.10;
  c=c*(1.-.45*b*big)+vec3(.36,.022,.27)*b*b*big*.85+vec3(1.,.25,.70)*e2*.17*big;
  c+=vec3(.02,.09,.34)*g*g*(1.-big)*.55+vec3(.20,.50,1.)*e3*.07*(1.-big);
  float dk=rid(warp(p,3,1.2,4,300),3,5,310);c*=1.-.70*smoothstep(.50,1.05,dk);
  float core=pow(sat(.33+.95*fbm(warp(p,2,1.,3,400),2,4,410)),4.);c+=vec3(1.1,.30,.58)*core*.60;
  c+=vec3(1.,.85,1.)*(stars(p,46,101,.35)*1.2+stars(p,120,102,.35)*.6);
  return c;}`,
/* 3 Batık Filo: banks of green murk */`
float D(vec2 p){vec2 q=warp(warp(p,2,.8,3,1),6,.4,3,9);return sat(.45+.55*fbm(vec2(q.x,q.y*2.),2,2,20)+.5*fbm(q,6,5,27));}
vec3 sky(vec2 p){
  float d=D(p),l;LIT(D,p,vec2(-.006,.014),1.,1.5,l)
  float big=sat(.5+.7*fbm(p,2,3,70));
  vec3 c=mix(vec3(.004,.014,.011),vec3(.022,.066,.042),big);
  c+=mix(vec3(.010,.055,.040),vec3(.17,.26,.115),l*d)*d*(.2+.95*l)*.85;
  float st=fbm(warp(p,3,1.,3,140),12,4,150);c*=1.+.35*st;
  float dk=rid(warp(p,2,1.3,4,300),2,5,310);c*=1.-.55*smoothstep(.45,1.1,dk);
  c+=vec3(.6,.9,.6)*stars(p,90,101,.6)*.18;
  return c;}`,
/* 4 Kaynar: black smoke lit from inside by the vents */`
float D(vec2 p){vec2 q=warp(warp(p,2,.9,3,1),5,.45,3,9);return sat(.86-.95*bil(q,4,6,20)+.35*fbm(q,2,2,60));}
vec3 sky(vec2 p){
  float d=D(p),l;LIT(D,p,vec2(.003,-.012),1.,1.9,l)
  float heat=sat(.42+.95*fbm(warp(p,2,1.,3,70),2,3,75));heat*=heat;
  vec3 c=vec3(.012,.004,.004)+ramp(heat,vec3(.02,.002,.002),vec3(.16,.014,.004),vec3(.70,.11,.012),vec3(1.5,.55,.10))*.75;
  vec3 sm=mix(vec3(.010,.006,.008),vec3(.115,.040,.032),l*.6)+vec3(1.05,.20,.028)*pow(l,2.2)*heat*.95;
  float m=smoothstep(.26,.66,d);c=mix(c,sm,m*.96);
  vec2 q=warp(p,4,.9,4,200);vec2 w=wor(q,8,210);float ck=pow(sat(1.-(w.y-w.x)*3.2),4.);
  c+=vec3(2.2,.50,.06)*ck*smoothstep(.12,.5,heat)*.55*(1.-m*.6);
  float w2=pow(rid(warp(p,3,1.2,5,240),4,5,250),6.);c+=vec3(1.6,.36,.05)*w2*heat*.5;
  return c;}`,
/* 5 Buz: feather cirrus in pale light */`
vec2 wind(vec2 p){float e=.002;
  #define PSI5(q) (fbm(q,2,3,1)*.42)
  float a=PSI5(p+vec2(0,e))-PSI5(p-vec2(0,e)),b=PSI5(p+vec2(e,0))-PSI5(p-vec2(e,0));return vec2(1.05,.55)+vec2(a,-b)/(2.*e);}
float D(vec2 p){return sat(.5+.62*fbm(warp(p,3,.8,3,9),2,4,20));}
vec3 sky(vec2 p){
  vec2 q=p,r=p;float s=0.,g=0.,w=0.;
  for(int i=0;i<14;i++){vec2 v=wind(q);q+=v/(length(v)+.1)*.0052;vec2 u=wind(r);r-=u/(length(u)+.1)*.0070;float k=1.-float(i)/16.;s+=k*(gn(q*48.,48,20)+gn(r*48.,48,20)+.7*gn(r*96.,96,21));g+=k*(fbm(q,7,2,30)+fbm(r,7,2,30));w+=2.*k;}
  s/=w;g/=w;float d=D(p),l;LIT(D,p,vec2(-.006,.010),1.,1.2,l)
  float big=sat(.5+.8*fbm(p,2,3,70));
  vec3 c=mix(vec3(.018,.070,.140),vec3(.085,.205,.300),big);
  float f=smoothstep(.34,.95,d+g*1.0+s*1.3);
  c=mix(c,mix(vec3(.15,.27,.38),vec3(.78,.93,.98),pow(l,1.4))*(.55+.5*d),f*.62);
  c+=vec3(.42,.62,.72)*pow(sat(.32+s*2.6+g*.6),3.)*(.12+.5*f)*.8;
  c=mix(c,vec3(.27,.22,.44)*(.35+.9*d),.42*sat(fbm(p+.4,2,3,400)*1.5+.15));
  c+=vec3(1.)*stars(p,50,101,.45)*(1.-f)*.9;
  return c;}`,
/* 6 Kandilli: gold currents swirling through indigo, drawn as brush strokes (line integral convolution) */`
vec2 flow(vec2 p){float e=.002;
  #define PSI(q) (fbm(q,2,2,1)*.55+fbm(q,4,2,9)*.20)
  float a=PSI(p+vec2(0,e))-PSI(p-vec2(0,e)),b=PSI(p+vec2(e,0))-PSI(p-vec2(e,0));return vec2(a,-b)/(2.*e);}
vec3 sky(vec2 p){
  vec2 q=p,r=p;float s=0.,g=0.,w=0.;
  for(int i=0;i<13;i++){vec2 v=flow(q);v/=length(v)+.15;q+=v*.0045;vec2 u=flow(r);u/=length(u)+.15;r-=u*.0045;float k=1.-float(i)/15.;
    s+=k*(gn(q*64.,64,20)+gn(r*64.,64,20)+.8*(gn(q*128.,128,21)+gn(r*128.,128,21)));g+=k*(fbm(q,9,2,30)+fbm(r,9,2,30));w+=2.*k;}
  s/=w;g/=w;float psi=PSI(p),band=.5+.5*sin(psi*34.),sp=length(flow(p));
  float big=sat(.5+.75*fbm(warp(p,2,.8,3,60),2,3,70));
  vec3 c=mix(vec3(.007,.008,.040),vec3(.022,.035,.150),band*.7+s*1.2);
  c+=vec3(.03,.07,.26)*sat(.3+s*3.)*band*.55;
  float gold=smoothstep(.52,.95,band+g*1.1)*smoothstep(.40,.85,big);
  c=mix(c,ramp(.42+s*2.6+g*.9,vec3(.035,.014,.010),vec3(.34,.125,.016),vec3(.80,.36,.055),vec3(1.25,.78,.28)),gold*.42);
  float eye=exp(-sp*sp*2.6)*smoothstep(.5,.8,big);c+=vec3(1.1,.72,.28)*eye*.38;
  c*=.70+s*2.4;
  c+=vec3(1.,.93,.75)*(stars(p,46,101,.3)*1.3+stars(p,120,102,.3)*.7)*(1.-gold);
  return max(c,vec3(0));}`,
/* 7 Yıldız Yuvası: black velvet with mother-of-pearl interference */`
float D(vec2 p){vec2 q=warp(warp(p,2,1.0,2,1),4,.45,2,9);return fbm(q,2,3,20);}
vec3 film(float t){return vec3(.62,.42,.58)+vec3(.38,.30,.42)*cos(6.2831853*(t+vec3(.0,.18,.52)));}
vec3 sky(vec2 p){
  float d=D(p),e=.0025;vec2 g=vec2(D(p+vec2(e,0))-D(p-vec2(e,0)),D(p+vec2(0,e))-D(p-vec2(0,e)))/(2.*e);
  vec3 n=normalize(vec3(-g*.42,1.));float big=sat(.40+1.0*fbm(p,2,3,70));big*=big;
  vec3 L=normalize(vec3(-.55,.62,.42));float nl=sat(dot(n,L)),sp=pow(sat(dot(n,normalize(L+vec3(0,0,1)))),18.),r=1.-n.z;
  float weave=.5+.5*fbm(p,90,2,300);
  vec3 c=vec3(.0045,.0035,.0075)+vec3(.022,.013,.030)*nl*nl*big*(.8+.4*weave);
  vec3 f=mix(film(d*1.35+n.x*.30+n.y*.2),vec3(1.,.88,.74),.35);
  c+=f*(pow(r,1.2)*.30+sp*.42)*(.08+big)*(.75+.5*weave);
  float th=pow(rid(warp(p,2,1.1,4,240),3,5,250),9.);c+=vec3(1.,.66,.28)*th*.34*big;
  c+=vec3(1.,.90,.76)*(stars(p,46,101,.15)*1.3+stars(p,120,102,.10)*.8+stars(p+.3,200,104,.1)*.5);
  return c;}`
];

SKIES.push(...GROUNDS, ...seaGrounds(), ...shoreGrounds());
export function skyMaterial(baker, i) {
  return baker.material(`${NOISE}${LIB}uniform vec2 uRes;${SKIES[i]}
  void main(){vec2 p=gl_FragCoord.xy/uRes;gl_FragColor=vec4(min(sky(p),vec3(4.)),1.);}`, { uRes: { value: new THREE.Vector2() } });
}
// Drifting foreground veil, shared by all sectors (R density, G light), tinted at run time.
export function bakeWisps(baker, size) {
  const t = new THREE.WebGLRenderTarget(size, size, { depthBuffer: false, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping });
  const m = baker.material(`${NOISE}${LIB}
  float D(vec2 p){vec2 q=warp(warp(p,2,1.,3,1),5,.6,3,9);return sat(.34+.8*fbm(q,2,6,20));}
  void main(){vec2 p=gl_FragCoord.xy/${size}.;float d=D(p),l;LIT(D,p,vec2(-.006,.012),1.,1.6,l)
  gl_FragColor=vec4(smoothstep(.18,.95,d),l,.5+.5*fbm(p,3,4,90),1.);}`);
  baker.run(m, t); m.dispose(); return t;
}

export const TILE = 4; // screen heights covered by one sky tile / 2
const SCREEN_V = /* glsl */`varying vec2 vN;void main(){vN=position.xy;gl_Position=vec4(position.xy,.99999,1.);}`;
const tri = () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); return g; };
const UTIL = /* glsl */`
uniform vec4 uView,uCalm; uniform float uTime,uFade,uBeat,uDanger,uWarp,uSat,uNar; uniform vec3 uCorr; uniform vec2 uCam;
varying vec2 vN;
// 0 over the play field (x within about 12 units), 1 at the screen edge; narrow screens are mostly play field
float sideOf(vec2 n){return smoothstep(uCalm.x,uCalm.y,abs(n.x)+.06*n.y*n.y)*mix(uNar,1.,smoothstep(.5,1.5,uView.z));}
float dith(){return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));}
`;
// The sky itself. uCalm darkens the play corridor, uKnee caps its luminance.
export function skyMesh(env, sec, tex) {
  const mat = new THREE.ShaderMaterial({
    vertexShader: SCREEN_V, defines: { Q: env.quality }, depthTest: false, depthWrite: false,
    blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    uniforms: { ...env.U, ...sec.U, tSky: { value: tex } },
    fragmentShader: UTIL + /* glsl */`
uniform sampler2D tSky,tDet; uniform float uSkyV,uFlow; uniform vec3 uTop,uBot,uMulT,uMulB;
void main(){
  float asp=uView.z; vec2 n=vN; float zoom=mix(1.45,1.,smoothstep(.5,1.4,asp));
  vec2 uv=vec2(.5+n.x*asp*.25*zoom,n.y*.25*zoom*(1.-.25*uWarp))+uCam; uv.y+=uSkyV;
#if Q>1
  // the painting breathes: slow, smooth currents push the pigment around (periodic along the scroll)
  vec2 w=uv*6.2831853; float T=uTime*.09;
  vec2 f=vec2(sin(w.y*2.+w.x*1.3+T)+.5*sin(w.y*5.-w.x*3.1-T*1.6)+.22*sin(w.y*11.+w.x*7.+T*2.7),cos(w.x*2.3-w.y+T*1.2)+.5*cos(w.x*4.7+w.y*3.+T*1.9)+.22*cos(w.x*9.-w.y*8.-T*2.3));
  uv+=f*uFlow*.055;
  vec3 c=texture2D(tSky,uv).rgb;
  vec4 a=texture2D(tDet,uv+vec2(uTime*.002,0.)); c*=1.+(a.b-.5)*.16;
  float fine=texture2D(tDet,uv*6.).b-.5; c*=1.+fine*.13;  // keeps it crisp at 4K
#else
  vec3 c=texture2D(tSky,uv).rgb;
#endif
#if Q>0
  if(uWarp>.02){c=mix(c,(c+texture2D(tSky,uv+vec2(0,.012)).rgb+texture2D(tSky,uv+vec2(0,.026)).rgb+texture2D(tSky,uv+vec2(0,.044)).rgb)*.25,min(uWarp*1.6,1.));}
#endif
  float y=n.y*.5+.5; c*=mix(uMulB,uMulT,y); c+=uTop*pow(y,2.6)+uBot*pow(1.-y,3.);
  float side=sideOf(n);
  c*=mix(uCalm.z,1.,side); c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,mix(uSat,1.,side))*mix(uCorr,vec3(1.),side); float L=dot(c,vec3(.2126,.7152,.0722)),K=mix(uCalm.w,.95,side); c*=1./(1.+max(L-K*.55,0.)/K);
  c*=1.+uBeat*.05; c=mix(c,vec3(L*1.1,L*.5,L*.45)*.7+c*.35,uDanger*.35);
  c+=(dith()-.5)*.0035*sqrt(max(L,.0)+.02);
  gl_FragColor=vec4(max(c,vec3(0)),uFade);
}` });
  const m = new THREE.Mesh(tri(), mat); m.frustumCulled = false; return m;
}
// Air between the props and the play field: veils and light shafts in one pass.
export function airMesh(env, sec, wisps, order) {
  const mat = new THREE.ShaderMaterial({
    vertexShader: SCREEN_V, defines: { Q: env.quality, ...(sec.def.shafts ? { SHAFTS: 1 } : {}), ...(sec.def.aurora ? { AURORA: 1 } : {}) }, depthTest: false, depthWrite: false,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    uniforms: { ...env.U, ...sec.U, tW: { value: wisps } },
    fragmentShader: UTIL + /* glsl */`
uniform sampler2D tW,tDet; uniform float uAirV; uniform vec3 uW0,uW1,uShC; uniform vec4 uWk,uSh; // uWk: scale, amount, opacity, side bias; uSh: origin xy, spread, amount
void main(){
  float asp=uView.z; vec2 n=vN; float side=sideOf(n);
  vec2 uv=vec2(n.x*asp*.25,n.y*.25)*uWk.x+uCam*2.6+vec2(.17+uTime*.0011,uAirV);
  vec4 w=texture2D(tW,uv); float d=w.r*mix(1.,side,uWk.w); vec3 c=mix(uW0,uW1,w.g*w.g)*d*uWk.y*mix(.45,1.,side); float a=d*uWk.z;
#ifdef SHAFTS
  vec2 o=vec2(n.x*max(asp,.8),n.y)-uSh.xy; float an=o.x/max(-o.y,.05)*uSh.z,r=length(o);
  float s=texture2D(tDet,vec2(an*.21+uTime*.0016,.31+uTime*.0021)).b*texture2D(tDet,vec2(an*.47-uTime*.0025,.73)).b*4.;
  s=smoothstep(.75,1.75,s)*smoothstep(3.4,.4,r)*smoothstep(-.05,.35,-o.y); s*=.75+.5*w.b;
  c+=uShC*s*uSh.w*mix(.16,1.,side);
#endif
  c+=(dith()-.5)*.0025;
  gl_FragColor=vec4(c*uFade,a*uFade);
}` });
  const m = new THREE.Mesh(tri(), mat); m.frustumCulled = false; m.renderOrder = order; return m;
}
