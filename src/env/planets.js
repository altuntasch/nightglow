// Second campaign: eight planets seen from low flight. One terrain painter (height field, low sun, cast shadows)
// with a height and a colour function per planet; props are the space props with other palettes.
import * as P from './props.js';
import { planet } from './planet.js';

export const ground = ({ relief, sun, slope = 3, shade = 9, amb, sunCol }, body) => `
#define RELIEF ${relief.toFixed(3)}
vec3 cellId(vec2 p,int F,int s,out vec2 rel,out float edge){vec2 q=p*float(F),i=floor(q),f=q-i;float a=9.,b=9.;vec2 id=vec2(0);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),h=h22(ivec2(i+g),F,s),r=g+h-f;float d=length(r);if(d<a){b=a;a=d;rel=r;id=i+g;}else if(d<b)b=d;}edge=b-a;return vec3(h22(ivec2(id),F,s+7),h22(ivec2(id),F,s+13).x);}
${body}
vec3 sky(vec2 p){
  float e=.0014,h=H(p);vec2 g=vec2(H(p+vec2(e,0))-H(p-vec2(e,0)),H(p+vec2(0,e))-H(p-vec2(0,e)))/(2.*e);
  vec3 n=normalize(vec3(-g*RELIEF,1.)),L=normalize(vec3(${sun})),em=vec3(0);float sh=1.;
  for(int i=1;i<=5;i++){float t=float(i)*float(i)*.0016;sh=min(sh,1.-sat((H(p+L.xy*t)-h-t*${slope.toFixed(2)})*${shade.toFixed(2)}));}
  vec3 a=C(p,h,n,em);return max(a*(vec3(${amb})*(.6+.4*n.z)+vec3(${sunCol})*sat(dot(n,L))*sh)+em,vec3(0));
}`;

export const GROUNDS = [
/* 8 Kızılkum */ ground({ relief: .16, sun: '-.72,.42,.42', slope: 1.6, amb: '.10,.07,.12', sunCol: '1.5,1.15,.85' }, `
float H(vec2 p){vec2 q=warp(p,2,.55,3,1);float big=fbm(p,2,3,30),s=q.y*11.+q.x*6.+fbm(q,4,2,9)*1.4,f=fract(s),t=f<.72?f/.72:(1.-f)/.28;t=t*t*(3.-2.*t);float s2=q.y*31.+q.x*-9.+fbm(p,6,2,15)*1.2,f2=abs(fract(s2)-.5)*2.;
 return t*.62*(.55+.8*big)+big*.9+f2*.07*(1.-t)+fbm(p,40,2,60)*.02;}
vec3 C(vec2 p,float h,vec3 n,out vec3 em){em=vec3(0);vec3 a=mix(vec3(.13,.016,.014),vec3(.50,.105,.040),sat(h*.75+.35));a=mix(a,vec3(.82,.33,.12),smoothstep(.45,1.1,h));float rk=smoothstep(.62,.85,rid(warp(p,3,1.,4,80),3,5,85))*smoothstep(.1,-.4,fbm(p,2,3,30));a=mix(a,vec3(.055,.018,.024),rk*.85);return a*(.9+.25*sin((p.x*30.+fbm(p,5,3,70)*6.+p.y*180.)*3.)*.3);}`),
/* 9 Yeşil Ay */ ground({ relief: .055, sun: '-.55,.62,.56', slope: 6, shade: 3, amb: '.12,.22,.26', sunCol: '.75,1.1,.85' }, `
float RV(vec2 p){return abs(fbm(warp(p,2,1.,3,40),2,3,45));}
float crown(vec2 p,int F,int s){vec2 w=wor(warp(p,F,.35,2,s),F,s+3);return sqrt(max(0.,1.-w.x*w.x*1.25));}
float H(vec2 p){float r=smoothstep(.02,.11,RV(p));return r*(crown(p,17,5)*.62+crown(p,41,8)*.32+crown(p,90,11)*.10+.7*fbm(p,3,3,20)+.3);}
vec3 C(vec2 p,float h,vec3 n,out vec3 em){float r=RV(p),wa=smoothstep(.060,.030,r);float v=.5+.7*fbm(p,5,3,60);vec3 a=mix(vec3(.004,.028,.022),vec3(.030,.17,.075),sat(h*.8));a=mix(a,vec3(.10,.26,.07),sat(v-.45)*sat(h-.3));a=mix(a,vec3(.12,.05,.20),smoothstep(.72,.95,v)*.7);
 a=mix(a,vec3(.0,.028,.062),wa);float flow=.5+.5*fbm(warp(p,6,.8,3,100),14,3,105);em=vec3(.012,.27,.55)*wa*(.10+1.0*flow*flow*flow)+vec3(.01,.20,.36)*exp(-max(r-.05,0.)*26.)*.22*(1.-wa);
 vec2 g=wor(p,70,120);float pk=smoothstep(.30,.75,fbm(p,4,3,130)+.4);em+=mix(vec3(.10,1.2,.85),vec3(1.,.25,.9),step(.72,h22(ivec2(floor(p*70.)),70,121).x))*exp(-g.x*g.x*90.)*.75*pk*(1.-wa);return a;}`),
/* 10 Fırtına */ ground({ relief: .050, sun: '-.60,.60,.52', slope: 5, shade: 3, amb: '.34,.38,.48', sunCol: '.95,.92,.85' }, `
vec2 vort(vec2 p,vec2 c,float r,float k){vec2 d=p-c;d-=floor(d+.5);float l=length(d*vec2(.72,1.))/r,a=k*exp(-l*l*1.2);float s=sin(a),o=cos(a);return p+(mat2(o,-s,s,o)*d-d)*smoothstep(2.6,1.2,l);}
vec2 Q(vec2 p){p=vort(p,vec2(.79,.30),.085,5.2);p=vort(p,vec2(.20,.74),.065,-4.6);p=vort(p,vec2(.66,.86),.035,4.);p=vort(p,vec2(.31,.16),.030,-4.);return warp(warp(p,3,.35,3,1),9,.35,3,9);}
float H(vec2 p){vec2 q=Q(p);return .5+.62*fbm(vec2(q.x,q.y*5.),2,5,20)+.10*sin(q.y*6.2831853*9.);}
vec3 C(vec2 p,float h,vec3 n,out vec3 em){em=vec3(0);vec2 q=Q(p);float b=.5+.5*sin(q.y*6.2831853*5.+fbm(q,2,2,50)*3.),f=fbm(vec2(q.x*2.,q.y*16.),4,3,60);vec3 a=mix(vec3(.035,.065,.125),vec3(.14,.21,.32),sat(b+f*.6));a=mix(a,vec3(.66,.57,.43),smoothstep(.55,.95,h*.8+b*.35+f*.25));a=mix(a,vec3(.42,.20,.12),smoothstep(.72,.98,sin(q.y*6.2831853*3.+1.)*.5+.5+f*.3)*.45);
 return a;}`),
/* 11 Camova */ ground({ relief: .22, sun: '-.62,.50,.50', slope: 3, shade: 5, amb: '.20,.14,.34', sunCol: '1.25,.95,1.15' }, `
float H(vec2 p){vec2 r;float e;vec3 c=cellId(warp(p,4,.25,2,1),13,5,r,e);float h=dot(r,c.xy-.5)*.55+c.z*.35;vec2 r2;float e2;vec3 c2=cellId(p,37,9,r2,e2);h+=(dot(r2,c2.xy-.5)*.20+c2.z*.08);return h*(.6+.6*sat(.5+fbm(p,3,3,30)))-smoothstep(.10,.0,e)*.10;}
vec3 C(vec2 p,float h,vec3 n,out vec3 em){vec2 r;float e;vec3 c=cellId(warp(p,4,.25,2,1),13,5,r,e);float z=sat(.5+.9*fbm(p,2,3,60));vec3 a=mix(vec3(.050,.022,.15),vec3(.34,.10,.36),sat(c.z*.6+z*.5));a=mix(a,vec3(.80,.42,.66),smoothstep(.70,1.,c.x)*.6);float seam=smoothstep(.060,.0,e);em=mix(vec3(.45,.20,1.),vec3(1.,.35,.75),z)*seam*.34*z;em+=vec3(1.,.8,1.)*pow(sat(dot(n,normalize(vec3(-.35,.35,.9)))),60.)*.22;return a*(.75+.5*c.y);}`),
/* 12 Pasova */ ground({ relief: .020, sun: '-.62,.55,.45', slope: 5, shade: 4, amb: '.13,.13,.16', sunCol: '1.25,1.02,.80' }, `
vec4 plate(vec2 p){float F=7.;int s=3;vec2 i=floor(p*F),h=h22(ivec2(i),7,s);if(h.x<.68){F=14.;i=floor(p*F);h=h22(ivec2(i),14,s+4);if(h.x<.45){F=28.;i=floor(p*F);h=h22(ivec2(i),28,s+9);}}vec2 f=fract(p*F)-.5;return vec4(f/F,F,h.y);}
float CN(vec2 p){float a=abs(gn(floor(p*vec2(14.,14.))/14.*3.,3,40));vec2 q=p+vec2(0.,.0);float x=abs(fract(q.x*3.+.34+.12*floor(fract(q.y*2.)*2.))-.5)/3.;float y=abs(fract(q.y*2.+.21)-.5)/2.;return min(x,y);}
float H(vec2 p){vec4 c=plate(p);vec2 d=.5/c.z-abs(c.xy);float e=min(d.x,d.y),h=c.w*.9+smoothstep(.0,.0022,e)*.35;vec2 k=abs(abs(c.xy)-(.5/c.z-.006));h+=smoothstep(.0024,.0012,length(k))*.18;if(c.w>.62)h+=.22*step(.5,fract(c.x*c.z*7.))*step(.008,e);if(c.w<.16)h+=.5*smoothstep(.36,.33,length(c.xy)*c.z)-.7*smoothstep(.27,.24,length(c.xy)*c.z);float cn=CN(p);h=mix(-1.2,h,smoothstep(.0075,.0095,cn));return h+fbm(p,30,2,70)*.10;}
vec3 C(vec2 p,float h,vec3 n,out vec3 em){vec4 c=plate(p);float r=sat(.5+.9*fbm(warp(p,4,.8,3,80),5,5,85)),cn=CN(p),ca=smoothstep(.0085,.0070,cn);vec3 a=mix(vec3(.085,.085,.090),vec3(.24,.080,.028),smoothstep(.30,.62,r));a=mix(a,vec3(.40,.17,.055),smoothstep(.65,.9,r)*.8);a=mix(a,vec3(.055,.17,.145),smoothstep(.66,.8,.5+.9*fbm(p,6,4,95))*.6);a*=.6+.7*c.w;
 float fl=.5+.5*fbm(p,24,3,120);a=mix(a,vec3(.42,.16,.05),ca);em=vec3(1.15,.40,.09)*ca*(.10+.55*fl*fl);if(c.w>.45&&c.w<.485)em+=vec3(1.2,.62,.18)*smoothstep(.22,.16,length(c.xy)*c.z)*.6;return a;}`),
/* 13 Külhan */ ground({ relief: .15, sun: '-.60,.55,.50', slope: 2.4, shade: 6, amb: '.11,.10,.13', sunCol: '.82,.72,.68' }, `
float RV(vec2 p){return abs(fbm(warp(p,3,1.,4,40),2,5,45));}
float H(vec2 p){float r=RV(p);return .75*rid(warp(p,3,.8,3,10),4,5,14)*smoothstep(.0,.20,r)+.5*fbm(p,2,3,20)+.05*fbm(p,40,2,30);}
vec3 C(vec2 p,float h,vec3 n,out vec3 em){float r=RV(p),b=abs(fbm(warp(p,5,1.,4,140),5,4,145));vec3 a=mix(vec3(.035,.031,.034),vec3(.16,.145,.145),sat(h*.75));a=mix(a,vec3(.26,.24,.235),smoothstep(.55,.9,n.z)*smoothstep(.45,.95,h)*.7);float cr=.5+.6*fbm(p,22,3,60),l=smoothstep(.024,.006,r+cr*.008),l2=smoothstep(.010,.002,b)*smoothstep(.20,.05,r);
 em=mix(vec3(.85,.10,.01),vec3(2.,.75,.14),sat(l*1.4-cr*.6))*max(l,l2*.7)*.85+vec3(.55,.07,.008)*exp(-r*17.)*.35;return a*(1.-.6*exp(-r*22.));}`),
/* 14 İnci Denizi */ ground({ relief: .055, sun: '-.55,.60,.58', slope: 6, shade: 2, amb: '.34,.44,.50', sunCol: '.95,.90,.78' }, `
float D(vec2 p){vec2 q=warp(warp(p,3,.55,3,1),12,.4,3,6);vec2 r;float e;vec3 c=cellId(q,5,15,r,e);float R=.20+.20*c.z,d=length(r);float ring=exp(-pow((d-R)*11.,2.))*step(.38,c.x),lag=smoothstep(R+.05,R-.05,d)*step(.38,c.x);return ring*1.05+lag*.36+.26*fbm(q,4,4,30)+.10*fbm(q,16,3,40);}
float wave(vec2 p){vec2 q=warp(p,6,.6,2,60);return sin((q.x*26.+q.y*44.)*6.2831853*1.)*.35+fbm(q,38,3,66);}
float H(vec2 p){float d=D(p);return d*1.1+mix(.10,.0,smoothstep(.5,.62,d))*wave(p)+smoothstep(.80,.98,d)*(.5+fbm(p,60,2,70))*.6;}
vec3 C(vec2 p,float h,vec3 n,out vec3 em){float d=D(p);vec3 a=mix(vec3(.003,.050,.100),vec3(.006,.16,.22),sat(d*2.2+.35));a=mix(a,vec3(.06,.52,.50),smoothstep(.20,.55,d));a=mix(a,vec3(.86,.62,.30),smoothstep(.62,.70,d));a=mix(a,vec3(.045,.16,.055),smoothstep(.84,.93,d+.12*fbm(p,30,2,75)));
 float foam=exp(-pow((d-.615+.03*fbm(p,20,3,80))*38.,2.));a=mix(a,vec3(.9,.97,.95),foam*.8);vec2 w=wor(warp(p,20,.6,2,90),34,95);em=vec3(.10,.42,.40)*pow(sat(1.-(w.y-w.x)*1.4),5.)*.30*smoothstep(.66,.3,d);em+=vec3(.9,.95,.85)*pow(sat(dot(n,normalize(vec3(-.3,.32,.9)))),90.)*.10*smoothstep(.62,.5,d);return a;}`),
/* 15 Kara Güneş */ ground({ relief: .17, sun: '-.80,.50,.20', slope: 1.1, shade: 8, amb: '.030,.030,.045', sunCol: '2.3,1.95,1.35' }, `
float H(vec2 p){vec2 r;float e;vec3 c=cellId(warp(p,4,.5,3,1),8,5,r,e);return .55*rid(warp(p,2,.9,4,10),3,6,14)+.35*fbm(p,2,3,20)+dot(r,c.xy-.5)*.25-smoothstep(.09,.0,e)*.10;}
vec3 C(vec2 p,float h,vec3 n,out vec3 em){vec2 r;float e;cellId(warp(p,4,.5,3,1),8,5,r,e);float z=sat(.45+.9*fbm(p,2,3,60));vec3 a=mix(vec3(.018,.017,.024),vec3(.095,.085,.085),sat(h));em=vec3(1.3,.80,.30)*(smoothstep(.030,.0,e)*.42+smoothstep(.16,.0,e)*.035)*z*z;em+=vec3(1.4,1.15,.8)*pow(sat(dot(n,normalize(vec3(-.50,.32,.80)))),40.)*.16;return a;}`)
];

export const G = { rate: 3, flow: .006, narrow: .14 }; // ground scrolls faster than a sky and does not wobble
export const PLANETS = [
  { ...G, // 8 Kızılkum
    key: { dir: [-.62, .55, .60], col: [1.0, .86, .68], int: 3.2 }, rim: { dir: [.45, -.55, -.62], col: [1.0, .36, .16], int: 3.8 }, hemi: { sky: [.70, .58, .62], ground: [.45, .12, .05], int: .7 },
    haze: [.150, .050, .028], fog: .0050, top: [.030, .012, .006], bot: [.010, .002, .000], mulT: [1.05, 1, .95], mulB: [.85, .8, .85], calm: [.38, 1.0, .23, .062], sat: .50, corr: [.74, 1.04, .92],
    wisp: [[.050, .016, .008], [.62, .27, .12]], wk: [1.1, .40, .40, .75], stars: { c: [[1, .62, .34], [1, .80, .55], [1, .45, .25]], p: [.6, 1.1, .3, .8], p2: [.55, .8, .12, .9] },
    look: { exposure: 1.02, bloom: .75, saturation: 1.04, contrast: 1.08, tint: [1.03, 1.0, .96], lift: [.005, .002, .002], vignette: .36, haze: .28 }, rock: [.42, .14, .07], accent: 0xff9a4a,
    env: { top: [.55, .38, .34], mid: [.18, .08, .06], bot: [.32, .07, .02], soft: [3.8, 3.2, 2.4], strip: [3.2, .9, .35], side: [1.2, .9, .8] },
    *build(e, s) { yield* P.boulders(e, s, -700, { n: 18, alb: [.40, .115, .055], crack: .05, spec: .12, x0: .66, size: 1.0, seed: 8 }); }
  },
  { ...G, // 9 Yeşil Ay
    key: { dir: [-.45, .70, .62], col: [.82, 1.0, .88], int: 2.8 }, rim: { dir: [.40, -.55, -.62], col: [.10, 1.0, .72], int: 3.6 }, hemi: { sky: [.45, .80, .75], ground: [.03, .22, .16], int: .7 },
    haze: [.010, .070, .060], fog: .0052, top: [.004, .022, .020], bot: [.000, .003, .006], mulT: [1, 1.05, 1.05], mulB: [.75, .8, .9], calm: [.38, 1.0, .13, .045], sat: .42, corr: [.75, .88, 1.15],
    wisp: [[.006, .026, .026], [.18, .46, .38]], wk: [1.3, .30, .30, .8], stars: { c: [[.35, 1, .75], [.7, 1, .45], [1, .5, .95]], p: [-.3, 1.4, .9, 1.1], p2: [1.1, .5, .18, .7] },
    look: { exposure: 1.05, bloom: .95, saturation: 1.06, contrast: 1.08, tint: [.98, 1.02, 1.0], lift: [.001, .005, .005], vignette: .38, haze: .30 }, rock: [.12, .26, .16], accent: 0x6affc8,
    env: { top: [.28, .60, .52], mid: [.04, .13, .11], bot: [.01, .08, .06], soft: [2.7, 3.4, 2.9], strip: [.3, 2.8, 2.0], side: [.8, 1.5, 1.3] },
    *build(e, s) {
      yield P.shoal(e, s, -760, [{ nx: -.60, ph: .70, z: -120, s: .9, n: 60, rx: 16, ry: 6, v: .18 }, { nx: .66, ph: .25, z: -140, s: 1, n: 60, rx: 18, ry: 6, v: -.15 }], [.55, 1.0, .60]);
      yield P.jellies(e, s, -650, [{ nx: .80, ph: .68, z: -110, s: 5, rot: [.25, .5, .3], rate: .9, wob: 1.2, r: .77 }, { nx: -.84, ph: .24, z: -90, s: 4.4, rot: [.3, .2, -.4], rate: .9, wob: 1, r: .28 }], [[.05, .55, .42], [.30, 1.0, .62], [.95, .95, .35]], .7);
      yield P.weeds(e, s, -600, 13, [.006, .045, .022], [.14, .55, .20]);
    }
  },
  { ...G, flow: .045, rate: 2.2, // 10 Fırtına
    key: { dir: [-.50, .66, .60], col: [1.0, .95, .86], int: 3.2 }, rim: { dir: [.50, -.50, -.62], col: [.40, .62, 1.0], int: 3.8 }, hemi: { sky: [.62, .72, .92], ground: [.22, .24, .32], int: .8 },
    haze: [.070, .095, .140], fog: .0050, top: [.016, .022, .034], bot: [.002, .004, .012], mulT: [1, 1, 1], mulB: [.8, .85, .95], calm: [.38, 1.0, .15, .048], sat: .62,
    wisp: [[.030, .040, .060], [.72, .68, .60]], wk: [.9, .36, .42, .7], stars: { c: [[.9, .95, 1], [.65, .8, 1], [1, .92, .75]], p: [1.2, 1.2, .3, .8], p2: [.5, .8, .12, .8] },
    look: { exposure: 1.0, bloom: .80, saturation: 1.04, contrast: 1.09, tint: [.99, 1.0, 1.02], lift: [.002, .003, .007], vignette: .36, haze: .30 }, rock: [.30, .34, .42], accent: 0x9cc8ff,
    env: { top: [.50, .58, .78], mid: [.13, .16, .23], bot: [.06, .07, .12], soft: [3.8, 3.6, 3.2], strip: [.7, 1.3, 3.2], side: [1.4, 1.7, 2.1] },
    tick: (e, t) => { const f = Math.max(0, Math.sin(t * 1.9) * Math.sin(t * .73) - .78) * 4.5; e.rimMul = 1 + 1.6 * f * (.5 + .5 * Math.sin(t * 41)); },
    *build(e, s) {
      yield P.glows(e, s, -760, [{ nx: .62, ph: .32, z: -200, s: 20, rate: .6 }, { nx: -.64, ph: .72, z: -220, s: 24, rate: .6 }, { nx: .9, ph: .8, z: -180, s: 16, rate: .6 }], [.42, .62, 1.0], { power: .55, flick: .9 });
      yield* P.boulders(e, s, -700, { n: 13, alb: [.17, .20, .26], glow: [.35, .75, 1.6], crack: .05, spec: .3, x0: .68, size: .8, seed: 10 });
    }
  },
  { ...G, // 11 Camova
    key: { dir: [-.55, .62, .60], col: [1.0, .90, 1.0], int: 3.0 }, rim: { dir: [.50, -.50, -.62], col: [1.0, .30, .85], int: 4.0 }, hemi: { sky: [.72, .56, 1.0], ground: [.35, .08, .30], int: .8 },
    haze: [.090, .035, .125], fog: .0050, top: [.020, .010, .034], bot: [.010, .000, .010], mulT: [1, 1, 1.05], mulB: [.9, .8, .95], calm: [.38, 1.0, .15, .050], sat: .42,
    wisp: [[.034, .014, .050], [.66, .34, .62]], wk: [1.3, .24, .24, .8], stars: { c: [[1, .75, 1], [.75, .70, 1], [1, .85, .8]], p: [.1, .7, .9, 1], p2: [.95, .3, .15, .4] },
    look: { exposure: 1.03, bloom: .92, saturation: 1.05, contrast: 1.07, tint: [1.02, .99, 1.02], lift: [.004, .001, .007], vignette: .34, haze: .28 }, rock: [.46, .22, .52], accent: 0xff9aea,
    env: { top: [.52, .36, .80], mid: [.16, .07, .22], bot: [.22, .03, .18], soft: [3.6, 3.0, 3.8], strip: [3.2, .7, 2.4], side: [1.3, 1.0, 2.6] },
    *build(e, s) { yield* P.iceField(e, s, -600, [[.10, .012, .22], [.88, .30, .78], [1.05, .82, 1.0]]); }
  },
  { ...G, // 12 Pasova
    key: { dir: [-.50, .66, .60], col: [1.0, .90, .74], int: 3.0 }, rim: { dir: [.50, -.50, -.62], col: [1.0, .50, .18], int: 3.6 }, hemi: { sky: [.58, .62, .66], ground: [.30, .14, .05], int: .7 },
    haze: [.075, .048, .032], fog: .0058, top: [.016, .012, .008], bot: [.004, .001, .000], mulT: [1, 1, 1], mulB: [.8, .8, .85], calm: [.28, .98, .36, .10], sat: .68,
    wisp: [[.022, .015, .010], [.40, .28, .17]], wk: [1.1, .30, .34, .75], stars: { c: [[1, .62, .25], [1, .82, .5], [.6, .9, .85]], p: [1.0, .8, .8, .8], p2: [.8, .4, .12, 1.0] },
    look: { exposure: 1.05, bloom: .85, saturation: 1.02, contrast: 1.10, tint: [1.02, 1.0, .97], lift: [.004, .003, .002], vignette: .40, haze: .30 }, rock: [.36, .20, .11], accent: 0xffa850,
    env: { top: [.40, .42, .44], mid: [.11, .08, .06], bot: [.18, .07, .02], soft: [3.4, 3.1, 2.6], strip: [3.0, 1.2, .35], side: [1.1, 1.3, 1.4] },
    *build(e, s) {
      const L = [1.0, .62, .24];
      yield P.rings(e, s, -760, [{ nx: .84, ph: .74, z: -150, s: 24, rate: .8, rot: [.25, -.3, 0], axis: [0, 0, 1], spin: .10 }, { nx: -.92, ph: .30, z: -120, s: 18, rate: .85, rot: [-.2, .35, 0], axis: [0, 0, 1], spin: -.13 }], '1.2', L);
      yield* P.wrecks(e, s, -700, [
        [{ nx: -.82, ph: .74, z: -150, s: 5.6, rot: [.7, .4, .9], rate: .8 }], [{ nx: .92, ph: .20, z: -130, s: 5.2, rot: [.8, -.5, -1.0], rate: .8 }],
        [{ nx: .74, ph: .50, z: -120, s: 4.6, rot: [.8, .6, -.6], rate: .85 }, { nx: -.76, ph: .08, z: -110, s: 4.4, rot: [.8, 2.6, .5], rate: .85 }]]);
    }
  },
  { ...G, // 13 Külhan
    key: { dir: [.40, .68, .62], col: [1.0, .92, .86], int: 2.8 }, rim: { dir: [-.20, -.75, -.50], col: [1.0, .38, .08], int: 4.6 }, hemi: { sky: [.55, .52, .56], ground: [.55, .14, .03], int: .72 },
    haze: [.060, .045, .042], fog: .0054, top: [.010, .008, .008], bot: [.022, .005, .001], mulT: [1, 1, 1], mulB: [.9, .85, .85], calm: [.28, .98, .28, .085], sat: .60,
    wisp: [[.012, .011, .012], [.26, .23, .22]], wk: [1.2, .44, .58, .7], stars: { c: [[1, .46, .12], [.8, .78, .76], [1, .28, .06]], p: [1.8, 1.2, .8, .95], p2: [1.2, .4, .18, 1.1] },
    look: { exposure: 1.03, bloom: .95, saturation: 1.02, contrast: 1.11, tint: [1.02, 1.0, .97], lift: [.004, .003, .003], vignette: .42, haze: .38 }, rock: [.13, .12, .125], accent: 0xff6a20,
    env: { top: [.24, .23, .25], mid: [.09, .06, .05], bot: [.75, .16, .03], soft: [3.2, 2.9, 2.7], strip: [4.0, 1.1, .18], side: [1.2, .85, .7] },
    tick: (e, t) => { e.rimMul = 1 + .10 * Math.sin(t * 6.1) * Math.sin(t * 2.7); },
    *build(e, s) { yield* P.boulders(e, s, -700, { n: 24, alb: [.090, .082, .084], glow: [1.5, .32, .03], crack: .060, spec: .25, x0: .64, size: 1.1, seed: 13 }); }
  },
  { ...G, // 14 İnci Denizi
    key: { dir: [-.50, .66, .62], col: [1.0, .97, .86], int: 3.2 }, rim: { dir: [.45, -.55, -.62], col: [.20, .90, .95], int: 3.4 }, hemi: { sky: [.65, .90, .98], ground: [.10, .35, .36], int: .85 },
    haze: [.050, .160, .180], fog: .0044, top: [.010, .030, .034], bot: [.000, .006, .014], mulT: [1, 1.02, 1.02], mulB: [.85, .9, .95], calm: [.38, 1.0, .12, .045], sat: .42, corr: [.80, .90, 1.15],
    wisp: [[.050, .070, .075], [.95, .95, .90]], wk: [1.0, .34, .44, .85], stars: { c: [[1, .98, .85], [.7, 1, .95], [1, .9, .7]], p: [.2, .9, .5, .85], p2: [.55, .6, .13, .4] },
    look: { exposure: 1.0, bloom: .78, saturation: 1.05, contrast: 1.06, tint: [1.0, 1.01, 1.0], lift: [.002, .006, .008], vignette: .28, haze: .24 }, rock: [.62, .50, .32], accent: 0xffe0a0,
    env: { top: [.55, .85, .92], mid: [.14, .26, .28], bot: [.04, .18, .20], soft: [4.0, 3.9, 3.4], strip: [.6, 2.6, 2.7], side: [1.3, 2.0, 2.1] },
    *build(e, s) {
      yield P.shoal(e, s, -760, [{ nx: .56, ph: .62, z: -110, s: 1.0, n: 26, rx: 15, ry: 5, v: .10 }, { nx: -.62, ph: .20, z: -90, s: .9, n: 22, rx: 12, ry: 4, v: -.12 }], [1.1, 1.08, 1.0]);
      yield* P.boulders(e, s, -700, { n: 9, alb: [.62, .46, .26], crack: .05, spec: .15, x0: .78, size: .7, seed: 14 });
      yield P.weeds(e, s, -600, 7, [.012, .085, .040], [.30, .72, .34]);
    }
  },
  { ...G, // 15 Kara Güneş
    key: { dir: [-.62, .60, .50], col: [1.0, .94, .80], int: 3.0 }, rim: { dir: [.10, -.60, -.70], col: [1.0, .84, .50], int: 5.4 }, hemi: { sky: [.46, .46, .56], ground: [.22, .16, .08], int: .58 },
    haze: [.018, .015, .016], fog: .0046, top: [.012, .010, .007], bot: [.000, .000, .000], mulT: [1, 1, 1], mulB: [.8, .8, .85], calm: [.28, .98, .42, .11], sat: .75,
    wisp: [[.006, .005, .006], [.30, .25, .16]], wk: [1.3, .22, .34, .8], stars: { c: [[1, .90, .66], [1, .98, .92], [1, .72, .35]], p: [.3, .5, .9, 1], p2: [1.2, .2, .14, .4] },
    look: { exposure: 1.05, bloom: 1.05, saturation: 1.0, contrast: 1.13, tint: [1.02, 1.0, .97], lift: [.002, .002, .002], vignette: .46, haze: .26 }, rock: [.10, .095, .11], accent: 0xffd890,
    env: { top: [.22, .21, .24], mid: [.04, .035, .04], bot: [.10, .07, .03], soft: [4.2, 3.8, 3.0], strip: [4.4, 3.3, 1.7], side: [1.8, 1.5, 1.0] },
    *build(e, s) {
      const M = { nx: .60, ny: .50, z: -330, rate: .05 };
      yield P.glows(e, s, -795, [{ ...M, s: 96 }], [1.0, .86, .56], { power: 1.5 });
      yield planet(e, s, -790, { ...M, s: 26, cols: [[.001, .001, .002], [.003, .003, .004], [.006, .005, .006], [.012, .010, .009]], atm: [1.9, 1.55, .95], sun: [-.35, .45, -.55], style: [0, 1.2, 0, 3.4], clear: 1 });
      yield* P.boulders(e, s, -700, { n: 20, alb: [.030, .028, .034], glow: [1.5, .95, .35], crack: .035, spec: 1.1, x0: .60, size: 1.0, seed: 15 });
    }
  }
];
