// Walls with a way through. One instanced block per solid piece; the look follows the sea they stand in, the edges of the way glow.
import * as THREE from 'three';
const CAP = 96, S0 = 16;
const BASE = [[.40, .31, .23], [.035, .028, .10], [.24, .33, .29], [.46, .29, .13], [.10, .14, .22], [.36, .22, .34], [.70, .34, .18], [.36, .24, .12],
  [.22, .16, .12], [.40, .30, .13], [.20, .10, .08], [.10, .13, .20], [.12, .16, .17], [.09, .13, .10], [.30, .25, .17], [.20, .24, .34],
  [.26, .13, .11], [.05, .035, .10], [.44, .28, .42], [.42, .43, .50], [.12, .28, .36], [.12, .085, .075], [.045, .035, .12], [.26, .14, .16]], MET = [0, .2, 0, .85, .7, .1, .05, 0, 0, 0, .6, .75, .8, 0, 0, .3, 0, 0, 0, .1, .1, 0, .3, .1], RGH = [.85, .08, .9, .32, .3, .5, .35, .8, .85, .95, .5, .10, .45, .95, .95, .5, .85, .7, .9, .35, .12, .9, .15, .3];
const PAT = `
vec2 q=vGp;float he=0.,ed=vHalf-abs(q.x);q.x+=vMid*uCan;vec3 cc=diffuseColor.rgb,ee=vec3(0.);float fy=q.y;
#if K==0
 float zig=abs(fract(q.x*.42)-.5)*2.;he=zig*.22;cc*=.80+.30*step(.5,fract(q.x*.42));float l=abs(fract((fy+zig*.25)*3.4)-.5);cc=mix(cc,vec3(.16,.20,.42),(1.-smoothstep(.03,.10,l))*.45);cc=mix(cc,vec3(.34,.05,.07),1.-smoothstep(.03,.07,abs(fract(q.x*.105)-.5)));
#elif K==1
 float n=sin(q.x*1.7+uT*1.4)*.5+sin(q.x*3.9-uT*2.1+fy*4.)*.3;he=n*.16;ee=vec3(.03,.35,.45)*pow(abs(sin(fy*3.+n*2.)),9.)*.8;cc*=.7+.6*n;
#elif K==2
 float r=floor(fy*1.35+.5);vec2 b=vec2(q.x*.55+.5*mod(r,2.),fy*1.35+.5);vec2 f=abs(fract(b)-.5);float j=smoothstep(.5,.42,max(f.x,f.y+.01));float h1=fract(sin(dot(floor(b),vec2(12.9,78.2)))*43758.5);he=j*.22+h1*.06;cc*=(.35+.65*j)*(.75+.5*h1);cc=mix(cc,vec3(.05,.20,.10),smoothstep(.62,.95,h1)*.6);
#elif K==3
 float s=fract(q.x*.36);float pl=smoothstep(0.,.03,s)*smoothstep(1.,.97,s);vec2 rv=vec2(fract(q.x*1.44)-.5,abs(fy)-.52);float d=length(rv*vec2(.7,1.));float g=smoothstep(.10,.07,d);vec2 gc=vec2((s-.5)/.36,fy);float gr=length(gc),ga=atan(gc.y,gc.x)+uT*.8*(mod(floor(q.x*.36),2.)*2.-1.);float gg=smoothstep(.02,-.02,gr-(.36+.05*step(0.,cos(ga*10.))))*smoothstep(.14,.18,gr);he=pl*.05+g*.10+gg*.14;cc=mix(cc*(.55+.45*pl),vec3(.75,.52,.22),max(g,gg));
#elif K==4
 float a=abs(fy)*2.2+abs(fract(q.x*.5)-.5)*2.;he=.12*floor(a*2.)/2.;cc*=.6+.5*fract(a);float p=.5+.5*sin(q.x*.55-uT*2.);ee=mix(vec3(.02,.55,.42),vec3(.5,.10,.55),p)*smoothstep(.16,.0,abs(fy+.18*sin(q.x*.8+uT)))*.75;
#elif K==5
 vec2 w=vec2(q.x*1.1+fy*1.3,q.x*1.1-fy*1.3);vec2 g=abs(fract(w)-.5);float t=max(smoothstep(.40,.47,g.x),smoothstep(.40,.47,g.y));float rail=smoothstep(.62,.68,abs(fy));if(max(t,rail)<.35)discard;he=t*.2;ee=vec3(.65,.75,.95)*pow(max(0.,sin(q.x*2.-uT*3.)),24.)*.8;cc*=1.2;
#elif K==6
 float i=floor(q.x*.66);vec2 f=vec2(fract(q.x*.66)-.5,fy*.66);float j=smoothstep(.5,.44,max(abs(f.x),abs(f.y)));float m=mod(i,3.);cc=m<.5?vec3(.62,.10,.10):m<1.5?vec3(.72,.46,.08):vec3(.08,.22,.50);float fr=smoothstep(.34,.37,max(abs(f.x),abs(f.y)));float s=m<.5?length(f)-.17:m<1.5?max(abs(f.x),abs(f.y))-.15:abs(f.x)+abs(f.y)-.21;float mk=smoothstep(.02,-.01,s);cc=mix(cc,vec3(.85,.76,.58),max(fr*.75,mk*.9));he=j*.2+fr*.05+mk*.05;cc*=.4+.6*j;
#elif K==7
 float n=sin(q.x*.9)*.4+sin(q.x*2.3+1.)*.18;cc*=.85+.2*sin(q.x*7.+fy*5.)*.3;float d=abs(fy-n*.7);float ds=step(.4,fract(q.x*1.6-uT*.6));cc=mix(cc,vec3(.45,.06,.05),(1.-smoothstep(.04,.07,d))*ds);cc=mix(cc,vec3(.12,.09,.10),(1.-smoothstep(.0,.03,abs(abs(fy)-.58)))*.8);vec2 g=abs(fract(q*vec2(.5,.8))-.5);cc=mix(cc,vec3(.16,.22,.30),(1.-smoothstep(.0,.02,min(g.x,g.y)))*.35);he=.03*sin(q.x*3.);
#elif K==8
 float r=floor(fy*2.7+.5),x=q.x*.30+r*.37;float g=smoothstep(.0,.05,abs(fract(fy*2.7+.5)-.5)*-1.+.5)*smoothstep(.0,.012,abs(fract(x)-.5)*-1.+.5);float w=.5+.5*sin(q.x*9.+sin(fy*30.)*1.5+r*4.);he=g*.16+w*.02;cc*=(.4+.6*g)*(.7+.4*w);float pst=smoothstep(.16,.13,abs(fract(q.x*.22)-.5)/.22);he+=pst*.12;cc=mix(cc,vec3(.36,.30,.22)*(.8+.3*sin(fy*24.)),pst);
#elif K==9
 float n=fract(sin(floor(q.x*15.)*12.98)*43758.5);float st=abs(sin(q.x*47.+fy*(n-.5)*6.));he=st*.10;cc*=(.45+.65*st)*(.7+.6*n);float tie=smoothstep(.09,.05,abs(abs(fy)-.36));cc=mix(cc,vec3(.42,.12,.07),tie);he+=tie*.10;
#elif K==10
 float s=fract(q.x*.17),p=smoothstep(0.,.02,s)*smoothstep(1.,.98,s);float rb=.5+.5*sin(q.x*6.4);he=p*.08+rb*.10;cc*=(.55+.45*rb)*(.5+.5*p);cc=mix(cc,vec3(.34,.27,.11),smoothstep(.05,.03,abs(abs(fy)-.56)));vec2 b=vec2(fract(q.x*1.7)-.5,abs(fy)-.56);he+=smoothstep(.10,.06,length(b*vec2(.6,1.)))*.10;ee=vec3(1.,.62,.24)*smoothstep(.11,.08,max(abs(s-.5)*2.4,abs(fy)))*.75;
#elif K==11
 float i=floor(q.x*.55),f=fract(q.x*.55),h1=fract(sin(i*78.2)*437.5);float sl=(h1-.5)*.8;he=fy*sl*1.4+(f-.5)*(.5-h1)*1.6;float c1=min(f,1.-f);cc*=.6+.7*h1;cc=mix(cc,vec3(.75,.85,1.),smoothstep(.03,.0,c1));ee=vec3(.45,.65,1.)*pow(max(0.,sin(q.x*.7+fy*1.6-uT*1.1+h1*4.)),18.)*.55;
#elif K==12
 vec2 b=vec2(fract(q.x*.30)-.5,fy);float d=length(b/vec2(.30,1.));float o=abs(d-.50);he=smoothstep(.16,.0,o)*.30;cc=mix(cc*.55,vec3(.30,.24,.18),smoothstep(.18,.10,o));float st=smoothstep(.10,.06,abs(b.x/.30));he=max(he,st*.16);float ru=.5+.5*sin(q.x*13.+sin(fy*17.)*2.);cc=mix(cc,vec3(.30,.10,.05),smoothstep(.6,1.,ru)*.5);
#elif K==13
 float a=sin(q.x*2.1+sin(fy*3.)*1.2)*.4,b=sin(q.x*3.3+2.+fy*2.)*.4;float v=max(smoothstep(.16,.0,abs(fy-a)),smoothstep(.12,.0,abs(fy+b)));vec2 l=vec2(fract(q.x*2.6+fy)-.5,fract(fy*2.6-q.x*.4)-.5);float lf=smoothstep(.40,.20,length(l*vec2(1.,1.5)));he=v*.22+lf*.14;cc=mix(cc*(.5+1.1*lf),vec3(.17,.11,.065),v);ee=vec3(.8,1.,.35)*smoothstep(.06,.02,length(l))*step(.80,fract(sin(dot(floor(vec2(q.x*2.6+fy,fy*2.6-q.x*.4)),vec2(12.9,78.2)))*437.))*.7;
#elif K==14
 float r=floor(fy*2.6+.5);vec2 b=vec2(fract(q.x*.75+.5*mod(r,2.))-.5,fract(fy*2.6+.5)-.5);float o=1.-dot(b*vec2(1.7,1.9),b*vec2(1.7,1.9));he=sqrt(max(0.,o))*.22;float h1=fract(sin(dot(vec2(floor(q.x*.75+.5*mod(r,2.)),r),vec2(12.9,78.2)))*43758.5);cc*=(.45+.65*sqrt(max(0.,o)))*(.75+.45*h1);cc=mix(cc,vec3(.55,.58,.64),smoothstep(.45,.7,fy+.12*sin(q.x*3.))*.6);
#elif K==15
 float f=abs(fract(q.x*.5)-.5);float bar=smoothstep(.20,.16,f)*step(abs(fy),.5);float ra=smoothstep(.46,.50,abs(fy));he=max(bar*.24,ra*.18);cc=mix(cc*.35,cc*1.2,max(bar,ra));cc=mix(cc,vec3(.40,.32,.18),smoothstep(.05,.02,abs(abs(fy)-.60)));ee=vec3(.40,.65,1.)*(1.-max(bar,ra))*(.30+.25*sin(q.x*.6-uT*1.6));
#elif K==16
 float r=floor(fy*2.2+.5);vec2 b=vec2(q.x*.8+.5*mod(r,2.),fy*2.2+.5);vec2 f=abs(fract(b)-.5);float j=smoothstep(.5,.44,max(f.x,f.y));float h1=fract(sin(dot(floor(b),vec2(12.9,78.2)))*43758.5);he=j*.14;cc*=(.45+.55*j)*(.7+.6*h1);vec2 w=vec2(abs(fract(q.x*.32)-.5)/.32,fy);float wd=max(w.x-.26,abs(w.y)-.36);cc=mix(cc,vec3(.40,.30,.24),smoothstep(.07,.05,wd));float gl=smoothstep(.01,-.01,wd)*step(.03,abs(w.x))*step(.03,abs(w.y));ee=vec3(1.,.60,.25)*gl*(.55+.15*sin(uT*2.+floor(q.x*.32)*3.));
#elif K==17
 float i=floor(q.x*.8),h1=fract(sin(i*91.7)*437.5);float x=fract(q.x*.8)-.5+.16*sin(fy*3.+h1*6.);float t=smoothstep(.34,.0,abs(x));he=sqrt(t)*.35;cc*=.35+1.1*t;ee=vec3(.45,.20,.85)*pow(1.-t,3.)*.16;vec2 e=vec2(abs(x)-.11,fy-.25+.5*h1);ee+=vec3(1.,.40,.75)*smoothstep(.05,.02,length(e*vec2(1.3,1.8)))*step(.62,h1)*step(.12,fract(uT*.23+h1))*1.1;
#elif K==18
 float he2=0.;for(int i=0;i<3;i++){float fi=float(i);vec2 b=vec2(fract(q.x*(.42+.1*fi)+fi*.37)-.5,fy*.7+(fi-1.)*.34);he2=max(he2,sqrt(max(0.,1.-dot(b*2.1,b*2.1))));}he=he2*.42;cc*=.45+.85*he2;cc=mix(cc,vec3(.34,.42,.62),.5+.5*sin(q.x*.5));vec2 s=vec2(fract(q.x*.21)-.5,fy*.21);float an=atan(s.y,s.x),sd=length(s)-.070*(.72+.34*cos(an*5.));ee=vec3(1.,.80,.45)*smoothstep(.008,.0,sd)*.65;
#elif K==19
 float s=fract(q.x*.28);float fl=.5+.5*cos(q.x*20.);float col=smoothstep(.30,.27,abs(s-.5));he=mix(.0,.16+fl*.07,col);cc*=mix(.35,.75+.35*fl,col);float cap=smoothstep(.50,.53,abs(fy));he=mix(he,.26,cap);cc=mix(cc,vec3(.46,.47,.54),cap);cc=mix(cc,vec3(.42,.32,.16),smoothstep(.03,.015,abs(abs(fy)-.55)));float v=abs(sin(q.x*1.3+sin(fy*4.+q.x)*1.3));cc*=1.-.4*smoothstep(.08,.0,v);
#elif K==20
 vec2 c=vec2(q.x*.9+fy*.5,q.x*.35-fy*1.1);vec2 i=floor(c),f=fract(c);float h1=fract(sin(dot(i,vec2(12.9,78.2)))*43758.5);he=(f.x*(h1-.5)+f.y*(.5-h1))*.8;float e=min(min(f.x,1.-f.x),min(f.y,1.-f.y));cc*=.6+.8*h1;cc=mix(cc,vec3(.70,.88,.95),smoothstep(.06,.0,e)*.8+smoothstep(.45,.75,fy)*.5);ee=vec3(.10,.50,.70)*(.10+.22*h1);
#elif K==21
 vec2 c=vec2(q.x*.8+.25*sin(fy*5.),fy*1.4+.22*sin(q.x*3.1));vec2 f=abs(fract(c)-.5);float e=.5-max(f.x,f.y);float h1=fract(sin(dot(floor(c),vec2(12.9,78.2)))*43758.5);he=smoothstep(.0,.14,e)*.22+h1*.08;cc*=.6+.7*h1;ee=mix(vec3(.9,.12,.02),vec3(1.,.62,.2),smoothstep(.06,.0,e))*smoothstep(.10,.0,e)*(.55+.35*sin(q.x*1.2+uT*1.5));
#elif K==22
 float n=sin(q.x*1.1+uT*.5)*.5+sin(q.x*2.7-uT*.7+fy*3.)*.3;float v=smoothstep(.12,.0,abs(fy-n*.6));he=n*.14+v*.08;cc*=.6+.7*n;ee=mix(vec3(.35,.38,1.),vec3(1.,.5,.75),.5+.5*sin(q.x*.4))*v*.7;vec2 g=fract(vec2(q.x*2.3,fy*2.3+q.x*.3))-.5;ee+=vec3(.9,.92,1.)*smoothstep(.09,.02,length(g))*step(.72,fract(sin(dot(floor(vec2(q.x*2.3,fy*2.3+q.x*.3)),vec2(12.9,78.2)))*437.))*(.5+.5*sin(uT*2.+q.x*5.));
#else
 float w=.5+.5*sin(fy*13.+sin(q.x*1.2+uT*.6)*1.5+sin(q.x*3.1)*.5);he=w*.16;cc=mix(cc*.5,vec3(.62,.32,.20),w*.8);ee=vec3(1.,.48,.22)*pow(w,6.)*.35;
#endif
 if(uCan>.5){float dk=exp(-max(ed-.3,0.)*.55);cc=mix(diffuse*.13,cc*.75,dk);ee*=dk;he*=dk;}
 float eg=smoothstep(.34,.0,ed);ee+=vec3(1.,.16,.36)*(eg*(1.6+.5*sin(uT*7.))+smoothstep(1.7,0.,ed)*.22);
 if(vHp<1.){float ck=smoothstep(.10,.0,abs(sin(q.x*5.+sin(fy*7.)*1.4)*cos(fy*4.+q.x*2.)))*(1.-vHp);cc*=1.-.7*ck;ee+=vec3(1.,.72,.35)*(ck*.9+.14);}
 ee+=vec3(1.)*vFl*.7;diffuseColor.rgb=cc;`;
export class GateRenderer {
  constructor(scene) { this.scene = scene; this.mesh = null; this.k = -1; this.o = new THREE.Object3D(); this.uT = { value: 0 }; this.uCan = { value: 0 }; }
  use(k) {
    if (k === this.k) return; this.dispose(); this.k = k; const g = new THREE.BoxGeometry(1, 1, 1, 60, 5, 2), p = g.attributes.position; // rounded front edges
    this.ext = new THREE.InstancedBufferAttribute(new Float32Array(CAP * 4), 4); this.ext.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aG', this.ext);
    const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(...BASE[k]), metalness: MET[k], roughness: RGH[k], envMapIntensity: 1.2, side: k === 5 ? THREE.DoubleSide : THREE.FrontSide });
    m.onBeforeCompile = sh => { sh.uniforms.uT = this.uT; sh.uniforms.uCan = this.uCan;
      sh.vertexShader = 'attribute vec4 aG;varying vec2 vGp;varying float vHalf,vHp,vFl;varying float vMid;varying vec3 vVp;uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', `vec3 transformed=position;vHalf=aG.x;vHp=aG.y;vFl=aG.z;vMid=aG.w;vGp=vec2(position.x*aG.x*2.,position.y*1.5);float wx=aG.w+vGp.x;
#if K==1||K==17||K==22
 transformed.y+=(sin(wx*1.3+uT*2.)*.10+sin(wx*2.9-uT*1.4)*.06)*sign(position.y);
#elif K==0||K==7||K==9||K==13||K==20
 transformed.y+=(fract(sin(floor(wx*1.4)*91.7)*437.5)-.5)*.14*sign(position.y);
#endif
 transformed.z+=(1.-pow(abs(position.y*2.),4.))*.10*step(.4,position.z);`).replace('#include <fog_vertex>', '#include <fog_vertex>\nvVp=mvPosition.xyz;');
      sh.fragmentShader = 'varying vec2 vGp;varying float vHalf,vHp,vFl;varying float vMid;varying vec3 vVp;uniform float uT,uCan;float gHe;vec3 gEe;\n' + sh.fragmentShader.replace('#include <color_fragment>', `{${PAT} gHe=he;gEe=ee;}`).replace('#include <normal_fragment_maps>', `{vec3 sx=dFdx(vVp),sy=dFdy(vVp),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);vec3 gg=sign(dt)*(dFdx(gHe)*r1+dFdy(gHe)*r2);normal=normalize(abs(dt)*normal-gg*1.2+normal*1e-9);}`).replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=gEe+diffuseColor.rgb*.10;'); };
    m.defines = { ...m.defines, K: k }; m.customProgramCacheKey = () => 'gate' + k; this.mesh = new THREE.InstancedMesh(g, m, CAP); this.mesh.frustumCulled = false; this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.mesh.visible = false; this.scene.add(this.mesh);
  }
  draw(s, sector, t) {
    if (!s || !s.gates.length) { if (this.mesh) this.mesh.visible = false; return; } this.use(Math.max(0, Math.min(23, sector - S0))); this.uT.value = t; this.uCan.value = s.gates[s.gates.length - 1].style === 'canyon' ? 1 : 0; const M = this.mesh, o = this.o, E = this.ext.array; let n = 0;
    const put = (a, b, y, hp, fl, th) => { if (n >= CAP || b - a < .02) return; o.position.set((a + b) / 2, y, -.1); o.scale.set(b - a, th * 2, 1.3); o.updateMatrix(); M.setMatrixAt(n, o.matrix); E[n * 4] = (b - a) / 2; E[n * 4 + 1] = hp; E[n * 4 + 2] = fl; E[n * 4 + 3] = (a + b) / 2; n++; };
    for (const G of s.gates) { for (const [a, b] of s.gateSolid(G)) put(a - (a < -s.hw ? 8 : 0), b + (b > s.hw ? 8 : 0), G.y, 1, 0, G.th); if (G.bricks) for (const q of G.bricks) if (q.hp > 0) put(G.gx + q.x - .87, G.gx + q.x + .87, G.y, .15 + .8 * q.hp / q.max, q.flash, G.th * .95); }
    M.count = n; M.visible = n > 0; M.instanceMatrix.needsUpdate = true; this.ext.needsUpdate = true;
  }
  dispose() { if (this.mesh) { this.scene.remove(this.mesh); this.mesh.geometry.dispose(); this.mesh.material.dispose(); this.mesh.dispose(); this.mesh = null; } this.k = -1; }
}
