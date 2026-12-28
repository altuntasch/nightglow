// Sculpts of the Deep Ones. Nose +Y, top +Z. Each entry: { rim, build(S opaque, M membrane+glow), anim: GLSL on p (attribute A, time T, charge CH) }
import { C, clamp, lerp, smooth, bump, mix3, TAU, rng, cr } from './sculpt.js';
import { CREATURES2 } from './creatures2.js'; import { CREATURES3 } from './creatures3.js'; import { CREATURES4 } from './creatures4.js'; import { CREATURES5 } from './creatures5.js';

const set = (s, c) => { s.r = c[0]; s.g = c[1]; s.b = c[2]; };
const glow = (s, c, k) => { s.er += c[0] * k; s.eg += c[1] * k; s.eb += c[2] * k; };

/* ---------------------------------------------------------------- zerre: copepod */
const zerre = {
  rim: C('#5af0ff', 1.5), fill: 1.15,
  mark: `if(pid==2){float n=vnoise(o*vec3(9.,5.,9.));float l=(1.-edge(.03,abs(n-.5)))*smoothstep(0.,.2,o.z);emi+=vec3(.05,.7,.9)*l*.55;alb*=.8+.5*edge(.5,n);}`,
  anim: `if(A.x>0.5&&A.x<1.5){float k=A.y;float w=sin(T*7.)*.5+sin(T*3.1)*.5;p.xy=(r2(sign(p.x)*w*.16*k)*(p.xy-vec2(0.,.55)))+vec2(0.,.55);p.z+=sin(T*7.-k*2.)*.08*k;}
 else if(A.x>1.5&&A.x<2.5){float k=-.05-p.y;p.x+=sin(T*8.-k*3.)*.09*k*k*1.6;}
 else if(A.x>2.5){float k=A.y;p.y+=sin(T*16.+A.z)*.10*k;p.z-=abs(cos(T*16.+A.z))*.04*k;}`,
  build(S, M) {
    const dk = C('#052a3a'), md = C('#127083'), lt = C('#7fe9e2'), cy = C('#38f0ff'), pk = C('#ff3d7d');
    S.loft([[.80, 0, 0, 0], [.79, .09, .07, .06], [.68, .23, .19, .13], [.46, .345, .29, .19], [.2, .385, .33, .21], [.0, .36, .3, .19], [-.1, .27, .22, .15], [-.13, .0, .0, .0]], 18, 26, {
      pat: 2, us: 12, vs: 18, amt: .7, rough: .22, irid: .9,
      def: (p, u, a) => { p.z += .035 * bump(p.x, 0, .06) * Math.max(0, Math.sin(a)) * smooth(0, .3, u); },
      paint: (s, u, v, p) => {
        const top = smooth(-.1, .3, p.z); set(s, mix3(mix3(lt, md, top), dk, smooth(.05, .6, top) * .95));
        const seam = bump(p.y, .43, .02) + bump(p.y, .06, .02); s.r *= 1 - .6 * seam; s.g *= 1 - .6 * seam; s.b *= 1 - .6 * seam;
        glow(s, cy, .5 * bump(p.y, -.09, .035) + .10 * bump(p.y, .43, .025));
        s.ao = .55 + .45 * smooth(-.2, .1, p.z);
      }
    });
    // luminous oil sac
    S.ell([0, .2, .245], [.115, .24, .125], 14, 10, { pat: 6, col: C('#0b5a66'), emi: C('#35f3ff', 2.4), rough: .08, irid: .3 });
    for (let k = 0; k < 4; k++) {
      const y = -.08 - k * .145, w = .27 - k * .052, h = .2 - k * .035;
      S.loft([[y + .05, 0, 0, 0], [y + .04, w * .6, h * .6, h * .5], [y - .03, w * .9, h * .95, h * .7], [y - .12, w * 1.04, h * 1.08, h * .75], [y - .15, w * .98, h * .98, h * .7], [y - .152, w * .5, h * .5, h * .4]], 8, 16, {
        irid: .9, rough: .2, anim: [2, 0, 0, 0], minV: 9,
        paint: (s, u, v, p) => { set(s, mix3(md, dk, smooth(0, .15, p.z))); glow(s, cy, 1.5 * bump(u, .74, .07)); }
      });
    }
    S.tube([[.05, -.60, 0], [.09, -.78, 0], [.2, -.95, .02], [.27, -1.05, .04]], [.05, .045, .03, .012], 7, 7, { mirror: true, col: md, anim: [2, 0, 0, 0], paint: (s, u) => glow(s, cy, 1.6 * smooth(.5, 1, u)) });
    M.fin([[.06, -.70, 0], [.12, -.86, 0], [.26, -1.04, .03]], [[.13, -.98, 0], [.24, -1.2, .02], [.52, -1.12, .08]], 12, 3, { mirror: true, ribs: 6, scallop: .35, col: C('#1a8fa8'), rough: .22, metal: 1.2, irid: .5, emi: C('#20c8e8', .35), anim: [2, 0, 0, 0] });
    // sweeping antennae with feathered setae
    const ant = [[.12, .68, .06], [.36, .80, .10], [.66, .72, .12], [.90, .46, .10], [.98, .14, .05], [.93, -.14, 0]];
    S.tube(ant, [.05, .04, .034, .027, .018, .008], 16, 7, { mirror: true, minU: 9, col: C('#2a9db0'), rough: .3, paint: (s, u) => { s.a0 = 1; s.a1 = u; const j = Math.pow(.5 + .5 * Math.cos(u * TAU * 9), 6); s.ao = .55; glow(s, cy, .04 + .5 * j); glow(s, pk, 1.6 * smooth(.86, 1, u)); } });
    M.fin(ant, [[.2, .74, .1], [.5, 1.0, .16], [.9, .94, .18], [1.2, .56, .14], [1.24, .12, .05], [1.05, -.28, -.02]], 26, 3, { mirror: true, ribs: 13, scallop: .3, col: C('#0a5068'), rough: .16, metal: 1, irid: .35, emi: C('#28d4f4', .30), paint: (s, u, v) => { s.a0 = 1; s.a1 = u; if (v > .6) { s.er += .85; s.eg += .10; s.eb += .30; } } });
    // swimming legs
    for (let k = 0; k < 4; k++) S.tube([[.2, .38 - k * .15, -.1], [.43, .37 - k * .16, -.13], [.55 - k * .02, .22 - k * .17, -.11], [.60 - k * .03, .08 - k * .17, -.06]], [.045, .036, .024, .008], 7, 6, { mirror: true, col: md, paint: (s, u) => { s.a0 = 3; s.a1 = u; s.a2 = k * 1.3; glow(s, cy, 1.3 * smooth(.6, 1, u)); } });
    S.eye([0, .585, .205], [0, .5, .9], .098, { emi: C('#ff3f7f', 3.2), pupil: .3 });
    M.halo([0, .585, .3], .26, C('#ff3f7f', .3)); M.halo([0, .2, .3], .5, C('#26d8ff', .32));
  }
};

/* ---------------------------------------------------------------- vatoz: manta */
const vatoz = {
  rim: C('#5a8cff', 1.4), fill: 1.15,
  mark: `if(pid==2&&o.z>-.02){float x=abs(o.x);float yy=o.y-.05*vnoise(o*9.);
   float c=.30-.42*x-.35*x*x;float w=.085*smoothstep(.13,.30,x)*smoothstep(.78,.42,x);float m=1.-edge(w,abs(yy-c)*1.);
   m*=1.-.85*(1.-edge(.33,worley(o.xy*9.,.8).x))*smoothstep(.35,.6,x);
   vec3 wl=worley(o.xy*vec2(11.),.9);float sp=(1.-edge(.10+.22*wl.z,wl.x))*smoothstep(.18,.5,x)*(1.-m)*step(.35,wl.z);
   alb=mix(alb,vec3(.62,.80,1.),m*.85);emi+=vec3(.08,.32,1.)*m*.22;rg=mix(rg,.32,m);
   alb=mix(alb,vec3(.25,.55,1.),sp*.7);emi+=vec3(.10,.42,1.)*sp*.55;
   float g=0.;for(int i=0;i<4;i++){float gy=.10-float(i)*.085;g=max(g,(1.-edge(.011,abs(o.y-gy-.25*(x-.2))))*smoothstep(.125,.14,x)*(1.-smoothstep(.25,.265,x)));}
   alb*=1.-.9*g;emi+=vec3(.35,.25,1.)*g*2.2;}`,
  anim: `if(A.x>1.5){float k=max(0.,-.45-p.y);p.x+=sin(T*3.2-k*3.4)*.16*k;p.z+=cos(T*2.3-k*3.)*.06*k;}
 else{float ax=abs(p.x);float k=pow(ax,1.7);float w=sin(T*3.4-ax*1.7-p.y*.7);p.z+=w*k*.34+.05*k;p.x-=sign(p.x)*k*.06*(1.+w)*.6;p.y+=cos(T*3.4-ax*1.7)*k*.035;}`,
  build(S, M) {
    const dk = C('#0f1a52'), md = C('#2b49b8'), be = C('#b9cdfb'), bl = C('#4fa8ff'), wh = C('#cfe4ff'), vi = C('#8a5bff');
    const half = 1.04;
    const yL = s => .47 - .16 * Math.pow(s, 1.25) - .44 * Math.pow(s, 3.6), yT = s => -.60 + .36 * Math.pow(s, .8) + .10 * Math.sin(Math.PI * s) - .28 * Math.pow(s, 4);
    S.surf(34, 22, (u, v, p) => {
      const q = clamp(u * 2 - 1, -1.01, 1.01), s = Math.min(1, Math.abs(q)), a = v * TAU, c = (1 - Math.cos(a)) / 2, l = yL(s), t = Math.min(l - .02, yT(s)), ch = l - t;
      const th = (.255 * Math.exp(-s * s * 11) + .085 * (1 - s) + .012) * Math.sin(a) * (1.05 - .55 * c);
      p.x = q * half; p.y = l - ch * c; p.z = (th > 0 ? th : th * .62) + .02 * bump(s, 0, .05) * Math.max(0, Math.sin(a)) - .03 * s;
    }, {
      irid: 1, rough: .24, pat: 2, us: 34, vs: 26, amt: .45,
      paint: (s, u, v, p) => {
        const q = Math.abs(u * 2 - 1), a = v * TAU, c = (1 - Math.cos(a)) / 2, top = Math.sin(a) > 0;
        if (!top) { set(s, mix3(be, dk, smooth(.4, 1, q))); s.ao = .75; }
        else {
          set(s, mix3(dk, md, clamp(.15 + .8 * smooth(.35, 1, q) * (1 - c) + .25 * bump(c, .15, .1))));
          // gill lights
          for (let g = 0; g < 3; g++) 0;
        }
        glow(s, bl, 2.3 * Math.pow(c, 14) * smooth(.05, .3, q) + 1.5 * smooth(.93, 1, q) + .35 * Math.pow(1 - c, 16));
      }
    });
    // cephalic horns
    S.tube([[.17, .34, 0], [.215, .50, .02], [.225, .66, .05], [.165, .80, .04]], [.09, .085, .06, .02], 9, 10, { mirror: true, flat: .62, irid: 1, rough: .22, paint: (s, u) => { set(s, mix3(md, dk, u)); glow(s, bl, 2.2 * smooth(.72, 1, u)); } });
    // mouth slot
    S.ell([0, .43, .015], [.155, .06, .045], 14, 7, { col: C('#070a22'), emi: C('#5b6cff', .55), rough: .5, irid: 0 });
    S.ell([.262, .39, .05], [.085, .10, .075], 12, 7, { mirror: true, col: dk, irid: 1, rough: .2 });
    S.eye([.285, .40, .075], [.6, .3, .75], .066, { mirror: true, emi: C('#6fe0ff', 3), pupil: -.4 });
    // whip tail and sting
    S.tube([[0, -.42, .02], [0, -.62, .02], [0, -.95, .0], [0, -1.28, -.02], [0, -1.62, 0]], [.085, .045, .026, .018, .006], 20, 8, { col: dk, irid: .7, minU: 9, anim: [2, 0, 0, 0], paint: (s, u) => { set(s, mix3(dk, md, u)); glow(s, bl, 1.6 * Math.pow(.5 + .5 * Math.cos(u * 40), 8) * smooth(.2, .4, u) + 3 * smooth(.92, 1, u)); } });
    // pelvic finlets, dorsal fin
    M.fin([[.05, -.46, 0], [.1, -.5, 0], [.17, -.46, 0]], [[.07, -.72, .02], [.18, -.74, .03], [.28, -.6, .02]], 8, 3, { mirror: true, ribs: 4, col: C('#274bd0'), rough: .5, metal: 1, irid: .8, emi: C('#3b7bff', .4) });
    // translucent trailing veil
    const B = [], Tp = []; for (let i = 0; i <= 8; i++) { const s = .1 + i / 8 * .9, t = yT(s); B.push([s * half, t + .03, -.03 * s]); Tp.push([s * half * (1.0 + .03 * s), t - .13 - .05 * Math.sin(i * 1.9) - .05 * s, -.03 * s]); }
    M.fin(B, Tp, 30, 3, { mirror: true, ribs: 11, scallop: .25, col: C('#1f43c8'), rough: .28, metal: 1.2, irid: .8, emi: C('#3f8dff', .5) });
    M.halo([.24, .74, .05], .2, C('#4fa8ff', .25)); M.halo([-.24, .74, .05], .2, C('#4fa8ff', .25));
  }
};

/* ---------------------------------------------------------------- fener: anglerfish */
const fener = {
  rim: C('#c98cff', 1.0), fill: 1.2,
  mark: `if(pid==2&&A0<.5){float n=vnoise(o*vec3(5.,8.,5.)+3.);float t=smoothstep(.0,.35,o.z);float m=edge(.56,n)*t;alb=mix(alb,vec3(.34,.035,.20),m*.75);
   float ln=(1.-edge(.045,abs(n-.56)))*t;alb=mix(alb,vec3(1.,.35,.65),ln*.45);vec3 w=worley(o.xy*13.,.9);float s=(1.-edge(.16,w.x))*step(.72,w.z)*t;emi+=vec3(.55,1.,.10)*s*.7;}`.replaceAll('A0', '(o.y>.60?1.:0.)'),
  anim: `if(A.x>.5&&A.x<1.5){float a=(-.10-.05*sin(T*1.7)-.34*CH)*A.y;vec2 q=p.yz-vec2(.02,-.1);p.yz=r2(a)*q+vec2(.02,-.1);}
 else if(A.x>1.5&&A.x<2.5){float k=A.y;p.x+=sin(T*1.9)*.10*k*k;p.z+=cos(T*2.6)*.05*k;p.y+=sin(T*2.6)*.035*k;}
 else if(A.x>2.5&&A.x<3.5){float k=A.y;p.y+=sin(T*4.-k*1.6+p.y*3.)*.12*k;p.z+=cos(T*4.-k*1.6)*.12*k;}
 else if(A.x>3.5){float k=-.55-p.y;p.x+=sin(T*4.4-k*2.)*.22*max(k,0.);}
 if(A.x<.5){float b=sin(T*1.7)*.018;p.xz*=1.+b;}`,
  build(S, M) {
    const dk = C('#2a1038'), md = C('#4c1c60'), sk = C('#7d3272'), li = C('#c8ff4a'), tooth = C('#fff3d8'), fl = C('#ff5a8a');
    const R = rng(7);
    // upper body
    S.loft([[.40, .0, .0, .0, .05], [.42, .30, .07, .04, .07], [.41, .50, .16, .1, .06], [.30, .62, .33, .22, .03], [.10, .67, .46, .34], [-.14, .60, .47, .36], [-.38, .42, .36, .29], [-.58, .23, .23, .2], [-.74, .13, .15, .13], [-.8, 0, 0, 0]], 24, 30, {
      pat: 2, us: 15, vs: 15, amt: .8, rough: .34, irid: .7,
      def: (p, u, a) => { const t = Math.max(0, Math.sin(a)); p.z += .05 * bump(p.x, 0, .10) * t * smooth(.2, .5, u); const br = bump(Math.abs(p.x), .33, .13) * bump(p.y, .27, .1) * t; p.z += br * .10; p.y += .10 * (1 - Math.pow(clamp(Math.abs(p.x) / .6), 2)) * bump(u, .22, .10) * .6; },
      paint: (s, u, v, p) => {
        const t = smooth(-.15, .4, p.z); set(s, mix3(sk, mix3(md, dk, smooth(.3, 1, t)), smooth(0, .55, t)));
        
        s.ao = .5 + .5 * smooth(-.35, .1, p.z);
      }
    });
    // lateral photophores
    for (let i = 0; i < 6; i++) { const y = .10 - i * .125, x = .50 - i * i * .0125 - i * .006, z = .30 - i * .022; S.ell([x, y, z], [.026, .030, .024], 7, 4, { mirror: true, pat: 6, col: md, emi: C('#c8ff4a', 2.6), rough: .1, minU: 6, minV: 3 }); }
    // maw: glowing throat between the jaws
    S.surf(16, 10, (u, v, p) => { const a = lerp(-.12, Math.PI + .12, u), r = v; p.x = Math.cos(a) * .59 * r; p.y = .10 + Math.sin(a) * .70 * r; p.z = -.30 + .15 * r * r; }, { col: C('#1b0412'), rough: .55, irid: .1, flip: true, anim: [1, .6, 0, 0], paint: (s, u, v) => { const k = Math.pow(1 - v, 1.4); s.er = 1.9 * k + .10; s.eg = .16 * k + .008; s.eb = .42 * k + .035; if (s) s.amt = 1; } });
    // lower jaw: heavy crescent
    const jw = u => lerp(-.32, Math.PI + .32, u);
    S.surf(26, 10, (u, v, p) => {
      const a = jw(u), k = Math.sin(clamp(u) * Math.PI), th = .05 + .07 * Math.pow(k, .7), b = v * TAU, rx = .60, ry = .70, o = Math.cos(b) * th, z = Math.sin(b) * th * 1.35;
      p.x = Math.cos(a) * (rx + o); p.y = .10 + Math.sin(a) * (ry + o); p.z = -.17 + .10 * k + z - .02;
    }, {
      pat: 2, us: 24, vs: 6, rough: .3, irid: .7, anim: [1, 1, 0, 0],
      paint: (s, u, v, p) => { set(s, mix3(sk, md, smooth(-.2, .1, p.z))); const inn = smooth(.1, -.5, Math.cos(v * TAU)); set(s, mix3([s.r, s.g, s.b], C('#4a0820'), inn)); s.er = .55 * inn; s.eg = .03 * inn; s.eb = .12 * inn; s.irid = .7 * (1 - inn); s.a1 = 1; }
    });
    // teeth: lower ones rake up and outward, upper ones hook over the maw
    const nT = 11;
    for (let i = 0; i < nT; i++) {
      const u = lerp(.13, .87, i / (nT - 1)), a = jw(u), k = Math.sin(u * Math.PI), L = (i % 2 ? .20 : .33) * (.65 + .45 * k) * (.9 + .25 * R()), dx = Math.cos(a), dy = Math.sin(a);
      S.spike([dx * .60, .10 + dy * .70, -.03 + .05 * k], [dx * .60, dy * .66, .52], L, .04, { col: tooth, rough: .16, irid: .25, bend: [-dx * .10, -dy * .09, .10], anim: [1, 1, 0, 0], rows: 4, paint: (s, u2) => { s.er = .22 + .5 * u2 * u2; s.eg = .20 + .55 * u2 * u2; s.eb = .13 + .28 * u2 * u2; } });
    }
    for (let i = 0; i < 8; i++) {
      const x = lerp(-.42, .42, i / 7), L = (i % 2 ? .16 : .25) * (1 - .4 * Math.abs(x)) * (.9 + .25 * R()), y = .47 - x * x * .42;
      S.spike([x, y, .05], [x * .25, .86, -.12], L, .03, { col: tooth, rough: .16, irid: .25, bend: [-x * .1, 0, -.06], rows: 4, paint: (s, u2) => { s.er = .2 + .45 * u2; s.eg = .18 + .45 * u2; s.eb = .12 + .25 * u2; } });
    }
    // eyes under heavy brows
    S.ell([.335, .285, .33], [.125, .115, .10], 14, 8, { mirror: true, col: md, irid: .7, rough: .25 });
    S.eye([.345, .32, .37], [.28, .55, .8], .088, { mirror: true, emi: C('#d6ff52', 3), pupil: .2 });
    // lantern lure: stalk, brass-less organic cage, bulb
    const L = [[0, .06, .44], [0, .12, .72], [0, .42, .93], [0, .80, .90], [0, 1.0, .72]];
    S.tube(L, [.052, .036, .026, .022, .03], 18, 8, { ref: [1, 0, 0], minU: 9, irid: .8, paint: (s, u) => { s.a0 = 2; s.a1 = u; set(s, mix3(md, sk, u)); glow(s, li, 1.4 * Math.pow(.5 + .5 * Math.cos(u * 34), 10) * smooth(.15, .5, u)); } });
    const lc = [0, 1.05, .60];
    S.ell(lc, [.135, .16, .135], 18, 12, { pat: 6, col: C('#5c7a10'), emi: C('#b8ff30', 2.4), rough: .05, irid: .3, anim: [2, 1, 0, 0] });
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + .3, c = Math.cos(a), s1 = Math.sin(a); S.tube([[c * .03, .92, .66 + s1 * .03], [c * .145, .98, .62 + s1 * .145], [c * .155, 1.09, .59 + s1 * .155], [c * .07, 1.24, .57 + s1 * .07]], [.026, .024, .018, .005], 7, 6, { col: md, irid: .8, anim: [2, 1, 0, 0], ref: [c, 0, s1 + .01] }); }
    M.halo(lc, .85, C('#b4ff3a', .34), [2, 1, 0, 0]); M.halo(lc, .32, C('#e2ff80', .4), [2, 1, 0, 0]);
    // dorsal spines with membrane
    const DB = [], DT = [];
    for (let i = 0; i < 5; i++) { const y = -.06 - i * .13, z = .47 - i * i * .014, l = .26 - i * .022; DB.push([0, y, z - .04]); DT.push([0, y - .16, z + l]); S.spike([0, y, z - .04], [0, -.45, .88], l + .05, .024, { col: md, bend: [0, -.05, -.03], rows: 4, paint: (s, u) => glow(s, li, 2 * smooth(.7, 1, u)) }); }
    M.fin(DB, DT, 12, 3, { ribs: 4, scallop: .3, col: C('#7a2a80'), rough: .4, metal: 1, irid: .8, emi: C('#ff5fb0', .15) });
    // pectoral fans, tail fan
    const ped = [[.52, -.02, -.04], [.55, -.12, -.05], [.52, -.24, -.05]];
    M.fin(ped, [[1.0, .16, .06], [1.10, -.22, .1], [.80, -.54, .02]], 22, 5, { mirror: true, ribs: 7, scallop: .22, bulge: .06, col: C('#8a2f86'), rough: .55, metal: 1.1, irid: .9, emi: C('#ff63b8', .22), paint: (s, u, v) => { s.a0 = 3; s.a1 = v; if (v > .8) { s.er += .35; s.eg += .5; s.eb += .1; } } });
    S.tube(ped, [.03, .05, .03], 5, 8, { mirror: true, col: md, cap0: .2 });
    M.fin([[-.10, -.72, 0], [0, -.76, 0], [.10, -.72, 0]], [[-.40, -1.10, .06], [0, -1.24, .0], [.40, -1.10, .06]], 20, 4, { ribs: 7, scallop: .2, col: C('#8a2f86'), rough: .55, metal: 1.1, irid: .9, emi: C('#ff63b8', .22), paint: (s, u, v) => { s.a0 = 4; if (v > .8) { s.er += .35; s.eg += .5; s.eb += .1; } } });
    // chin barbels
    for (let i = -1; i <= 1; i += 2) S.tube([[i * .3, .66, -.12], [i * .36, .84, -.18], [i * .30, .98, -.12]], [.022, .015, .006], 7, 6, { col: sk, anim: [1, 1, 0, 0], paint: (s, u) => glow(s, li, 3 * smooth(.75, 1, u)) });
  }
};

/* ---------------------------------------------------------------- medusa: jellyfish */
const medusa = {
  rim: C('#c07cff', .85), rimK: .9, fill: 1.1,
  anim: `float cyc=sin(T*2.6);float sq=.5+.5*cyc;
 if(A.x<.5){float k=smoothstep(.75,-.1,p.y);float s=1.+(sq*.22-.10)*k;p.xz*=s;p.y+=(-.05*sq)*k+.04*sq;}
 else{float k=max(0.,.12-p.y);float a=A.z;float r=1.+(sq*.22-.10)*A.y*exp(-k*2.);p.xz*=r;float w=T*2.6-k*(4.2)+a;
  p.x+=sin(w)*.13*k*A.w;p.z+=cos(w*.9+1.)*.10*k*A.w;p.y+=.04*sq;}`,
  build(S, M) {
    const pk = C('#ff4fd0'), mg = C('#b01f9c'), dk = C('#4a0f5c'), wt = C('#ffd9f7'), hot = C('#ff8ae6');
    const R = rng(3);
    const prof = [[0, .72], [.22, .70], [.42, .60], [.56, .42], [.635, .20], [.65, .02], [.60, -.07], [.50, -.05], [.38, .08], [.2, .22], [0, .26]];
    const bell = (off, sc) => (u, v, p) => { const a = u * TAU, lob = 1 + .035 * Math.cos(a * 16) * smooth(.3, .6, v) * (v < .7 ? 1 : .3), r = Math.max(0, cr(prof, v, 0)) * sc * lob; p.x = Math.cos(a) * r; p.z = Math.sin(a) * r; p.y = cr(prof, v, 1) * sc + off - .035 * Math.cos(a * 16) * bump(v, .55, .12); };
    M.surf(48, 16, bell(0, 1), {
      pat: 8, us: 16, rough: .26, metal: .95, irid: .9, col: C('#7a1c8c'), minV: 12,
      paint: (s, u, v, p) => { set(s, mix3(C('#8a34c8'), C('#2a1080'), smooth(0, .5, v))); s.amt = .30 * smooth(.12, .35, v); s.er = .045; s.eg = .01; s.eb = .11; const e = bump(v, .55, .05); glow(s, hot, 1.1 * e); if (v > .62) { s.rough = .06; s.metal = .25; } s.rough *= .8 + .4 * smooth(.2, 0, v); }
    });
    // inner dome gives the bell a lit volume
    M.surf(28, 8, (u, v, p) => { const a = u * TAU, b = v * Math.PI * .5, r = Math.sin(b) * .47; p.x = Math.cos(a) * r; p.z = Math.sin(a) * r; p.y = .17 + Math.cos(b) * .43; }, { rough: .14, metal: .45, irid: .3, col: C('#8a1fa0'), emi: C('#ff2fb8', .05) });
    // four horseshoe gonads + stomach
    for (let k = 0; k < 4; k++) {
      const a0 = k / 4 * TAU + TAU / 8, P = []; for (let i = 0; i <= 8; i++) { const t = lerp(.55, TAU - .55, i / 8) + Math.PI, r = .115; P.push([Math.cos(a0) * .215 + Math.cos(a0 + t) * r, .44 + .03 * Math.sin(t), Math.sin(a0) * .215 + Math.sin(a0 + t) * r]); }
      S.tube(P, u => .036 + .012 * Math.sin(u * 40), 12, 6, { ref: [0, 1, 0], minU: 9, pat: 6, col: C('#8a1f7a'), emi: C('#ff62c8', 1.7), rough: .2, irid: .3, cap0: .08 });
    }
    S.ell([0, .34, 0], [.17, .13, .17], 16, 10, { pat: 6, col: C('#7a1070'), emi: C('#ff3aa8', .9), irid: .5, rough: .15 });
    // frilled oral arms: broad ruffled ribbons
    for (let k = 0; k < 4; k++) {
      const a = k / 4 * TAU + .4, c = Math.cos(a), s1 = Math.sin(a);
      M.surf(26, 4, (u, v, p) => { const y = .26 - u * 1.08, w = (.03 + .115 * Math.sin(Math.PI * Math.pow(clamp(u), .6))) * (v * 2 - 1), rf = Math.sin(u * 30 + k) * .05 * Math.abs(v * 2 - 1), r = .09 + .10 * u; p.x = c * r - s1 * w + c * rf; p.z = s1 * r + c * w + s1 * rf; p.y = y - .05 * Math.abs(v * 2 - 1); }, {
        rough: .42, metal: .5, irid: .6, col: C('#b03aa8'), minU: 16, emi: C('#ff4fc8', .12), paint: (s, u, v) => { s.a0 = 1; s.a2 = k * .7; s.a3 = 1; const e = Math.pow(Math.abs(v * 2 - 1), 4); glow(s, hot, .7 * e); s.rough = .55 * (1 - .6 * u); }
      });
      S.tube([[c * .06, .3, s1 * .06], [c * .1, .0, s1 * .1], [c * .15, -.35, s1 * .15], [c * .2, -.72, s1 * .2]], [.05, .034, .022, .006], 12, 6, { col: mg, irid: .7, anim: [1, 0, k * .7, 1], ref: [1, 0, .01], paint: (s, u) => glow(s, pk, .4 + .5 * u) });
    }
    // marginal tentacles
    const nT = 12;
    for (let k = 0; k < nT; k++) {
      const a = (k + .5) / nT * TAU, c = Math.cos(a), s1 = Math.sin(a), L = .85 + .5 * R(), r = .605;
      S.tube([[c * r, 0, s1 * r], [c * r * 1.04, -L * .33, s1 * r * 1.04], [c * r * .92, -L * .66, s1 * r * .92], [c * r * .84, -L, s1 * r * .84]], [.024, .017, .013, .004], 12, 5, { ref: [1, 0, .01], minU: 7, cap0: .02, irid: .6, paint: (s, u) => { set(s, mix3(mg, hot, u)); s.a0 = 1; s.a1 = 1; s.a2 = a * 1.2; s.a3 = 1; glow(s, hot, .06 + 1.3 * Math.pow(.5 + .5 * Math.cos(u * 46), 9) + 1.6 * smooth(.9, 1, u)); } });
      S.ell([c * .635, .015, s1 * .635], [.036, .036, .036], 8, 5, { pat: 6, col: mg, emi: C('#ff9ae6', 2.4), rough: .1 });
    }
    M.halo([0, .4, .0], .85, C('#ff3fc0', .14));
  }
};

/* ---------------------------------------------------------------- kalamar: squid, mantle tip first */
const kalamar = {
  rim: C('#ff7d62', 1.3), fill: 1.1,
  mark: `if(pid==2){vec3 w=worley(abs(o.x)>.27&&o.y>.24?o.xy*13.:vec2(o.y*13.,atan(o.x,o.z)*3.4),.85);float r=.16+.30*w.z*(.75+.25*sin(uT*1.7+w.z*30.));float s=(1.-edge(r,w.x))*smoothstep(-.12,.08,o.z);
   alb=mix(alb,vec3(.16,.008,.03),s*.9);float rg1=(1.-edge(.06,abs(w.x-r)))*smoothstep(-.12,.08,o.z);alb=mix(alb,vec3(1.,.42,.22),rg1*.55);emi+=vec3(1.,.20,.05)*rg1*.35;}`,
  anim: `if(A.x<.5){float k=smoothstep(.95,.5,p.y)*smoothstep(-.3,.1,p.y);float b=sin(T*5.)*.05;p.xz*=1.+b*k;}
 else if(A.x<1.5){float k=A.y;p.z+=sin(T*6.+p.y*7.)*.13*k;p.y+=cos(T*6.+p.y*7.)*.02*k;}
 else{float k=max(0.,-.3-p.y);float w=T*4.6-k*4.4+A.z;p.x+=sin(w)*.12*k*A.w;p.z+=cos(w)*.10*k*A.w;p.x*=1.+.10*sin(T*5.)*min(k*2.,1.);}`,
  build(S, M) {
    const dk = C('#5a0c1e'), md = C('#c22a2e'), lt = C('#ffb08a'), gl = C('#ff6a3a'), pk = C('#ff4f6d');
    S.loft([[1.0, 0, 0, 0], [.97, .045, .045, .045], [.82, .13, .12, .10], [.55, .225, .21, .17], [.25, .285, .26, .21], [.0, .285, .26, .21], [-.12, .275, .25, .2], [-.165, .25, .22, .18], [-.15, .16, .14, .12]], 24, 26, {
      pat: 2, us: 26, vs: 15, amt: .9, rough: .2, irid: 1,
      paint: (s, u, v, p, n) => {
        const t = smooth(-.12, .2, p.z), sp = .5 + .5 * Math.sin(p.y * 26 + Math.sin(p.x * 14) * 1.6); set(s, mix3(lt, mix3(md, dk, .25 + .2 * sp), t));
        glow(s, gl, 2.0 * bump(p.y, -.135, .022) + .55 * bump(p.x, 0, .018) * t * smooth(-.1, .1, p.y) * smooth(.95, .8, p.y));
        s.ao = .55 + .45 * smooth(-.2, .05, p.z);
      }
    });
    // muscular arrow fins, thin closed wings
    S.surf(16, 14, (u, v, p) => {
      const s = u, a = v * TAU, c = (1 - Math.cos(a)) / 2, l = lerp(.985, .60, Math.pow(s, 1.15)), t = lerp(.26, .53, Math.pow(s, .75)), th = (.05 * (1 - s) + .008) * Math.sin(a);
      p.x = .03 + s * .56; p.y = lerp(l, Math.min(t, l - .01), c); p.z = .03 + th + .05 * s * s;
    }, {
      mirror: true, irid: 1, rough: .22, pat: 2, amt: .5,
      paint: (s, u, v, p) => { const c = (1 - Math.cos(v * TAU)) / 2; set(s, mix3(md, dk, smooth(.1, .8, c) * .7)); s.a0 = 1; s.a1 = u * u; s.pu = p.x * 20; s.pv = p.y * 20; glow(s, gl, 1.8 * Math.pow(c, 14) + 1.6 * smooth(.9, 1, u) + .3 * Math.pow(1 - c, 12)); }
    });
    // head, collar, big side eyes
    S.loft([[-.10, .0, .0, .0], [-.12, .16, .14, .12], [-.24, .2, .165, .14], [-.38, .19, .15, .13], [-.47, .13, .11, .1], [-.5, 0, 0, 0]], 10, 18, { col: md, rough: .2, irid: .9, paint: (s, u, v, p) => { set(s, mix3(lt, md, smooth(-.1, .1, p.z))); } });
    S.ell([.185, -.29, .045], [.10, .125, .105], 14, 8, { mirror: true, col: dk, irid: .9, rough: .2 });
    S.eye([.205, -.285, .07], [.72, .08, .68], .094, { mirror: true, emi: C('#ffd23a', 2.6), pupil: -.42 });
    // eight arms, two hunting tentacles
    for (let k = 0; k < 8; k++) {
      const h = (k - 3.5) / 3.5, sg = Math.sign(h), z = (k % 2 ? .05 : -.05), L = .62 + .12 * (1 - Math.abs(h)), spread = h * .40;
      S.tube([[h * .11, -.42, z], [h * .22, -.60, z * 1.3], [spread * .95, -.44 - L * .6, z], [spread * 1.12, -.44 - L * .95, z * .3], [spread * .86, -.50 - L * 1.05, 0]], [.055, .048, .034, .02, .005], 15, 7, {
        minU: 9, irid: .8, rough: .24, paint: (s, u, v) => { set(s, mix3(md, dk, u * .6)); if (v > .55 && v < .95) set(s, lt); s.a0 = 2; s.a2 = k * 1.1; s.a3 = 1; glow(s, pk, 1.5 * Math.pow(.5 + .5 * Math.cos(u * 60), 6) * smooth(.15, .4, u) * (1 - .3 * u) + 1.2 * smooth(.9, 1, u)); }
      });
    }
    for (let i = -1; i <= 1; i += 2) S.tube([[i * .09, -.42, 0], [i * .20, -.75, .05], [i * .15, -1.05, .05], [i * .24, -1.32, .03], [i * .26, -1.44, .02], [i * .22, -1.6, 0]], [.034, .024, .02, .024, .058, .006], 22, 7, { minU: 12, flat: .7, irid: .8, paint: (s, u) => { set(s, mix3(md, dk, u)); s.a0 = 2; s.a2 = i * 2; s.a3 = .8; glow(s, gl, 2.6 * smooth(.76, .84, u) * smooth(1, .9, u)); } });
    // skirt webbing between the arms
    M.surf(26, 6, (u, v, p) => { const a = u * TAU, r = lerp(.13, .30, v), y = -.40 - v * .36 * (1 - .28 * Math.abs(Math.cos(a * 4))); p.x = Math.cos(a) * r; p.z = Math.sin(a) * r * .6; p.y = y; }, { pat: 8, us: 8, rough: .32, metal: 1, irid: .8, col: C('#b01c3a'), emi: C('#ff4a3a', .22), anim: [2, 0, 0, .6] });
    M.halo([0, -.13, .2], .42, C('#ff5a30', .22)); M.halo([.26, -1.44, .02], .2, C('#ff6a3a', .4), [2, 0, 2, .8]); M.halo([-.26, -1.44, .02], .2, C('#ff6a3a', .4), [2, 0, -2, .8]);
  }
};

/* ---------------------------------------------------------------- nautilus: armoured spiral */
const nautilus = {
  rim: C('#8ff5e0', 1.15), fill: 1.1,
  mark: `if(pid==5){float th=puv.x/21.*6.2832,a=puv.y*6.2832,c=cos(a);float E=14.7655;float f=.5+.5*sin(th*7.+1.3*sin(a*2.)+c*1.9+1.6*vnoise(o*4.));
   float lim=smoothstep(-.80,.05,c)*smoothstep(E-.15,E-1.1,th);float th0=1.02-.62*lim;float s=edge(th0,f);
   alb=mix(alb,mix(vec3(.26,.025,.09),vec3(.045,.008,.05),smoothstep(-.1,.95,c)),s);rg=mix(rg,.22,s);ir=mix(ir*.75,1.,s);
   float l=(1.-edge(.05,abs(f-th0)))*lim*step(0.02,lim);emi+=vec3(.05,1.,.65)*l*.85;}`,
  anim: `if(A.x>.5&&A.x<1.5){float k=A.y;float w=T*3.6-k*3.+A.z;p.x+=sin(w)*.11*k;p.z+=cos(w*.8)*.09*k;p.y+=sin(T*2.+A.z)*.05*k;}
 else{float b=sin(T*1.8)*.03;p.xy=r2(b)*p.xy;}`,
  build(S, M) {
    const pearl = C('#c3a3a6'), li = C('#6f4a96'), au = C('#43123a'), rd = C('#8f2350'), tq = C('#36ffd0'), dk = C('#1c0a26');
    const turns = 2.35, g = Math.log(2.75) / TAU, end = turns * TAU, ox = -.075, oy = -.02, R0 = .86;
    const Ro = th => R0 * Math.exp(g * (th - end)), at = (th) => th - end + .04; // aperture at angle ~0 -> tube heads toward +Y
    const shell = (u, v, p) => {
      const th = u * end, o = Ro(th), i = th > TAU ? Ro(th - TAU) * .94 : o * .30, rc = (o + i) / 2, h = (o - i) / 2 * 1.03, a = v * TAU;
      const plate = 1 + .035 * Math.pow(.5 + .5 * Math.cos(th * 7), 3), c = Math.cos(a), s = Math.sin(a), rr = rc + h * c * (c > 0 ? plate : 1), an = at(th);
      p.x = ox + Math.cos(an) * rr; p.y = oy + Math.sin(an) * rr; p.z = s * o * .43 * plate;
    };
    S.surf(96, 16, shell, {
      pat: 5, us: turns * 21, vs: 1, amt: 1, irid: 1, rough: .15, wu: x => Math.pow(x, .72), minV: 11,
      paint: (s, u, v, p) => {
        const th = u * end, a = v * TAU, c = Math.cos(a), last = th - (end - TAU);
        set(s, mix3(li, pearl, smooth(-.6, .8, c)));
        glow(s, tq, 2.4 * smooth(.988, 1, u));
        s.ao = .35 + .65 * smooth(-1, -.4, c);
      }
    });
    // keel spines along the outer whorl
    for (let k = 0; k < 13; k++) { const th = end - .35 - k * TAU / 14, o = Ro(th), an = at(th), dx = Math.cos(an), dy = Math.sin(an), L = .20 * o / R0 + .03; S.spike([ox + dx * o * .985, oy + dy * o * .985, 0], [dx * .9 + dy * .42, dy * .9 - dx * .42, 0], L, .05 * o / R0 + .008, { col: au, rough: .2, irid: 1, rows: 4, bend: [dy * .03, -dx * .03, 0], paint: (s, u) => { set(s, mix3(rd, au, 1 - u)); glow(s, tq, 2.4 * smooth(.62, 1, u)); } }); }
    // umbilical jewel
    S.ell([ox, oy, .0], [.10, .10, .155], 14, 10, { pat: 6, col: C('#0b4a40'), emi: C('#30ffd0', 2.6), rough: .06 });
    // aperture lip, hood, eye, tentacles
    const rc = (Ro(end) + Ro(end - TAU) * .94) / 2, hh = (Ro(end) - Ro(end - TAU) * .94) / 2, ax = ox + rc, ay = oy + .03;
    S.surf(24, 8, (u, v, p) => { const a = u * TAU, b = v * TAU, r = 1 + .10 * Math.cos(b); p.x = ax + Math.cos(a) * hh * r; p.z = Math.sin(a) * R0 * .435 * r; p.y = ay + .045 * Math.sin(b) + .05 * Math.cos(a); }, { col: pearl, rough: .14, irid: 1, emi: C('#36ffd0', .35) });
    S.loft([[ay + .30, .0, .0, .0, .06, ax], [ay + .28, .10, .09, .1, .06, ax], [ay + .15, .20, .21, .2, .03, ax], [ay - .02, .245, .3, .28, 0, ax], [ay - .2, .2, .24, .2, 0, ax]], 9, 18, { pat: 2, us: 7, vs: 10, rough: .3, irid: .8, paint: (s, u, v, p) => { set(s, mix3(C('#d8567a'), C('#6b1c4c'), smooth(-.1, .28, p.z))); glow(s, tq, .3 * smooth(.6, 1, u)); } });
    S.ell([ax + .05, ay + .10, .22], [.105, .115, .08], 14, 8, { col: C('#6b1c4c'), irid: .9, rough: .2 });
    S.eye([ax + .05, ay + .115, .245], [.12, .25, .95], .088, { emi: C('#6dffe0', 2.6), pupil: -.3 });
    for (let k = 0; k < 11; k++) {
      const a = k / 11 * TAU, c = Math.cos(a), s1 = Math.sin(a), L = .42 + .16 * ((k * 5) % 3) / 2;
      S.tube([[ax + c * .10, ay + .17, s1 * .11], [ax + c * .19, ay + .17 + L * .45, s1 * .17], [ax + c * .25, ay + .17 + L * .85, s1 * .2], [ax + c * .16, ay + .17 + L * 1.08, s1 * .14]], [.036, .029, .02, .006], 9, 5, { minU: 6, rough: .24, irid: .8, paint: (s, u) => { set(s, mix3(C('#d8567a'), C('#ffc2a8'), u)); s.a0 = 1; s.a1 = u; s.a2 = k * 1.7; glow(s, tq, .16 + 1.7 * smooth(.7, 1, u)); } });
    }
    M.halo([ox, oy, .2], .34, C('#28ffcc', .35)); M.halo([ax, ay + .45, .1], .5, C('#28ffcc', .16));
    // translucent hood veil
    M.surf(20, 5, (u, v, p) => { const a = u * TAU, r = lerp(.2, .30, v); p.x = ax + Math.cos(a) * r; p.z = Math.sin(a) * r; p.y = ay + .1 + v * .24 * (1 - .25 * Math.abs(Math.cos(a * 4))); }, { pat: 8, us: 8, rough: .25, metal: 1, irid: 1, col: C('#c7488a'), emi: C('#38ffd8', .25), paint: (s, u, v) => { s.a0 = 1; s.a1 = v * .3; } });
  }
};

export const CREATURES = { zerre, vatoz, fener, medusa, kalamar, nautilus, ...CREATURES2, ...CREATURES3, ...CREATURES4, ...CREATURES5 };
