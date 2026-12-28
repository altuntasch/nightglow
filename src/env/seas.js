// Third voyage: Pusula's sea. Eight grounds that look handmade: cut paper, ink, a drowned town, clock dials, field lines, silk, toy blocks, a map.
import * as P from './props.js';
import { planet } from './planet.js';
import { ground, G } from './planets.js';
export const seaGrounds = () => [
/* 16 Kâğıt Denizi: layers of cut paper */ ground({ relief: .060, sun: '-.62,.60,.50', slope: 3.2, shade: 7, amb: '.30,.26,.30', sunCol: '1.05,.92,.80' }, `
float W(vec2 p){vec2 q=warp(p,3,.35,2,2);float a=.5+.62*fbm(q,2,2,5);a+=.10*abs(sin((q.x*7.+.12*sin(q.y*6.2831853*3.))*6.2831853*.5))*2.-.10;return a;}
float H(vec2 p){float w=W(p)*8.,i=floor(w),f=w-i;return (i+smoothstep(.0,.10,f)*.98)/5.+.012*fbm(p,60,2,9);}
vec3 C(vec2 p,float h,vec3 n,out vec3 em){em=vec3(0);float w=W(p)*8.,i=clamp(floor(w),0.,8.),f=w-i;vec3 a=i<2.?vec3(.030,.040,.095):i<3.?vec3(.060,.075,.16):i<4.?vec3(.17,.095,.17):i<5.?vec3(.44,.15,.16):i<6.?vec3(.62,.34,.24):vec3(.80,.68,.50);
 a*=.88+.24*fbm(p,40,3,20);a*=.55+.45*smoothstep(.0,.22,f);a=mix(a,vec3(.95,.86,.72),smoothstep(.94,.99,f)*.30);float l=abs(fract(p.y*96.)-.5);a=mix(a,vec3(.10,.14,.34),(1.-smoothstep(.04,.10,l))*.18*step(5.,i));return a;}`),
/* 17 Mürekkep Çukuru */ ground({ relief: .060, sun: '-.55,.60,.55', slope: 5, shade: 2, amb: '.16,.15,.30', sunCol: '.70,.72,1.0' }, `
vec2 Q(vec2 p){return warp(warp(p,2,.9,3,1),5,.55,3,7);}
float H(vec2 p){vec2 q=Q(p);return .5+.7*fbm(q,2,4,12)+.10*sin((fbm(q,3,3,30))*22.);}
vec3 C(vec2 p,float h,vec3 n,out vec3 em){vec2 q=Q(p);float v=fbm(q,3,3,30),t=.5+.5*sin(v*22.),paper=smoothstep(.34,.62,fbm(q,2,3,60)+.12);vec3 a=mix(vec3(.006,.005,.022),vec3(.050,.032,.17),sat(h*.9));a=mix(a,vec3(.16,.08,.40),smoothstep(.75,1.,t)*.5);a=mix(a,vec3(.34,.36,.52),paper*(.55+.45*t)*.55);
 em=vec3(.02,.36,.50)*smoothstep(.93,1.,t)*smoothstep(.30,.60,h)*.42*(1.-paper);em+=vec3(.55,.65,1.)*pow(sat(dot(n,normalize(vec3(-.32,.36,.88)))),70.)*.12;return a;}`),
/* 18 Batık Şehir: streets and roofs under green water */ ground({ relief: .030, sun: '-.62,.52,.48', slope: 3.4, shade: 5, amb: '.13,.24,.24', sunCol: '.72,.98,.82' }, `
vec4 blk(vec2 p){float F=9.;int s=3;vec2 i=floor(p*F),h=h22(ivec2(i),9,s);if(h.x<.62){F=18.;i=floor(p*F);h=h22(ivec2(i),18,s+4);if(h.x<.40){F=36.;i=floor(p*F);h=h22(ivec2(i),36,s+9);}}return vec4((fract(p*F)-.5)/F,F,h.y);}
float ST(vec2 p){vec2 a=abs(fract(p*3.+.5)-.5)/3.;return min(a.x,a.y);}
float H(vec2 p){vec4 c=blk(p);vec2 d=.5/c.z-abs(c.xy);float e=min(d.x,d.y),hh=.15+c.w*1.5;float gone=step(.80,h22(ivec2(floor(p*c.z)),int(c.z),31).x);float roof=c.w>.35?(1.-abs(c.x*c.z*2.))*.42:smoothstep(.006,.004,e)*.18;float h=mix(0.,mix(hh+roof,.12,gone),smoothstep(.0014,.0024,e));h=mix(0.,h,smoothstep(.010,.012,ST(p)));return h*(.75+.5*fbm(p,2,2,40))+.10*fbm(p,24,3,50);}
vec3 C(vec2 p,float h,vec3 n,out vec3 em){vec4 c=blk(p);vec2 d=.5/c.z-abs(c.xy);float e=min(d.x,d.y),st=smoothstep(.012,.010,ST(p)),in_=smoothstep(.0014,.0024,e)*(1.-st);vec3 r=h22(ivec2(floor(p*c.z)),int(c.z),17).x<.5?vec3(.34,.17,.12):vec3(.26,.30,.27);vec3 a=mix(vec3(.030,.060,.058),r*(.6+.7*c.w),in_);a*=.8+.3*step(.5,fract(c.y*c.z*9.));float mo=smoothstep(.45,.75,.5+.9*fbm(p,7,4,60));a=mix(a,vec3(.035,.15,.085),mo*.75);a=mix(a,vec3(.16,.20,.17),st*.55);
 vec2 g=fract(p*vec2(72.,54.))-.5;float lit=step(.965,h22(ivec2(floor(p*vec2(72.,54.))),72,77).x);em=vec3(.25,.95,.75)*lit*in_*smoothstep(.34,.1,length(g))*.55;return a;}`),
/* 19 Saat Mezarlığı: dials lying in the dust */ ground({ relief: .034, sun: '-.62,.55,.45', slope: 9, shade: 3, amb: '.18,.17,.19', sunCol: '1.15,.98,.74' }, `
vec4 dl(vec2 p,int F,int s){vec2 r;float e;vec3 c=cellId(p,F,s,r,e);float R=.26+.10*c.z;return vec4(length(r)/R,atan(r.y,r.x),c.x,c.y);}
float dh(vec4 d,float k){float r=d.x,a=d.y+d.z*6.28;float rim=smoothstep(1.10,1.05,r)*smoothstep(.86,.90,r);float tk=step(.90,cos(a*12.))*smoothstep(.62,.66,r)*smoothstep(.84,.80,r);float f=smoothstep(1.06,1.02,r);float h1=smoothstep(.05,.03,abs(sin(d.y-d.w*6.28))*r)*step(0.,cos(d.y-d.w*6.28))*step(r,.72),h2=smoothstep(.07,.05,abs(sin(d.y-d.z*19.))*r)*step(0.,cos(d.y-d.z*19.))*step(r,.45);return f*.55+rim*.45+(tk*.14+max(h1,h2)*.22+smoothstep(.12,.09,r)*.2)*k;}
float H(vec2 p){vec4 a=dl(p,7,5),b=dl(p,17,11);float g=.25+.35*fbm(p,3,3,20)+.05*fbm(p,40,2,30);return max(max(g,dh(a,1.)*.95),(dh(b,1.)*.6)*step(1.12,a.x));}
vec3 C(vec2 p,float h,vec3 n,out vec3 em){vec4 a=dl(p,7,5),b=dl(p,17,11);vec4 d=a.x<1.12?a:b;float f=smoothstep(1.06,1.02,d.x);float rim=f*smoothstep(.84,.88,d.x);float du=smoothstep(.40,.72,.5+.9*fbm(p,5,4,60));vec3 face=mix(vec3(.46,.42,.34),vec3(.12,.15,.20),step(.55,d.w));vec3 c=mix(vec3(.050,.045,.050),face,f*(1.-du*.85));c=mix(c,vec3(.52,.32,.11),rim*(1.-du*.5));float dk=dh(d,1.)-dh(d,0.);c=mix(c,vec3(.025),sat(dk*6.)*f*.9);
 em=vec3(.30,.70,1.)*step(.86,d.z)*f*smoothstep(.70,.0,abs(d.x-.45))*.07;return c;}`),
/* 20 Mıknatıs Kutbu: iron filings along the field */ ground({ relief: .045, sun: '-.55,.62,.55', slope: 5, shade: 3, amb: '.12,.18,.24', sunCol: '.72,.88,.95' }, `
vec2 pl(vec2 p,vec2 c){vec2 d=p-c;return d-floor(d+.5);}
float fl(vec2 p){vec2 a=pl(p,vec2(.27,.30)),b=pl(p,vec2(.73,.74)),c=pl(p,vec2(.78,.22)),d=pl(p,vec2(.22,.80));return atan(a.y,a.x)-atan(b.y,b.x)+atan(c.y,c.x)-atan(d.y,d.x);}
float near(vec2 p){return min(min(length(pl(p,vec2(.27,.30))),length(pl(p,vec2(.73,.74)))),min(length(pl(p,vec2(.78,.22))),length(pl(p,vec2(.22,.80)))));}
float H(vec2 p){vec2 q=p+.010*vec2(fbm(p,9,3,3),fbm(p,9,3,8));float s=sin(fl(q)*14.),m=near(p);float g=pow(.5+.5*s,1.6)*smoothstep(.02,.07,m)*(.55+.6*fbm(p,50,2,30));return g*.75+.35*fbm(p,3,3,20)+smoothstep(.055,.045,m)*.9;}
vec3 C(vec2 p,float h,vec3 n,out vec3 em){float m=near(p),s=.5+.5*sin(fl(p)*14.);float pole=smoothstep(.055,.050,m);vec3 a=mix(vec3(.014,.024,.040),vec3(.10,.14,.18),sat(h*.8));vec2 r=pl(p,vec2(.27,.30)),t=pl(p,vec2(.73,.74));float red=step(min(length(r),length(t)),m+.0001);a=mix(a,red>.5?vec3(.34,.05,.07):vec3(.06,.14,.36),pole*.9);
 float au=.5+.5*fbm(warp(p,3,.8,3,70),3,3,75);em=mix(vec3(.02,.60,.38),vec3(.42,.12,.60),smoothstep(.45,.75,au))*pow(s,14.)*.30*smoothstep(.45,.10,m)*smoothstep(.055,.075,m);em+=(red>.5?vec3(1.,.20,.24):vec3(.2,.5,1.))*smoothstep(.012,.0,abs(m-.052))*.30;return a;}`),
/* 21 İpek Geçit: webs with dew */ ground({ relief: .034, sun: '-.55,.62,.55', slope: 4, shade: 3, amb: '.26,.17,.32', sunCol: '.95,.78,.95' }, `
vec3 webc(vec2 p,int F,int s){vec2 r;float e;cellId(p,F,s,r,e);float a=atan(r.y,r.x),l=length(r);float sp=abs(sin(a*5.5))*l;float k=l*(1.+.10*abs(sin(a*5.5)));float rg=abs(fract(k*11.)-.5)/11.;return vec3(min(sp*.5,rg),e,l);}
float H(vec2 p){vec3 w=webc(p,4,3);float t=smoothstep(.011,.002,w.x)+smoothstep(.03,.0,w.y)*1.2;return .35+.45*fbm(warp(p,3,.6,3,20),3,4,24)+t*.36;}
vec3 C(vec2 p,float h,vec3 n,out vec3 em){vec3 w=webc(p,4,3);float t=sat(smoothstep(.010,.002,w.x)*smoothstep(.60,.40,w.z)+smoothstep(.030,.004,w.y));vec3 a=mix(vec3(.030,.012,.048),vec3(.17,.060,.17),sat(.5+.9*fbm(warp(p,3,.6,3,20),3,4,24)));a=mix(a,vec3(.60,.50,.64),t*.72);vec2 g=wor(p,90,40);float dw=smoothstep(.20,.06,g.x)*step(.80,h22(ivec2(floor(p*90.)),90,5).x);em=vec3(.80,.55,.95)*dw*.75*smoothstep(.2,.8,t+.3)+vec3(.40,.16,.42)*t*.055;return a;}`),
/* 22 Oyuncak Tersanesi: blocks and rails */ ground({ relief: .040, sun: '-.60,.58,.50', slope: 2.6, shade: 7, amb: '.24,.19,.19', sunCol: '1.10,.92,.74' }, `
vec4 blk(vec2 p){float F=8.;vec2 i=floor(p*F),h=h22(ivec2(i),8,5);if(h.x<.55){F=16.;i=floor(p*F);h=h22(ivec2(i),16,9);}return vec4((fract(p*F)-.5),F,h.y);}
float RL(vec2 p){float x=p.x+.055*sin(p.y*6.2831853)+.02*sin(p.y*12.566+1.);return min(abs(fract(x*2.+.36)-.5)/2.,1.);}
float H(vec2 p){vec4 c=blk(p);vec2 q=abs(c.xy);float R=.46-.08;vec2 d=max(q-R,0.);float in_=smoothstep(.085,.045,length(d));float st=c.w<.30?smoothstep(.20,.16,length(c.xy)):c.w<.55?smoothstep(.34,.30,q.x+q.y)*.8:0.;float h=in_*(.25+c.w*.95+.16*st);float r=RL(p);float rail=smoothstep(.0040,.0025,abs(r-.013)),sl=step(.55,fract(p.y*64.))*smoothstep(.021,.019,r);return mix(h,.10+rail*.42+sl*.16,smoothstep(.026,.023,r))+.02*fbm(p,30,2,40);}
vec3 C(vec2 p,float h,vec3 n,out vec3 em){em=vec3(0);vec4 c=blk(p);vec2 q=abs(c.xy);float R=.38;float in_=smoothstep(.085,.045,length(max(q-R,0.)));float k=fract(c.w*7.3);vec3 col=k<.22?vec3(.46,.070,.055):k<.42?vec3(.52,.29,.055):k<.62?vec3(.045,.17,.34):k<.76?vec3(.06,.25,.15):vec3(.44,.28,.15);float gr=.75+.45*fbm(vec2(p.x*2.,p.y),24,3,50);vec3 a=mix(vec3(.050,.032,.026),col*gr,in_);float wr=smoothstep(.45,.8,.5+.9*fbm(p,9,4,60));a=mix(a,vec3(.34,.21,.11)*gr,wr*.55*in_);float r=RL(p);vec3 rl=mix(vec3(.10,.060,.035),vec3(.46,.42,.40),smoothstep(.0045,.0025,abs(r-.013)));a=mix(a,rl,smoothstep(.026,.023,r));return a;}`),
/* 23 Haritacı'nın Evi: one endless map under a lamp */ ground({ relief: .026, sun: '-.58,.58,.56', slope: 4, shade: 4, amb: '.22,.19,.22', sunCol: '1.12,.90,.62' }, `
float L(vec2 p){return .5+.75*fbm(warp(p,3,.5,3,2),2,5,7);}
float H(vec2 p){float l=L(p),c=floor(max(l-.50,0.)*14.)/14.;vec2 f=abs(fract(p*4.)-.5);float fold=smoothstep(.02,.0,.5-max(f.x,f.y));return c*2.2+.12*fbm(p,5,3,20)-fold*.22+.03*fbm(p,50,2,40);}
vec3 C(vec2 p,float h,vec3 n,out vec3 em){float l=L(p),land=smoothstep(.498,.503,l);vec3 pa=mix(vec3(.40,.27,.14),vec3(.58,.43,.24),sat(.5+.9*fbm(p,4,4,60)));vec3 sea=mix(vec3(.030,.055,.095),vec3(.060,.12,.16),sat(.5+fbm(p,3,3,65)));vec3 a=mix(sea,pa,land);float cs=smoothstep(.007,.002,abs(l-.5));a=mix(a,vec3(.09,.035,.02),cs);float ct=abs(fract((l-.5)*14.)-.5);a=mix(a,vec3(.22,.10,.045),smoothstep(.44,.49,ct)*land*.6);float wv=abs(fract((.5-l)*26.)-.5);a=mix(a,vec3(.18,.30,.34),smoothstep(.45,.49,wv)*(1.-land)*smoothstep(.36,.5,l)*.6);
 vec2 g=abs(fract(p*8.)-.5);a=mix(a,mix(vec3(.20,.34,.40),vec3(.26,.12,.05),land),smoothstep(.494,.498,max(g.x,g.y))*.35);vec2 r;float e;vec3 c=cellId(p,6,9,r,e);float d=length(r);float route=smoothstep(.012,.006,abs(fract((p.x+p.y+.09*sin(p.x*18.85))*3.)-.5)/3.)*step(.45,fract((p.x-p.y)*46.));a=mix(a,vec3(.50,.055,.045),route*.8);em=vec3(1.1,.75,.34)*smoothstep(.035,.0,d)*step(.45,c.x)*.42;return a;}`),
];

export const SEAS = [
  { ...G, // 16 Kâğıt Denizi
    key: { dir: [-.52, .64, .60], col: [1.0, .93, .84], int: 3.1 }, rim: { dir: [.48, -.52, -.62], col: [1.0, .42, .44], int: 3.4 }, hemi: { sky: [.72, .66, .78], ground: [.40, .20, .18], int: .8 },
    haze: [.110, .070, .085], fog: .0048, top: [.026, .018, .030], bot: [.010, .004, .010], mulT: [1, 1, 1], mulB: [.85, .82, .9], calm: [.38, 1.0, .20, .060], sat: .50,
    wisp: [[.040, .026, .032], [.70, .50, .44]], wk: [.8, .20, .26, .7], stars: { c: [[1, .85, .7], [1, .7, .7], [.8, .85, 1]], p: [.3, .8, .4, .8], p2: [.5, .6, .12, .6] },
    look: { exposure: 1.02, bloom: .72, saturation: 1.05, contrast: 1.07, tint: [1.02, 1.0, .98], lift: [.004, .002, .004], vignette: .32, haze: .24 }, rock: [.62, .48, .36], accent: 0xffb0a0,
    env: { top: [.62, .54, .56], mid: [.20, .13, .15], bot: [.24, .10, .10], soft: [3.9, 3.5, 3.0], strip: [3.0, 1.2, 1.2], side: [1.4, 1.2, 1.4] },
    *build(e, s) { yield P.shoal(e, s, -760, [{ nx: .60, ph: .66, z: -110, s: 1.1, n: 22, rx: 15, ry: 6, v: .12 }, { nx: -.64, ph: .22, z: -95, s: 1.0, n: 20, rx: 13, ry: 5, v: -.14 }], [1.1, .95, .80]); yield* P.iceField(e, s, -600, [[.20, .07, .09], [.72, .42, .30], [.95, .80, .60]]); } },
  { ...G, // 17 Mürekkep Çukuru
    key: { dir: [-.48, .66, .60], col: [.82, .86, 1.0], int: 2.7 }, rim: { dir: [.46, -.54, -.62], col: [.20, .72, 1.0], int: 4.2 }, hemi: { sky: [.42, .42, .82], ground: [.06, .10, .24], int: .75 },
    haze: [.022, .024, .080], fog: .0054, top: [.006, .006, .024], bot: [.000, .001, .008], mulT: [1, 1, 1.05], mulB: [.8, .85, .95], calm: [.38, 1.0, .16, .045], sat: .45,
    wisp: [[.010, .010, .036], [.26, .28, .62]], wk: [1.4, .30, .40, .8], stars: { c: [[.4, .9, 1], [.6, .6, 1], [.9, .8, 1]], p: [-.1, 1.1, .5, 1], p2: [.8, .4, .14, .6] },
    look: { exposure: 1.06, bloom: .92, saturation: 1.06, contrast: 1.09, tint: [.98, .99, 1.04], lift: [.001, .002, .008], vignette: .42, haze: .30 }, rock: [.10, .09, .24], accent: 0x5ad8ff,
    env: { top: [.26, .28, .62], mid: [.04, .05, .15], bot: [.02, .05, .12], soft: [2.8, 3.0, 3.8], strip: [.4, 2.2, 3.4], side: [1.0, 1.0, 2.2] },
    *build(e, s) { yield P.jellies(e, s, -650, [{ nx: .82, ph: .66, z: -110, s: 5, rot: [.25, .5, .3], rate: .9, wob: 1.2, r: .5 }, { nx: -.84, ph: .22, z: -90, s: 4.4, rot: [.3, .2, -.4], rate: .9, wob: 1, r: .28 }], [[.05, .05, .30], [.20, .40, .95], [.30, .95, 1.0]], .55); yield* P.boulders(e, s, -700, { n: 15, alb: [.030, .026, .075], glow: [.05, .55, .85], crack: .035, spec: 1.3, x0: .66, size: .95, seed: 17 }); yield P.weeds(e, s, -600, 9, [.008, .006, .030], [.12, .12, .42]); } },
  { ...G, // 18 Batık Şehir
    key: { dir: [-.46, .70, .62], col: [.86, 1.0, .90], int: 2.8 }, rim: { dir: [.42, -.55, -.62], col: [.18, .92, .74], int: 3.5 }, hemi: { sky: [.46, .78, .74], ground: [.08, .20, .16], int: .75 },
    haze: [.024, .085, .080], fog: .0056, top: [.006, .024, .024], bot: [.000, .005, .008], mulT: [1, 1.03, 1.03], mulB: [.78, .86, .9], calm: [.38, 1.0, .15, .050], sat: .48, corr: [.80, .92, 1.05],
    wisp: [[.012, .032, .032], [.34, .58, .50]], wk: [1.0, .34, .40, .8], stars: { c: [[.6, 1, .8], [.8, 1, .9], [1, .9, .7]], p: [-.5, 1.1, .5, .9], p2: [.9, .5, .14, .5] },
    look: { exposure: 1.04, bloom: .82, saturation: 1.02, contrast: 1.09, tint: [.98, 1.02, 1.0], lift: [.001, .005, .005], vignette: .38, haze: .32 }, rock: [.24, .33, .29], accent: 0x8affd0,
    env: { top: [.32, .60, .56], mid: [.06, .15, .13], bot: [.03, .10, .08], soft: [3.0, 3.6, 3.2], strip: [.5, 2.6, 2.0], side: [1.0, 1.6, 1.4] },
    *build(e, s) { yield P.lighthouses(e, s, -720, [{ nx: .84, ph: .70, z: -150, s: 3.6, rot: [.9, .3, -.35], rate: .8 }, { nx: -.90, ph: .26, z: -130, s: 3.2, rot: [1.0, -.4, .5], rate: .8 }], [.35, .8, .62]); yield P.shoal(e, s, -760, [{ nx: -.58, ph: .62, z: -120, s: .9, n: 56, rx: 15, ry: 5, v: .18 }], [.65, 1.0, .85]); yield* P.boulders(e, s, -700, { n: 10, alb: [.16, .22, .19], crack: .05, spec: .2, x0: .74, size: .8, seed: 18 }); yield P.weeds(e, s, -600, 13, [.010, .055, .036], [.16, .48, .28]); } },
  { ...G, // 19 Saat Mezarlığı
    key: { dir: [-.50, .66, .60], col: [1.0, .92, .74], int: 3.0 }, rim: { dir: [.50, -.50, -.62], col: [.46, .72, 1.0], int: 3.6 }, hemi: { sky: [.58, .60, .70], ground: [.26, .17, .08], int: .7 },
    haze: [.062, .054, .052], fog: .0056, top: [.014, .013, .014], bot: [.004, .002, .003], mulT: [1, 1, 1], mulB: [.82, .82, .9], calm: [.38, 1.0, .19, .058], sat: .60,
    wisp: [[.022, .019, .018], [.44, .38, .30]], wk: [.7, .30, .32, .7], stars: { c: [[1, .82, .45], [.7, .85, 1], [1, .92, .75]], p: [.0, .9, .6, .8], p2: [.6, .3, .12, .6] },
    look: { exposure: 1.04, bloom: .82, saturation: 1.0, contrast: 1.10, tint: [1.01, 1.0, .99], lift: [.003, .003, .004], vignette: .40, haze: .28 }, rock: [.42, .30, .15], accent: 0xffcf80,
    env: { top: [.42, .44, .52], mid: [.12, .10, .09], bot: [.16, .09, .03], soft: [3.6, 3.3, 2.7], strip: [.8, 1.8, 3.2], side: [1.5, 1.3, 1.1] },
    *build(e, s) { const L = [1.0, .74, .34]; yield P.rings(e, s, -760, [{ nx: .82, ph: .72, z: -140, s: 22, rate: .8, rot: [.5, -.4, 0], axis: [0, 0, 1], spin: .10 }, { nx: -.92, ph: .28, z: -115, s: 17, rate: .85, rot: [-.4, .5, 0], axis: [0, 0, 1], spin: -.16 }, { nx: -.70, ph: .82, z: -190, s: 20, rate: .7, rot: [.9, .2, 0], axis: [0, 0, 1], spin: .07 }], '1.2', L); yield* P.boulders(e, s, -700, { n: 11, alb: [.20, .15, .085], crack: .05, spec: .5, x0: .74, size: .7, seed: 19 }); } },
  { ...G, // 20 Mıknatıs Kutbu
    key: { dir: [-.48, .66, .60], col: [.86, .96, 1.0], int: 2.8 }, rim: { dir: [.46, -.54, -.62], col: [.24, 1.0, .68], int: 4.0 }, hemi: { sky: [.44, .66, .82], ground: [.14, .10, .26], int: .75 },
    haze: [.020, .056, .076], fog: .0050, top: [.005, .018, .024], bot: [.004, .001, .012], mulT: [1, 1, 1], mulB: [.8, .85, .95], calm: [.38, 1.0, .16, .048], sat: .50,
    wisp: [[.008, .034, .034], [.30, .66, .54]], wk: [1.3, .24, .30, .9], stars: { c: [[.5, 1, .8], [.9, .6, 1], [.9, .97, 1]], p: [.4, 1.3, .5, .9], p2: [.9, .3, .13, .5] },
    look: { exposure: 1.04, bloom: .92, saturation: 1.05, contrast: 1.08, tint: [.98, 1.01, 1.01], lift: [.001, .004, .006], vignette: .36, haze: .28 }, rock: [.17, .22, .30], accent: 0x70ffc0,
    env: { top: [.30, .52, .60], mid: [.06, .12, .16], bot: [.08, .04, .14], soft: [3.0, 3.6, 3.6], strip: [.4, 3.0, 1.8], side: [1.6, 1.0, 2.2] },
    *build(e, s) { yield* P.iceField(e, s, -600, [[.020, .035, .060], [.14, .26, .32], [.45, .75, .78]]); yield* P.boulders(e, s, -700, { n: 12, alb: [.07, .085, .11], glow: [.10, 1.0, .60], crack: .035, spec: 1.0, x0: .70, size: .8, seed: 20 }); } },
  { ...G, // 21 İpek Geçit
    key: { dir: [-.50, .64, .60], col: [1.0, .90, .98], int: 2.9 }, rim: { dir: [.48, -.52, -.62], col: [.92, .50, 1.0], int: 3.8 }, hemi: { sky: [.68, .56, .86], ground: [.26, .10, .24], int: .8 },
    haze: [.070, .034, .084], fog: .0050, top: [.018, .009, .024], bot: [.007, .001, .009], mulT: [1, 1, 1.02], mulB: [.88, .82, .95], calm: [.38, 1.0, .20, .060], sat: .46,
    wisp: [[.030, .014, .038], [.66, .46, .70]], wk: [1.5, .16, .20, .85], stars: { c: [[1, .82, 1], [.85, .85, 1], [1, .9, .9]], p: [.1, .6, .8, 1], p2: [.8, .3, .16, .5] },
    look: { exposure: 1.03, bloom: .92, saturation: 1.02, contrast: 1.07, tint: [1.01, .99, 1.02], lift: [.003, .001, .005], vignette: .36, haze: .28 }, rock: [.44, .30, .46], accent: 0xffb8f0,
    env: { top: [.52, .42, .66], mid: [.14, .08, .17], bot: [.14, .04, .13], soft: [3.7, 3.3, 3.8], strip: [2.6, 1.4, 3.0], side: [1.5, 1.2, 1.9] },
    *build(e, s) { yield P.glows(e, s, -760, [{ nx: .62, ph: .34, z: -200, s: 14, rate: .6 }, { nx: -.66, ph: .74, z: -210, s: 17, rate: .6 }, { nx: -.86, ph: .10, z: -170, s: 11, rate: .6 }], [.85, .50, .95], { power: .55 }); yield P.jellies(e, s, -650, [{ nx: .84, ph: .60, z: -105, s: 4.6, rot: [.25, .5, .3], rate: .9, wob: 1.2, r: .9 }], [[.30, .10, .32], [.85, .55, .90], [1.0, .85, 1.0]], .5); yield* P.boulders(e, s, -700, { n: 13, alb: [.24, .15, .26], crack: .05, spec: .5, frost: .5, x0: .70, size: .85, seed: 21 }); } },
  { ...G, // 22 Oyuncak Tersanesi
    key: { dir: [-.50, .66, .62], col: [1.0, .92, .78], int: 3.1 }, rim: { dir: [.48, -.52, -.62], col: [1.0, .46, .30], int: 3.4 }, hemi: { sky: [.66, .64, .78], ground: [.38, .20, .12], int: .8 },
    haze: [.090, .054, .044], fog: .0050, top: [.022, .014, .014], bot: [.008, .002, .003], mulT: [1, 1, 1], mulB: [.85, .82, .88], calm: [.38, 1.0, .17, .054], sat: .52,
    wisp: [[.030, .018, .016], [.58, .40, .28]], wk: [.8, .22, .26, .65], stars: { c: [[1, .75, .35], [1, .55, .5], [.6, .85, 1]], p: [.8, 1.3, .8, 1], p2: [.7, .7, .16, .8] },
    look: { exposure: 1.03, bloom: .78, saturation: 1.08, contrast: 1.07, tint: [1.02, 1.0, .98], lift: [.004, .002, .002], vignette: .34, haze: .26 }, rock: [.58, .36, .18], accent: 0xffc050,
    env: { top: [.54, .52, .60], mid: [.17, .12, .10], bot: [.22, .08, .04], soft: [3.8, 3.5, 3.0], strip: [3.0, 1.4, .7], side: [1.2, 1.4, 2.0] },
    *build(e, s) { yield P.rings(e, s, -760, [{ nx: .86, ph: .70, z: -140, s: 17, rate: .8, rot: [.3, -.3, 0], axis: [0, 0, 1], spin: .22 }, { nx: -.90, ph: .24, z: -120, s: 14, rate: .85, rot: [-.3, .4, 0], axis: [0, 0, 1], spin: -.26 }], '1.2', [1.0, .55, .3]); yield* P.iceField(e, s, -600, [[.30, .05, .04], [.55, .30, .08], [.85, .62, .36]]); } },
  { ...G, // 23 Haritacı'nın Evi
    key: { dir: [-.52, .62, .60], col: [1.0, .90, .70], int: 3.0 }, rim: { dir: [.48, -.50, -.62], col: [.36, .74, 1.0], int: 3.8 }, hemi: { sky: [.58, .56, .74], ground: [.34, .20, .10], int: .72 },
    haze: [.066, .046, .050], fog: .0052, top: [.016, .012, .018], bot: [.006, .002, .002], mulT: [1, 1, 1], mulB: [.84, .82, .9], calm: [.38, 1.0, .19, .058], sat: .55,
    wisp: [[.024, .017, .018], [.50, .38, .28]], wk: [.9, .22, .28, .7], stars: { c: [[1, .84, .5], [.6, .85, 1], [1, .95, .8]], p: [.1, 1.0, .9, 1.1], p2: [1.0, .3, .18, .4] },
    look: { exposure: 1.03, bloom: .90, saturation: 1.02, contrast: 1.10, tint: [1.02, 1.0, .98], lift: [.003, .002, .004], vignette: .42, haze: .26 }, rock: [.46, .32, .18], accent: 0xffd890,
    env: { top: [.42, .42, .56], mid: [.13, .10, .10], bot: [.22, .11, .03], soft: [3.7, 3.3, 2.6], strip: [.8, 2.0, 3.2], side: [1.5, 1.2, 1.0] },
    *build(e, s) { const M = { nx: -.62, ny: .52, z: -330, rate: .05 }; yield P.glows(e, s, -795, [{ ...M, s: 70 }], [1.0, .74, .38], { power: 1.2 }); yield planet(e, s, -790, { ...M, s: 24, cols: [[.02, .05, .09], [.05, .11, .15], [.40, .27, .13], [.62, .46, .26]], atm: [1.0, .8, .45], sun: [-.45, .55, .55], style: [0, 1.2, 0, 3.4], clear: 1 }); yield P.rings(e, s, -760, [{ nx: .84, ph: .66, z: -140, s: 26, rate: .8, rot: [.6, -.5, 0], axis: [.2, .9, .3], spin: .16 }, { nx: -.90, ph: .22, z: -110, s: 15, rate: .85, rot: [-.5, .4, 0], axis: [.3, .8, -.2], spin: -.22 }], '1.2', [1.0, .74, .34]); } },
];
