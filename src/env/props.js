// Prop materials and the meshes built from them.
import * as THREE from 'three';
import { rng, lerp, propMaterial, instanced, mesh, QUAD, SOLID_V, SOLID_F } from './core.js';
import * as G from './geo.js';

const c3 = a => ({ value: new THREE.Vector3(...a) });
const ADD = m => { m.blendDst = THREE.OneFactor; m.depthWrite = false; return m; };

// Up to high quality, instances that stay small on screen use a lighter model and are drawn first. Ultra keeps one model for all.
const SMALL = .085; // instance radius over its distance from the camera; .085 is about 170 px across on a 1080p screen
const byDetail = (L, q) => q > 2 ? [[L, 0]] : [[L.filter(o => o.s / (52 - o.z) < SMALL), 1], [L.filter(o => o.s / (52 - o.z) >= SMALL), 0]].filter(e => e[0].length);

// ---- coral ---------------------------------------------------------------------------------------
const CORAL_F = SOLID_F + /* glsl */`
void main(){
  vec3 g; vec4 d=det(vO*.85,vNO,g); vec3 v=normalize(vec3(0,0,uView.x)-vP),alb=vC.rgb; float glow=max(vC.a,0.),ao=.35+.65*smoothstep(.55,1.05,length(vO));
  vec3 no=normalize(vNO+g*(vC.a<-.5?.4:1.5));
  if(vC.a<-.5){float l=abs(sin(d.b*42.+vO.x*9.));alb*=mix(.35,1.35,smoothstep(.1,.7,l));}
  else alb*=.55+.9*d.b;
  vec3 n=qrot(vQt,no);
  vec3 c=light(alb,n,v,ao,.7,.18);
  #if Q>0
  float pol=smoothstep(.80,.92,texture2D(tDet,vO.xy*5.+vO.z*3.).b); c+=alb*pol*2.*ao;
  #endif
  c+=vC.rgb*glow*(.55+.35*sin(uTime*1.3+vO.x*5.+vR.x*30.));
  c+=alb*uRimCol*.10;
  gl_FragColor=aerial(c,1.);
}`;
export function* coralField(env, sec, order) {
  const q = env.quality, r = rng(11), V = q > 0 ? 3 : 2, n = [7, 10, 15, 20][q];
  const mat = propMaterial(env, sec, { vert: SOLID_V, frag: CORAL_F });
  for (let k = 0; k < V; k++) {
    const L = []; for (let i = 0; i < n; i++) {
      const s = (i + k) % 2 ? 1 : -1, t = i / n; let o;
      if (i < Math.max(2, n * .2)) o = { nx: s * lerp(.86, 1.12, r()), z: -27 - 10 * r(), s: 5.5 + 3 * r() };
      else if (t < .62) o = { nx: s * lerp(.50, 1.05, r()), z: -55 - 90 * r(), s: 4 + 7 * r() };
      else o = { nx: (r() * 2 - 1) * 1.05, z: -170 - 150 * r(), s: 5 + 9 * r() };
      L.push({ ...o, ph: ((i * .381966 + k * .27) + .03 * r()) % 1, rot: [r() * 6, r() * 6, r() * 6], axis: [r() - .5, r(), r() - .5], spin: (r() - .5) * .10, wob: .5 });
    }
    for (const [l, lod] of byDetail(L, q)) yield mesh(instanced(G.coralRock(100 + k * 7, q, lod), l), mat, order + k * .01 - lod * .5);
  }
}

// ---- floating boulders (basalt with cracks, frosted rock) -----------------------------------------
const ROCK_F = SOLID_F + /* glsl */`uniform vec3 uAlb,uGlow; uniform vec4 uRk; // crack width, glow, frost, spec
void main(){
  vec3 g; vec4 d=det(vO*.42,vNO,g); vec3 v=normalize(vec3(0,0,uView.x)-vP); vec3 no=normalize(vNO+g*1.1); vec3 n=qrot(vQt,no);
  vec3 g2; vec4 e=det(vO*1.7+.3,vNO,g2); n=normalize(n+qrot(vQt,g2)*.5);
  vec3 alb=uAlb*(.5+d.b*.7+e.b*.4); float fr=smoothstep(.1,.7,n.y+d.b*.6-.3)*uRk.z; alb=mix(alb,vec3(.75,.88,.95),fr);
  vec3 c=light(alb,n,v,.55+.45*d.a,.45,uRk.w);
  float heat=smoothstep(.15,.75,texture2D(tDet,vO.xy*.12+vR.x).b+.25*sin(uTime*.35+vR.x*20.)*.5);
  float ck=smoothstep(uRk.x,0.,d.a),hl=smoothstep(uRk.x*3.2,0.,d.a);
  c=mix(c,c*.35,hl*step(.01,uRk.y)*.7); c+=uGlow*(ck*ck*2.6+hl*hl*.30)*uRk.y*heat;
  gl_FragColor=aerial(c,1.);
}`;
export function* boulders(env, sec, order, o) {
  const q = env.quality, r = rng(o.seed || 5), V = q > 0 ? 3 : 2, mat = propMaterial(env, sec, { vert: SOLID_V, frag: ROCK_F, uniforms: { uAlb: c3(o.alb), uGlow: c3(o.glow || [0, 0, 0]), uRk: { value: new THREE.Vector4(o.crack || .05, o.glow ? 1 : 0, o.frost || 0, o.spec || .4) } } });
  const n = Math.round(o.n * [.5, .75, 1, 1.25][q] / V);
  for (let k = 0; k < V; k++) { const L = []; for (let i = 0; i < n; i++) { const far = i / n > .55, s = (i + k) % 2 ? 1 : -1; L.push({ nx: far ? (r() * 2 - 1) * 1.05 : s * lerp(o.x0 ?? .55, 1.08, r()), z: far ? -150 - 180 * r() : -45 - 90 * r(), s: (far ? 3 + 8 * r() : 2 + 5 * r()) * (o.size || 1), ph: (i * .381966 + k * .23) % 1, rot: [r() * 6, r() * 6, r() * 6], axis: [r() - .5, r() - .5, r() - .5], spin: (r() - .5) * .16, wob: .6 }); } for (const [l, lod] of byDetail(L, q)) yield mesh(instanced(G.facetRock(40 + k + (o.seed || 0), [3, 4, 5, 5][q] - lod - (lod && q > 1), 16), l), mat, order + k * .01 - lod * .5); }
}

// ---- jellyfish -----------------------------------------------------------------------------------
const JELLY_V = /* glsl */`
attribute vec4 aC; varying vec3 vN,vP; varying vec4 vC; varying float vPul;
float pulse(float ph){float x=fract(ph);return x<.35?sin(x/.35*1.5708):pow(1.-(x-.35)/.65,1.6);}
void main(){
  vec3 a=anchor();vec4 q=spinQ(); float ph=uTime*(.13+.05*iR.x)+iR.w; float sw=.10+.05*iR.x; vC=aC; vec3 p,n=normal; vPul=pulse(ph);
  // a slow sway of the whole animal, bending more towards the tentacle tips
  if(aC.w<.5){ float t=aC.x,k=pulse(ph-t*.10); p=position; p.xz*=1.-k*.20*t*t; p.y*=1.+k*.12; p.y+=k*.05; }
  else { float t=aC.x,L=normal.y,w=normal.x; vec3 b=position; float k=pulse(ph-.10); b.xz*=1.-k*.18; vec2 dir=normalize(b.xz+1e-4);
    float y=-t*L*(1.-.10*pulse(ph-.2-t*.3)); float e=t*t*.55+t*.15; float s1=sin(uTime*.45-t*4.2+aC.z*6.28+iR.x*9.),s2=sin(uTime*.33-t*3.1+aC.z*17.);
    p=b+vec3(s1*e*.55+dir.x*e*.22,y,s2*e*.55+dir.y*e*.22);
    if(aC.w>1.5){w*=(1.-t*.75)*(1.+.35*sin(t*26.+aC.z*40.-uTime*1.1));p.x+=sin(t*21.+aC.z*50.)*.05;} else w*=1.-t*.55;
    vec3 sd=vec3(cos(aC.z*6.28+t*3.),0.,sin(aC.z*6.28+t*3.));p+=sd*aC.y*w; n=vec3(0,0,1); }
  vN=qrot(q,n);p=a+qrot(q,p*gScale);p.y+=pulse(ph-.08)*gScale*.22;vP=p;vDepth=-p.z;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`;
const JELLY_F = /* glsl */`varying vec3 vN,vP; varying vec4 vC; varying float vPul; uniform vec3 uJ0,uJ1,uJ2; uniform float uJB;
void main(){
  vec3 v=normalize(vec3(0,0,uView.x)-vP),c; float a,t=vC.x; vec3 tn=mix(uJ0,uJ1,smoothstep(.2,.8,fract(vR.x*7.3)));
  if(vC.w<.5){
    float nv=min(1.,abs(dot(normalize(vN),v))),f=pow(1.-nv,2.2),ang=vC.z; vec4 m=texture2D(tDet,vec2(ang*.9549,t*1.4)+vR.x);
    float vein=pow(abs(cos(ang*8.+(m.r-.5)*1.4)),24.)*smoothstep(.12,.9,t),rim=smoothstep(.86,1.,t),freck=smoothstep(.62,.80,m.b)*(1.-t);
    if(vC.y<.5){ c=tn*(.10+f*1.05)+uJ1*(vein*.38+rim*.75)+uJ2*freck*.45; a=.13+f*.38+rim*.2; }
    else { float pet=pow(abs(cos(ang*2.)),1.6)*smoothstep(.10,.30,t)*smoothstep(.72,.42,t); c=uJ2*pet*1.15*(.65+.5*vPul)+tn*(f*.45+.05); a=.10+pet*.25; }
    c*=.70+.55*vPul*smoothstep(0.,1.,t)+.18*uBeat;
  } else if(vC.w<1.5){ t=clamp(t,0.,1.);float s=max(0.,1.-abs(vC.y)); float run=pow(.5+.5*sin(t*30.-uTime*1.6+vC.z*20.),8.); c=(tn*.35+uJ1*run*1.0)*(1.-t)*s; a=.10*(1.-t)*s; }
  else { t=clamp(t,0.,1.);float s=max(0.,1.-vC.y*vC.y); vec4 m=texture2D(tDet,vec2(vC.y*.2+vC.z*3.,t*2.2)); c=mix(uJ2,tn,.35)*(.14+.75*smoothstep(.45,.85,m.b))*(1.-t*t)*s; a=.22*(1.-t)*s; }
  float far=exp(-vDepth*uFogD); c*=uJB*(.25+.75*far); a*=.9*far; gl_FragColor=max(vec4(c*corr(),a),0.)*uFade;
}`;
export function jellies(env, sec, order, list, col, bright = 1) {
  const mat = propMaterial(env, sec, { vert: JELLY_V, frag: JELLY_F, side: THREE.DoubleSide, depthWrite: false, defines: { SPAN: '3.6' }, uniforms: { uJ0: c3(col[0]), uJ1: c3(col[1]), uJ2: c3(col[2]), uJB: { value: bright } } });
  return mesh(instanced(G.jelly(3, env.quality), list), mat, order);
}

// ---- weed and shoals -----------------------------------------------------------------------------
const WEED_V = /* glsl */`attribute vec4 aC; varying vec4 vC; varying vec3 vP,vN;
void main(){vec3 a=anchor();vec4 q=spinQ();float t=aC.x,an=normal.x,L=normal.y; float b=an+(sin(uTime*.5-t*3.+iR.x*30.+aC.z*9.)*.35+sin(aC.z*40.)*.9)*t; vec3 d=vec3(cos(an),sin(an),0.),e=vec3(cos(b),sin(b),sin(t*4.+aC.z*30.+uTime*.4)*.35);
 vec3 p=position+mix(d,e,t)*L*t; vec3 s=normalize(vec3(-e.y,e.x,.6*sin(t*7.+aC.z*25.))); float w=normal.z*pow(sin(min(t*1.05+.06,1.)*3.14159),.6)*(1.+.22*sin(t*34.+aC.z*30.)*1.); p+=s*aC.y*w; vC=aC; vN=qrot(q,normalize(cross(s,e))); p=a+qrot(q,p*gScale); vP=p; vDepth=-p.z; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
const WEED_F = /* glsl */`varying vec4 vC; varying vec3 vP,vN; uniform vec3 uG0,uG1;
void main(){vec3 v=normalize(vec3(0,0,uView.x)-vP),n=normalize(vN);if(dot(n,v)<0.)n=-n;float t=vC.x,mid=smoothstep(.16,.0,abs(vC.y)),ed=smoothstep(.72,1.,abs(vC.y));vec4 m=texture2D(tDet,vec2(vC.y*.25+vC.z*5.,t*1.3));
 vec3 alb=mix(uG0,uG1,t*.7+m.b*.3)*(.6+.6*m.b);vec3 c=light(alb,n,v,.5+.5*t,.4,.5);c+=alb*uKeyCol*.35*max(-dot(n,uKeyDir),0.)+uG1*(ed*.45+mid*.25+smoothstep(.72,.9,m.b)*.5)*(.4+.6*t);c*=mix(.42,1.,smoothstep(22.,70.,vDepth)); gl_FragColor=aerial(c,1.);}`;
export function weeds(env, sec, order, n, g0, g1) {
  const r = rng(21), mat = propMaterial(env, sec, { vert: WEED_V, frag: WEED_F, side: THREE.DoubleSide, uniforms: { uG0: c3(g0), uG1: c3(g1) } }), L = []; n = Math.round(n * [.6, .8, 1, 1.3][env.quality]);
  for (let i = 0; i < n; i++) { const near = i % 3 === 0; L.push({ nx: (i % 2 ? 1 : -1) * lerp(near ? .88 : .6, 1.08, r()), z: near ? -24 - 10 * r() : -50 - 80 * r(), s: near ? 5 + 3 * r() : 6 + 6 * r(), ph: (i * .381966 + .1) % 1, rot: [r() * .8 - .4, r() * .8 - .4, r() * 6.28], axis: [0, 0, 1], spin: (r() - .5) * .06, wob: .8 }); }
  return mesh(instanced(G.weed(4, env.quality), L), mat, order);
}
const FISH_V = /* glsl */`varying vec2 vQ; varying float vG; uniform vec4 uShoal;
void main(){ // iR.x = member seed, iS.xyz = shoal radii, iS.w = speed
  vec3 a=anchor(); float s=iR.x,t=uTime*iS.w*(.8+.4*fract(s*7.1))+s*6.2831853; vec2 e=vec2(cos(t),sin(t)); float w=.35+.65*sqrt(fract(s*13.7));
  vec3 c=vec3(e.x*iS.x*w,e.y*iS.y*w+sin(t*2.+s*9.)*iS.y*.18,sin(t+1.)*iS.z)*uView.w; vec2 d=normalize(vec2(-e.y*iS.x,e.x*iS.y+cos(t*2.+s*9.)*iS.y*.36)); 
  vec2 q=position.xy*vec2(1.45,.62); q.y*=.62+.38*abs(sin(t*1.7+s*5.)); q.y+=sin(uTime*7.+s*60.+q.x*2.)*.12*(q.x<0.?1.:.2); vec3 p=a+c; p.xy+=(d*q.x+vec2(-d.y,d.x)*q.y)*gScale*(.6+.8*fract(s*5.3)); vQ=position.xy; vG=pow(.5+.5*sin(t*3.+s*40.),6.); vDepth=-p.z; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
const FISH_F = /* glsl */`varying vec2 vQ; varying float vG; uniform vec4 uShoal;
void main(){float x=vQ.x,b=sqrt(max(0.,1.-pow((x-.2)/.8,2.)))*.8,tl=x<-.55?(-x-.5)*1.9:0.;float h=max(b*step(-.62,x),tl),a=smoothstep(h,h-.25,abs(vQ.y));if(a<.02)discard;float up=vQ.y*.5+.5;
 vec3 c=uShoal.rgb*(.12+.55*up*up+2.2*vG*smoothstep(.5,0.,abs(vQ.y-.15)));gl_FragColor=aerial(c,a*uShoal.a);}`;
export function shoal(env, sec, order, groups, col, alpha = .9) {
  const L = [], k = [.4, .7, 1, 1.3][env.quality]; groups.forEach((g, gi) => { const n = Math.round(g.n * k * .6); /* fewer, larger fish: small ones alias into scratches */ for (let i = 0; i < n; i++) L.push({ nx: g.nx, ph: g.ph, z: g.z, s: g.s, axis: [0, 0, 0], rot: [0, 0, 0], g, r: (i * .61803 + gi * .37) % 1 }); });
  const geo = instanced(QUAD(), L), S = geo.attributes.iS.array, A = geo.attributes.iA.array; // shoal radii travel in iS, the shared anchor must not depend on the member scale
  const by = [...L].sort((a, b) => a.z - b.z); by.forEach((o, i) => S.set([o.g.rx, o.g.ry, o.g.rx * .5, o.g.v], i * 4));
  return mesh(geo, propMaterial(env, sec, { vert: FISH_V, frag: FISH_F, side: THREE.DoubleSide, depthWrite: false, defines: { SPAN: '14.' }, uniforms: { uShoal: { value: new THREE.Vector4(...col, alpha) } } }), order);
}

// ---- wrecks --------------------------------------------------------------------------------------
const WRECK_F = SOLID_F + /* glsl */`
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){
  vec3 g; vec4 d=det(vO*.23+vR.x,vNO,g); vec3 v=normalize(vec3(0,0,uView.x)-vP); float tg=floor(vC.a+.5); vec3 no=vNO+g*(tg==2.?.18:.5),alb,em=vec3(0); bool back=!gl_FrontFacing; float ao=1.,sp=.35;
  float brk=abs(vO.x-.55)-.26-(d.b-.5)*1.1-vO.y*.14;             // the hull snapped in two
  if(tg<3.5&&brk<0.)discard;
  if(tg<1.5){
    float u=vC.x,w=abs(vC.y-.5)*2.; float hole=d.b+.22*(1.-d.a); if(hole>.96&&w>.12)discard; float edge=smoothstep(.88,.96,hole)+smoothstep(.22,.0,brk);
    vec2 pl=vec2(u*46.,w*15.); pl.x+=.5*mod(floor(pl.y),2.); vec2 f=abs(fract(pl)-.5); float seam=smoothstep(.44,.5,max(f.x,f.y)); float tone=h1(floor(pl));
    vec3 paint=w>.52?vec3(.20,.225,.20):vec3(.15,.05,.032); if(w>.50&&w<.545)paint=vec3(.42,.40,.32);
    alb=mix(paint,vec3(.10,.050,.022),smoothstep(.42,.62,d.b+tone*.12))*(.72+.4*tone)*(1.-.5*seam); alb=mix(alb,vec3(.015),edge*.8);
    alb=mix(alb,vec3(.045,.10,.035),smoothstep(.15,.8,normalize(vN).y+d.b*.5)*.8);
    for(int k=0;k<2;k++){vec2 q=vec2(u*(k==0?52.:40.),(w-(k==0?.86:.74))*22.);float id=h1(vec2(floor(q.x),float(k)));float r=length(vec2(fract(q.x)-.5,q.y));if(u>.08&&u<.90){float in_=smoothstep(.27,.22,r);alb=mix(alb,vec3(.3,.27,.18),smoothstep(.36,.31,r)*.6);alb=mix(alb,vec3(.006),in_);em+=in_*vec3(1.7,.85,.25)*step(.80,id)*(.55+.45*sin(uTime*(1.+id*3.)+id*50.));}}
    if(back){alb*=.35;ao=.4;em+=vec3(.42,.20,.05)*smoothstep(-.4,-1.2,vO.y)*.12*(1.+.3*sin(uTime*1.7+vO.x));}
  } else if(tg<2.5){
    alb=mix(vec3(.30,.31,.27),vec3(.12,.065,.035),smoothstep(.58,.80,d.b)); alb*=1.-.45*smoothstep(.44,.5,abs(fract(vO.y*2.8)-.5)); vec3 a=abs(vNO); vec2 q=(a.z>a.x?vO.xy:vO.zy)*vec2(4.6,5.6); if(a.y<.6){vec2 f=abs(fract(q)-.5);float in_=smoothstep(.24,.20,f.x)*smoothstep(.22,.18,f.y);float id=h1(floor(q)+floor(vR.x*9.));alb=mix(alb,vec3(.012,.018,.016),in_);em+=in_*vec3(1.6,.80,.24)*step(.84,id)*(.6+.4*sin(uTime*(.7+id*2.)+id*40.));}
  } else if(tg<3.5){alb=vec3(.10,.085,.055)*(.6+.8*step(.5,fract(vO.z*7.))*.3+d.b*.5);alb=mix(alb,vec3(.04,.09,.03),.5*d.b);
  } else if(tg<4.5){alb=mix(vec3(.13,.13,.115),vec3(.12,.05,.02),smoothstep(.4,.6,d.b));sp=.6;
  } else {alb=vec3(.1);em=vec3(3.4,1.7,.45)*(.7+.3*sin(uTime*2.+vR.x*30.));}
  vec3 n=normalize(qrot(vQt,normalize(no)));if(back)n=-n;
  float far=smoothstep(60.,170.,vDepth); vec3 c=light(alb*mix(1.,.6,far),n,v,ao,.5,sp*(1.-far))+em*(1.-.6*far); gl_FragColor=aerial(c,1.);
}`;
export function* wrecks(env, sec, order, lists) {
  const mat = propMaterial(env, sec, { vert: SOLID_V, frag: WRECK_F, side: THREE.DoubleSide, defines: { SPAN: '6.' } });
  for (let k = 0; k < lists.length; k++) yield mesh(instanced(G.wreck(60 + k, env.quality, k), lists[k]), mat, order + k * .01);
}

// ---- ice -----------------------------------------------------------------------------------------
const ICE_F = SOLID_F + /* glsl */`uniform vec3 uI0,uI1,uI2;
vec3 envI(vec3 r){float y=r.y*.5+.5;vec3 c=mix(uI0*.6,uI1,y*y);c+=uI2*smoothstep(.72,.92,dot(r,normalize(vec3(-.45,.75,.45))))*1.5;c+=vec3(.55,.50,.95)*smoothstep(.75,.95,dot(r,normalize(vec3(.9,-.1,.35))))*.7;return c;}
void main(){
  vec3 v=normalize(vec3(0,0,uView.x)-vP),n=normalize(vN); float along=vC.y,ed=abs(vC.x),f=pow(1.-abs(dot(n,v)),3.);
  vec3 rf=refract(-v,n,.76); vec4 a=texture2D(tDet,vO.xy*.55+rf.xy*.35+vR.x),b=texture2D(tDet,vO.zy*1.3+rf.xy*.8+vC.z);
  float crack=smoothstep(.16,.0,b.a)*.5+smoothstep(.10,.0,a.a)*.6,cloud=smoothstep(.45,.8,a.b);
  vec3 body=mix(uI0,uI1,pow(clamp(along,0.,1.),1.3)*.75+cloud*.25)*(.45+.75*vC.z); body=body*body*1.35+body*.25; body+=uI2*(crack*.30+cloud*.10+pow(clamp(along,0.,1.),4.)*.22)+envI(rf)*.18;
  vec3 c=mix(body*(uAmbUp*.9+uKeyCol*(.22+.5*max(dot(n,uKeyDir),0.))),envI(reflect(-v,n)),.10+.75*f);
  c+=uI2*smoothstep(.90,1.,ed)*(.18+.45*along)+uRimCol*f*.35; c+=uKeyCol*pow(max(dot(reflect(-v,n),uKeyDir),0.),40.)*(.10+.75*smoothstep(.35,.75,b.b));
  c*=mix(.35,1.,smoothstep(-.1,.35,along))*(.8+.4*a.b); c=c/(1.+c*.38); gl_FragColor=aerial(c,.96);
}`;
export function* iceField(env, sec, order, col) {
  const q = env.quality, r = rng(9), mat = propMaterial(env, sec, { vert: SOLID_V, frag: ICE_F, uniforms: { uI0: c3(col[0]), uI1: c3(col[1]), uI2: c3(col[2]) } }), V = q > 0 ? 3 : 2, n = [7, 10, 14, 18][q];
  for (let k = 0; k < V; k++) { const L = []; for (let i = 0; i < n; i++) { const s = (i + k) % 2 ? 1 : -1, t = i / n, o = t < .28 ? { nx: s * lerp(.95, 1.16, r()), z: -26 - 10 * r(), s: 7 + 5 * r() } : t < .7 ? { nx: s * lerp(.66, 1.10, r()), z: -55 - 80 * r(), s: 7 + 11 * r() } : { nx: (r() * 2 - 1) * 1.05, z: -170 - 140 * r(), s: 6 + 12 * r() }; const out_ = t < .7 ? s * (1.0 + .7 * r()) : r() * 6.28; L.push({ ...o, ph: (i * .381966 + k * .31 + .02 * r()) % 1, rot: [(r() - .5) * .9 + .3, r() * 6.28, out_], axis: [r() - .5, 1, r() - .5], spin: (r() - .5) * .05, wob: .5 }); } yield mesh(instanced(G.crystals(30 + k * 3, [7, 10, 14, 18][q] - k * 2), L), mat, order + k * .01); }
}
const AUR_V = /* glsl */`varying vec2 vQ; varying float vF; varying float vS2;
void main(){ float x=position.x,k=iR.x*6.; float z=iA.z,H=(uView.x-z)*uView.y; float a=x*3.2+k; float wv=sin(a+uTime*.11)*.20+sin(a*2.3-uTime*.17+k)*.09+sin(a*5.1+uTime*.23)*.03; float dz=cos(a*1.7+uTime*.09)*30.;
 vec3 p=vec3(x*H*max(uView.z,.9)*1.25,H*(iA.y+wv+position.y*iA.w*(.8+.3*sin(a*1.9+uTime*.2))),z+dz); vQ=vec2(x*2.+k,position.y); vF=.5+.5*sin(a*1.4+uTime*.21); vS2=smoothstep(.1,.8,abs(x)); vR=iR; vDepth=-z; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
const AUR_F = /* glsl */`varying vec2 vQ; varying float vF; varying float vS2; uniform vec3 uK0,uK1;
void main(){float y=clamp(vQ.y,0.,1.); float r=texture2D(tDet,vec2(vQ.x*1.1+uTime*.006,.2+y*.03)).b*.6+texture2D(tDet,vec2(vQ.x*3.7-uTime*.011,.6+y*.02)).b*.5; r=smoothstep(.35,.85,r); float b=smoothstep(0.,.07,y)*pow(1.-y,1.7)*(.35+r*1.3)+exp(-abs(y-.06)*40.)*.5; vec3 c=mix(uK0,uK1,smoothstep(.08,.75,y+r*.12))*b*(.25+.75*vF)*mix(.30,1.,vS2)*vR.w*(1.+.2*uBeat)*corr(); gl_FragColor=vec4(c*uFade,0.);}`;
export function aurora(env, sec, order, list, k0, k1) {
  const n = [40, 80, 140, 200][env.quality], g = new THREE.BufferGeometry(), P = [], I = []; for (let i = 0; i <= n; i++) { P.push(i / n * 2 - 1, 0, 0, i / n * 2 - 1, 1, 0); if (i < n) { const a = i * 2; I.push(a, a + 2, a + 3, a, a + 3, a + 1); } } g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setIndex(I);
  return mesh(instanced(g, list), ADD(propMaterial(env, sec, { vert: AUR_V, frag: AUR_F, side: THREE.DoubleSide, uniforms: { uK0: c3(k0), uK1: c3(k1) } })), order);
}

// ---- basalt canyon -------------------------------------------------------------------------------
const COL_V = /* glsl */`attribute vec4 aC,aK; varying vec4 vC; varying vec3 vN,vP; varying float vRise,vHot; varying vec2 vLc;
float h2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float v2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
void main(){
  float H1=(uView.x+130.)*uView.y,span=2.3*H1,sp=span/ROWS,r=sp/1.7320508,W0=(uView.x+95.)*uView.y*uView.z*.44,W1=(uView.x+18.)*uView.y*uView.z*1.12;
  float col=aK.y,row=aK.z; float y=fract((row+.5*mod(col,2.))/ROWS-uScroll*.8/span)*span-.5*span; float x0=min(W0,W1-r*2.); float x=x0+col*1.5*r;
  float ang=6.2831853*row/ROWS; float nz=v2(vec2(col*.45+aK.x*20.,cos(ang)*4.+30.)+vec2(0.,sin(ang)*4.)),nr=h2(vec2(col+aK.x*31.,row));
  float t=(x-x0)/max(W1-x0,r)+(nz-.5)*.9; float zt=mix(-128.,-26.,pow(clamp(t,0.,1.),.62))+(nr-.5)*11.; zt=min(zt,-19.);
  vec3 p=position; float len=46.; p.xy*=r*1.01; p.z=p.z*len; vec3 n=normal;
  // tops lean towards the canyon, like broken organ pipes
  float ln=.10; p.x-=ln*p.z*0.; p+=vec3(aK.x*x,y,zt); vC=aC; vN=n; vP=p; vRise=nr; vHot=v2(vec2(col*.6+aK.x*9.,cos(ang)*3.+10.)+vec2(0.,sin(ang)*3.)); vLc=vec2(col*7.1,row*3.7); vR=vec4(nr); vDepth=-p.z; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`;
const COL_F = /* glsl */`varying vec4 vC; varying vec3 vN,vP; varying float vRise,vHot; varying vec2 vLc; uniform vec3 uGlow;
void main(){
  vec3 v=normalize(vec3(0,0,uView.x)-vP),n=normalize(vN); bool cap=vC.a>.25; vec2 uv=cap?vP.xy*.10+vLc:vec2(vC.z*.35+vLc.x,vP.z*.045);
  vec4 d=texture2D(tDet,uv); vec3 g=vec3(d.rg-.5,0.); n=normalize(n+(cap?g*1.1:vec3(0.,g.y,g.x)*1.2)); vec3 alb=vec3(.040,.034,.040)*(.45+1.1*d.b)*(.6+.8*vRise);
  float dn=cap?0.:clamp(vC.y,0.,1.)*46.,ex=min(abs(vC.x),1.);                                        // depth below the top of this column
  float hot=smoothstep(.36,.82,vHot+.10*sin(uTime*.4+vLc.y)),far=smoothstep(4.,30.,dn);
  vec3 c; if(cap)c=light(alb,n,v,1.,.55,.35); else { float w=max(dot(n,uKeyDir)*.7+.3,0.),up=exp(-dn*.10); c=alb*(uKeyCol*w*w*1.6*up+uAmbUp*.55*up+uAmbDn*.35); c+=uKeyCol*.10*pow(max(dot(n,normalize(uKeyDir+v)),0.),22.)*up*d.b; }
  float seam=cap?0.:pow(ex,14.)/(1.+7.*fwidth(vC.x)),joint=cap?0.:smoothstep(.86,1.,abs(sin(vP.z*.33+vLc.y+d.b*1.5)));
  c*=1.-.6*max(joint,smoothstep(.8,1.,ex)*.7);
  if(cap){ float ed=smoothstep(.90,1.,ex); c*=1.-.35*ed; c+=uGlow*hot*(smoothstep(.10,.0,d.a)*1.5*step(.50,vRise)); c+=uRimCol*alb*smoothstep(.80,.9,ex)*(1.-ed)*2.6; }
  else { float cr=smoothstep(.07,.0,d.a)*smoothstep(.35,.6,d.b+hot*.2); c+=uGlow*(seam*(.02+1.25*hot*smoothstep(1.,16.,dn)) + joint*seam*hot*.8 + cr*hot*.9*smoothstep(0.,10.,dn) + far*far*(.05+.16*d.b)*(.08+hot)); }
  float fd=1.-smoothstep(30.,45.,dn); gl_FragColor=aerial(c*(cap?.48:.42),cap?1.:max(fd,.0));
}`;
export function canyon(env, sec, order, glow) {
  const q = env.quality, rows = [36, 40, 44, 46][q], cols = [9, 11, 12, 14][q], L = []; for (const s of [-1, 1]) for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) L.push(s, c, r, 0);
  const b = G.hexColumn(), g = new THREE.InstancedBufferGeometry(); g.index = b.index; for (const k in b.attributes) g.setAttribute(k, b.attributes[k]); g.setAttribute('aK', new THREE.InstancedBufferAttribute(new Float32Array(L), 4)); g.instanceCount = L.length / 4;
  return mesh(g, propMaterial(env, sec, { vert: COL_V, frag: COL_F, side: q > 2 ? THREE.DoubleSide : THREE.FrontSide, defines: { ROWS: rows + '.' }, uniforms: { uGlow: c3(glow) } }), order);
}

// ---- lighthouse ----------------------------------------------------------------------------------
const LH_F = SOLID_F + /* glsl */`
#ifdef RING
#define KB 1.75
#define KN .05
#else
#define KB 1.05
#define KN .25
#endif
uniform vec3 uLamp;
vec3 envL(vec3 r){float y=r.y*.5+.5;vec3 c=mix(vec3(.05,.045,.10),vec3(.10,.13,.34),y);c+=vec3(1.5,1.05,.55)*smoothstep(.62,.80,dot(r,normalize(vec3(-.62,.42,.66))));c+=vec3(.25,.35,1.1)*smoothstep(.55,.9,dot(r,normalize(vec3(.95,.05,.15))));c+=vec3(.55,.30,.12)*smoothstep(.12,.0,abs(r.y+.12))*.7;return c;}
void main(){
  vec3 g; vec4 d=det(vO*.55,vNO,g); vec3 v=normalize(vec3(0,0,uView.x)-vP); float tg=floor(vC.a+.5); vec3 alb=vC.rgb,c; float el=smoothstep(1.4,.0,abs(vO.y-8.05))*smoothstep(3.,.6,length(vO.xz));
  if(tg>.5&&tg<1.5){ vec3 n=normalize(qrot(vQt,normalize(vNO+g*KN))); float f=pow(1.-max(dot(n,v),0.),5.); c=envL(reflect(-v,n))*mix(alb*vec3(1.,.92,.75),vec3(1.),f)*(.55+.6*d.b)*KB+alb*uKeyCol*max(dot(n,uKeyDir),0.)*.35; c=mix(c,vec3(.05,.09,.08),smoothstep(.62,.8,d.b)*.35);
#ifdef RING
    if(abs(vNO.z)>.5){float rr=length(vO.xy),a=atan(vO.x,vO.y)*57.29578,t=(rr-.90)/.10; float l=smoothstep(.42,.5,abs(fract(a*.5)-.5))*step(t,.35)+smoothstep(.46,.5,abs(fract(a*.1)-.5))*step(t,.62); l+=smoothstep(.06,.03,abs(t-.68))+smoothstep(.05,.02,abs(t-.93))+smoothstep(.05,.02,abs(t-.06)); float o=smoothstep(.10,.07,abs(length(vec2((fract(a*.0666)-.5)*2.4,(t-.81)))-.05)); c*=1.-.72*clamp(l+o*step(.7,t),0.,1.);}
#endif
  }
  else if(tg>2.5&&tg<3.5){ float lens=.65+.35*sin(vO.y*46.); c=uLamp*(1.9+lens*1.1); }
  else { vec3 n=normalize(qrot(vQt,normalize(vNO+g*.28))); alb*=.72+.45*d.b; alb*=1.-.28*smoothstep(.5,.75,texture2D(tDet,vec2(atan(vO.x,vO.z)*.3183,vO.y*.06)).b); alb*=1.-.25*smoothstep(.45,.5,abs(fract(vO.y*3.)-.5)); float em=0.;
    if(tg>3.5){ float a=atan(vO.x,vO.z),rows=vO.y*1.25+a*.4775; vec2 q=vec2(a*1.2732,rows); vec2 f=fract(q)-.5; float k=length(vO.xz)*.9+.2;f.x*=k;float w=smoothstep(.13,.11,length(vec2(f.x,max(abs(f.y+.02)-.13,0.)))),fr=smoothstep(.20,.18,length(vec2(f.x,max(abs(f.y+.02)-.13,0.)))); float id=fract(sin(dot(floor(q),vec2(12.9,78.2)))*4375.); alb=mix(alb,vec3(.72,.46,.17),fr*.8); alb=mix(alb,vec3(.02),w); em=w*step(.25,id); }
    c=light(alb,n,v,1.,.4,.45)+vec3(2.2,1.15,.36)*em*.9; }
  c+=uLamp*el*alb*.55; gl_FragColor=aerial(c,1.);
}`;
export function lighthouses(env, sec, order, list, lamp) {
  const g = G.lighthouse(env.quality), a = g.attributes.position.array; for (let i = 1; i < a.length; i += 3) a[i] -= 4; // centred on its middle for wrapping
  return mesh(instanced(g, list), propMaterial(env, sec, { vert: SOLID_V.replace('vO=position', 'vO=position+vec3(0,4,0)'), frag: LH_F, defines: { SPAN: '8.' }, uniforms: { uLamp: c3(lamp) } }), order);
}
export function rings(env, sec, order, list, span, lamp) { return mesh(instanced(G.astrolabe(env.quality), list), propMaterial(env, sec, { vert: SOLID_V, frag: LH_F, defines: { SPAN: span, RING: 1 }, uniforms: { uLamp: c3(lamp) } }), order); }
const BEAM_V = /* glsl */`varying vec2 vQ; varying float vFace,vL; uniform vec4 uB; // speed, length, base radius, end radius
void main(){ vec3 a=anchor(); float an=uTime*uB.x+position.z*3.14159265+iR.x*0.; vec3 d=vec3(sin(an),.035*sin(an*.5),cos(an)); d=qrot(iQ,d); vec3 o=a+qrot(iQ,vec3(0.,4.05,0.))*gScale; float L=uB.y*gScale; if(d.z>0.)L=min(L,(-20.-o.z)/d.z);
 vec3 v=normalize(vec3(0,0,uView.x)-o); vec3 s=normalize(cross(d,v)+1e-4); float t=position.x; vec3 p=o+d*L*t+s*position.y*mix(uB.z,uB.w,t)*gScale; vQ=vec2(t,position.y); vFace=pow(max(dot(d,v),0.),6.); vL=L/(uB.y*gScale); vDepth=-a.z; vR=iR; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
const BEAM_F = /* glsl */`varying vec2 vQ; varying float vFace,vL; uniform vec3 uLamp; uniform float uBI;
void main(){ float t=vQ.x,y=vQ.y; float a=exp(-y*y*4.5)*(1.-y*y),core=exp(-y*y*40.); float fall=(1.-t)*(1.-t)*.6+.4*(1.-t); vec4 n=texture2D(tDet,vec2(t*1.4-uTime*.012,y*.22+uTime*.01)),m=texture2D(tDet,vec2(t*3.3+uTime*.02,y*.5)); float dust=.45+n.b*.75+(m.b-.5)*.5; vec3 c=uLamp*(a*.30*dust+core*.18*(1.-t))*fall*(1.-.55*vFace)*uBI*(1.+.25*uBeat); c=c/(1.+c*.9)*mix(.45,1.,corr()); gl_FragColor=vec4(c*uFade,0.);}`;
export function beams(env, sec, order, list, lamp, p, k) {
  const g = new THREE.BufferGeometry(), P = [], I = []; for (const s of [0, 1]) for (let i = 0; i <= 12; i++) { const b = P.length / 3; P.push(i / 12, -1, s, i / 12, 1, s); if (i < 12) I.push(b, b + 2, b + 3, b, b + 3, b + 1); } g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setIndex(I);
  return mesh(instanced(g, list), ADD(propMaterial(env, sec, { vert: BEAM_V, frag: BEAM_F, side: THREE.DoubleSide, defines: { SPAN: '8.' }, uniforms: { uLamp: c3(lamp), uB: { value: new THREE.Vector4(...p) }, uBI: { value: k } } })), order);
}
// soft glow sprites; off = offset in units of the instance scale
export function glows(env, sec, order, list, col, { span = '1.5', off = [0, 0, 0], size = 1, halo = 0, power = 1, flick = 0 } = {}) {
  return mesh(instanced(QUAD(), list), ADD(propMaterial(env, sec, {
    defines: { SPAN: span, ...(halo ? { HALO: 1 } : {}) }, uniforms: { uCol: c3(col), uOff: c3(off), uSz: { value: size }, uPw: { value: power }, uFl: { value: flick } },
    vert: `uniform vec3 uOff;uniform float uSz;varying vec2 vQ;void main(){vec3 a=anchor()+qrot(iQ,uOff)*gScale;a.xy+=position.xy*uSz*gScale;vQ=position.xy;vDepth=-a.z;gl_Position=projectionMatrix*modelViewMatrix*vec4(a,1.);}`,
    frag: `uniform vec3 uCol;uniform float uPw,uFl;varying vec2 vQ;void main(){float r=length(vQ);if(r>1.)discard;vec3 c;
#ifdef HALO
 float h=exp(-pow((r-.52)*26.,2.))*.5+smoothstep(.50,.62,r)*pow(1.-r,2.)*1.1; vec3 rb=vec3(exp(-pow((r-.500)*34.,2.)),exp(-pow((r-.520)*34.,2.)),exp(-pow((r-.540)*34.,2.))); float dog=exp(-vQ.y*vQ.y*260.)*exp(-pow((abs(vQ.x)-.53)*13.,2.)); float pil=exp(-vQ.x*vQ.x*900.)*pow(1.-abs(vQ.y),2.)+exp(-vQ.y*vQ.y*1600.)*pow(1.-abs(vQ.x),2.)*.8; c=uCol*(exp(-r*r*900.)*7.+exp(-r*24.)*1.2+pow(max(1.-r,0.),3.)*.20+h*.20+pil*.22)+rb*uCol*.20+vec3(1.1,.95,.8)*dog*.8;
#else
 c=uCol*(exp(-r*r*40.)*1.0+pow(1.-r,3.)*.28);
#endif
 c*=uPw*(1.-uFl*(.5+.5*sin(uTime*2.1+vR.x*40.))); gl_FragColor=vec4(c*uFade*exp(-vDepth*uFogD*.5),0.);}` })), order);
}

// ---- the nest ------------------------------------------------------------------------------------
const NEST = /* glsl */`attribute vec4 aK; // side*(0..1 offset), seed, seed2, z
vec3 strand(float yy,float span,out float W){ float z=aK.w,s=sign(aK.x),k=6.2831853/span; W=(uView.x-z)*uView.y*uView.z; float am=(uView.x-z)*uView.y*.115*mix(.6,1.,uView.w);
 float x=s*(W*(.80+.42*abs(aK.x)))+am*(sin(yy*k*3.+aK.y*6.28)+.42*sin(yy*k*(aK.z<.5?5.:7.)+aK.z*25.)+.10*sin(yy*k*11.+aK.y*50.)); return vec3(x,0.,z+am*.9*cos(yy*k*4.+aK.z*9.)); }`;
const STR_V = NEST + /* glsl */`varying vec3 vN,vP; varying vec2 vU; uniform float uWd;
void main(){ float H=(uView.x-aK.w)*uView.y,span=2.4*H,y=(position.x-.5)*span,yy=y+uScroll,W; vec3 p=strand(yy,span,W); float W2; vec3 q=strand(yy+.5,span,W2); vec3 T=normalize(vec3(q.x-p.x,.5,q.z-p.z)),A=normalize(cross(T,vec3(0,0,1))),B=cross(A,T); float th=position.y*6.2831853; vec3 n=A*cos(th)+B*sin(th); float w=uWd*(.22+1.7*aK.z*aK.z*aK.z)*(1.+.25*sin(yy*.8+aK.y*30.))*uView.w; p.y=y; p+=n*w; vN=n; vP=p; vU=vec2(position.y,yy*.05+aK.y*7.); vR=vec4(aK.y); vDepth=-p.z; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
const STR_F = /* glsl */`varying vec3 vN,vP; varying vec2 vU; vec3 film(float t){return .5+.5*cos(6.2831853*(t+vec3(.02,.36,.68)));}
void main(){ vec4 d=texture2D(tDet,vec2(vU.x*1.+vU.y*1.6,vU.y)); vec3 v=normalize(vec3(0,0,uView.x)-vP),n=normalize(vN+vec3(d.rg-.5,0.)*.9); float f=pow(1.-max(dot(n,v),0.),2.5); vec3 alb=mix(vec3(.014,.010,.018),vec3(.075,.045,.022),d.b); vec3 c=light(alb,n,v,.5+.5*d.a,.35,.7); c+=film(vU.y*1.2+d.b*.5+f*.6)*f*.22; float gl=smoothstep(.05,.0,abs(fract(vU.x*3.+vU.y*2.2)-.5)-.02); float vein=smoothstep(.055,.0,d.a)*smoothstep(.4,.7,d.b); c+=vec3(1.4,.80,.28)*(gl*.10+vein*.75); gl_FragColor=aerial(c,1.);}`;
export function nest(env, sec, order, n) {
  const q = env.quality, r = rng(31), S = [90, 130, 170, 300][q], R = [4, 5, 6, 8][q], P = [], I = []; for (let i = 0; i <= S; i++) for (let j = 0; j <= R; j++) { P.push(i / S, j / R, 0); if (i < S && j < R) { const a = i * (R + 1) + j; I.push(a, a + R + 1, a + R + 2, a, a + R + 2, a + 1); } }
  const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); b.setIndex(I); n = Math.round(n * [.45, .7, 1, 1.3][q]);
  const adrift = r => { const x = r() * 2 - 1, side = Math.abs(x); return [x, r(), r(), -90 - 300 * Math.pow(r(), .6), r(), Math.pow(r(), 4) * (side > .5 ? 1 : .16), r(), 0]; }; const K = []; for (let i = 0; i < n; i++) K.push([(i % 2 ? 1 : -1) * (.02 + .98 * r()), r(), r(), -32 - 190 * Math.pow(r(), 1.3)]); K.sort((a, b) => a[3] - b[3]);
  const g = new THREE.InstancedBufferGeometry(); g.index = b.index; g.setAttribute('position', b.attributes.position); g.setAttribute('aK', new THREE.InstancedBufferAttribute(new Float32Array(K.flat()), 4)); g.instanceCount = n;
  const st = mesh(g, propMaterial(env, sec, { vert: STR_V, frag: STR_F, side: THREE.DoubleSide, uniforms: { uWd: { value: 1.0 } } }), order);
  // pearls: stolen stars, most of them caught in the strands, the rest adrift
  const N = [700, 1500, 3000, 5200][q], A = new Float32Array(N * 4), M = new Float32Array(N * 4), rows = []; for (let i = 0; i < N; i++) { const lodged = i % 5 < 3, k = K[Math.floor(r() * n)]; rows.push(lodged ? [k[0], k[1], k[2], k[3], r(), Math.pow(r(), 3), r(), 1] : adrift(r)); } rows.sort((a, b) => a[3] - b[3]); rows.forEach((o, i) => { A.set(o.slice(0, 4), i * 4); M.set(o.slice(4), i * 4); });
  const pg = new THREE.InstancedBufferGeometry(), qd = QUAD(); pg.index = qd.index; pg.setAttribute('position', qd.attributes.position); pg.setAttribute('aK', new THREE.InstancedBufferAttribute(A, 4)); pg.setAttribute('aM', new THREE.InstancedBufferAttribute(M, 4)); pg.instanceCount = N;
  return [st, mesh(pg, propMaterial(env, sec, { vert: PEARL_V, frag: PEARL_F }), order + .5)];
}
const PEARL_V = NEST + /* glsl */`attribute vec4 aM; varying vec2 vQ; varying vec4 vM; varying float vPx; uniform vec2 uPx;
void main(){ float H=(uView.x-aK.w)*uView.y,span=2.4*H,W,s=(.22+1.7*aM.y)*mix(.25,1.,uView.w)*(1.+(-aK.w)*.0035); float y=fract(aM.x-uScroll/span)*span-.5*span; vec3 p; if(aM.w>.5){p=strand(y+uScroll,span,W);p.x+=sin(aM.z*50.)*s*1.1;p.z+=s*.9+1.;}else{p=vec3(aK.x*H*uView.z*1.08,0.,aK.w);} p.y=y; float px=2.*H/uPx.y; vPx=s/px; s=max(s,px*.9)*1.35; p.xy+=position.xy*s; vQ=position.xy*1.35; vM=aM; vR=vec4(aM.z,abs(p.x)/(H*uView.z),0.,0.); vDepth=-p.z; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
const PEARL_F = /* glsl */`varying vec2 vQ; varying vec4 vM; varying float vPx; vec3 film(float t){return .5+.5*cos(6.2831853*(t+vec3(.0,.24,.52)));}
void main(){ float r=length(vQ),aa=1.3/max(vPx,1.); if(r>1.+aa)discard; float k=smoothstep(1.+aa,1.-aa,r); float z=sqrt(max(0.,1.-r*r)); vec3 n=vec3(vQ,z); float f=pow(1.-z,1.7); float pul=.70+.30*sin(uTime*(.5+vM.z)+vM.z*60.);
 vec3 sheen=film(z*.95+vM.z*.9+vQ.y*.22-vQ.x*.1); vec3 ir=mix(vec3(1.,.90,.80),vec3(1.05,.80,.88)*.4+sheen*.75,.30+.45*f); float dl=dot(n,uKeyDir)*.5+.5;
 vec3 c=ir*(uAmbUp*.35+uKeyCol*dl*dl*dl*.50); c+=ir*f*mix(vec3(.35,.45,.9),vec3(1.2,.55,.25),smoothstep(-.6,.6,-vQ.y))*.55;
 vec2 q=vQ-vec2(.02,-.10); float hot=.35+.65*fract(vM.z*7.7); c+=mix(vec3(1.6,.85,.30),vec3(1.5,1.35,1.1),fract(vM.z*3.3))*(exp(-dot(q,q)*3.2)*.55+exp(-dot(q,q)*16.)*1.5)*pul*hot;
 c+=vec3(1.4)*pow(max(dot(n,normalize(uKeyDir+vec3(0,0,1))),0.),110.);
 c*=mix(.60,1.,smoothstep(.5,1.4,uView.z))*mix(.30,1.,max(vM.w,smoothstep(.45,.95,vR.y))); gl_FragColor=aerial(c,k);
}`;
