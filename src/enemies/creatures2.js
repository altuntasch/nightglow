import { C, clamp, lerp, smooth, bump, mix3, TAU, rng, cr } from './sculpt.js';

const set = (s, c) => { s.r = c[0]; s.g = c[1]; s.b = c[2]; };
const glow = (s, c, k) => { s.er += c[0] * k; s.eg += c[1] * k; s.eb += c[2] * k; };

/* ---------------------------------------------------------------- denizati: seahorse sniper.
   Sculpted upright in screen space and turned by 180 degrees, so it stands upright when it faces the player (rotZ = PI), snout aimed down at them. */
const F = P => P.map(q => [-q[0], -q[1], q[2]]), f1 = q => [-q[0], -q[1], q[2]];
const denizati = {
  rim: C('#7dffb0', 1.2), fill: 1.15,
  anim: `if(A.x>.5&&A.x<1.5){float k=A.y;p.z+=sin(T*19.-A.z*7.)*.075*k;p.x+=cos(T*19.-A.z*7.)*.03*k;}
 float k=max(0.,p.y-.25);p.x+=sin(T*2.2-k*2.6)*.16*k;p.z+=cos(T*1.7)*.07*k;float h=max(0.,-.2-p.y);p.xy=mix(p.xy,r2(sin(T*2.2)*.09-CH*.10)*(p.xy-vec2(0.,-.4))+vec2(0.,-.4),smoothstep(0.,.25,h));`,
  build(S, M) {
    const dk = C('#063b2f'), md = C('#0f8a5f'), lt = C('#d8ffb0'), mt = C('#52ffb0'), gd = C('#e8ff9a'), R = rng(5);
    const path = [[.03, .66, 0], [-.12, .60, 0], [-.21, .43, 0], [-.15, .20, 0], [-.06, -.04, 0], [-.08, -.30, 0], [-.10, -.54, 0], [-.02, -.77, 0], [.17, -.90, 0], [.37, -.82, 0], [.42, -.62, 0], [.29, -.51, 0], [.18, -.60, 0], [.24, -.70, 0]];
    const rad = [.12, .125, .135, .20, .245, .195, .125, .098, .078, .064, .052, .042, .032, .012];
    const rings = 27;
    S.tube(path, u => { const x = u * (rad.length - 1), i = Math.min(rad.length - 2, Math.floor(x)); return lerp(rad[i], rad[i + 1], smooth(0, 1, x - i) * .5 + (x - i) * .5); }, 108, 16, {
      flat: .82, irid: .9, rough: .24, minV: 10, minU: 60, cap: .015,
      def: (p, u, a) => {
        const r = Math.pow(.5 + .5 * Math.cos(u * rings * TAU), 2.2), oct = 1 + .035 * Math.cos(a * 7), k = (1 + .13 * r * smooth(.02, .1, u)) * oct;
        const cx = cr(path, u, 0), cy = cr(path, u, 1); p.x = -(cx + (p.x - cx) * k); p.y = -(cy + (p.y - cy) * k); p.z *= k;
      },
      paint: (s, u, v, p) => {
        const c = Math.cos(v * TAU), r = Math.pow(.5 + .5 * Math.cos(u * rings * TAU), 2.2), belly = smooth(.15, -.75, c);
        set(s, mix3(mix3(dk, md, .25 + .75 * r), lt, belly * (.25 + .6 * r))); s.ao = .5 + .5 * r;
        glow(s, mt, .55 * r * smooth(.45, .9, c) + 1.1 * bump(v, .25, .035) * Math.pow(r, 3) * smooth(.75, .4, u) + .9 * r * smooth(.72, 1, u));
      }
    });
    // back spines
    for (let k = 0; k < 14; k++) { const u = lerp(.10, .70, k / 13), h = .004, tx = cr(path, u + h, 0) - cr(path, u - h, 0), ty = cr(path, u + h, 1) - cr(path, u - h, 1), l = Math.hypot(tx, ty), nx = ty / l, ny = -tx / l, r = cr(rad.map(q => [q]), u, 0) * .98; S.spike(f1([cr(path, u, 0) + nx * r, cr(path, u, 1) + ny * r, 0]), f1([nx, ny + .35, 0]), .085 + .05 * Math.sin(k / 13 * Math.PI), .032, { col: md, irid: 1, paint: (s, q) => glow(s, mt, 1.8 * smooth(.5, 1, q)) }); }
    // head + long rifle snout
    const d = [.74, -.67], hc = [.05, .73], H = (a, b, z) => [hc[0] + d[0] * a - d[1] * b, hc[1] + d[1] * a + d[0] * b, z];
    const head = [H(-.20, .0, 0), H(-.17, .0, 0), H(-.06, .01, 0), H(.08, .005, 0), H(.20, -.015, 0), H(.32, -.02, 0), H(.48, -.02, 0), H(.60, -.02, 0), H(.66, -.02, 0), H(.655, -.02, 0)];
    S.tube(head, [0, .10, .165, .165, .10, .066, .055, .062, .088, .04], 30, 16, { cap: 0, flat: .86, irid: .9, rough: .2, minU: 20, minV: 10, def: p => { p.x = -p.x; p.y = -p.y; }, paint: (s, u, v) => { const c = Math.cos(v * TAU); set(s, mix3(mix3(dk, md, smooth(.0, .5, u)), lt, smooth(.2, -.9, c) * .7)); glow(s, mt, 1.6 * bump(u, .90, .03) + .8 * bump(u, .62, .012) + .8 * bump(u, .72, .012)); } });
    S.ell(f1(H(.655, -.02, 0)), [.05, .05, .05], 10, 6, { pat: 6, col: dk, emi: C('#c6ffd8', 3.4) });
    // coronet
    const co = [[-.16, .10, .30, 0], [-.10, .15, .32, .05], [-.03, .16, .27, .05], [.05, .15, .17, .04], [-.10, .13, .26, -.06]];
    for (const [a, b, L, z] of co) { const q = H(a, b, z), e = H(a - .08, b + 1, z * 3); const l = Math.hypot(e[0] - q[0], e[1] - q[1]); S.spike(f1(q), f1([(e[0] - q[0]) / l, (e[1] - q[1]) / l, z * 3]), L, .046, { col: md, irid: 1, rows: 4, bend: f1([-d[0] * .06, -d[1] * .06, 0]), paint: (s, u) => { set(s, mix3(dk, md, u)); glow(s, gd, 2.0 * smooth(.45, 1, u)); } }); }
    // eye, turret-like
    S.ell(f1(H(.05, .035, .105)), [.098, .098, .06], 14, 7, { col: dk, irid: 1, rough: .18 });
    S.eye(f1(H(.055, .035, .105)), [-.10, .12, 1], .082, { emi: C('#ffe95c', 3), pupil: .24 });
    // dorsal fan and cheek fin
    const DB = [], DT = []; for (let i = 0; i <= 6; i++) { const u = lerp(.24, .47, i / 6), h = .004, tx = cr(path, u + h, 0) - cr(path, u - h, 0), ty = cr(path, u + h, 1) - cr(path, u - h, 1), l = Math.hypot(tx, ty), nx = ty / l, ny = -tx / l, r = .19, L = .36 * Math.sin(lerp(.5, 2.5, i / 6)); DB.push(f1([cr(path, u, 0) + nx * r, cr(path, u, 1) + ny * r, 0])); DT.push(f1([cr(path, u, 0) + nx * (r + L) - tx / l * .10, cr(path, u, 1) + ny * (r + L) - ty / l * .10 + .05, .03])); }
    M.fin(DB, DT, 30, 5, { ribs: 9, scallop: .16, rough: .42, metal: 1.4, irid: 1, col: C('#15a06a'), emi: C('#4dffae', .45), paint: (s, u, v) => { s.a0 = 1; s.a1 = v; s.a2 = u; } });
    M.fin(F([[-.10, .60, .11], [-.13, .54, .12], [-.12, .47, .12]]), F([[-.30, .74, .16], [-.38, .54, .2], [-.27, .36, .16]]), 14, 4, { ribs: 5, scallop: .2, rough: .45, metal: 1.2, irid: 1, col: C('#15a06a'), emi: C('#4dffae', .45), paint: (s, u, v) => { s.a0 = 1; s.a1 = v * .6; s.a2 = u; } });
    M.halo(f1(H(.67, -.02, .05)), .26, C('#7dffc0', .45)); M.halo(f1(H(.055, .035, .16)), .2, C('#ffe95c', .22));
  }
};

/* ---------------------------------------------------------------- balon: pufferfish */
const balon = {
  rim: C('#ffb27a', 1.15), fill: 1.15,
  mark: `if(pid==2&&o.z>.0){vec3 w=worley(o.xy*4.6+vec2(.3,.1),.75);float r=.24+.12*w.z,t=smoothstep(.02,.16,o.z);float wb=w.x+.10*(vnoise(o*16.)-.5);
   float inn=(1.-edge(r*.62,wb))*t,ring=(1.-edge(r,wb))*t;alb=mix(alb,vec3(.012,.004,.04),ring*.92);alb=mix(alb,vec3(1.,.30,.04),inn);emi+=vec3(1.,.28,.03)*inn*.85;
   float net=(1.-edge(.05,w.y-w.x))*t;alb=mix(alb,vec3(.55,.25,.85),net*.4*(1.-ring));}`,
  anim: `float br=sin(T*2.2)*.022+CH*.17;
 if(A.x>.5&&A.x<1.5){p+=normalize(p)*(A.y*(.10*sin(T*2.2)*.3+CH*.20));p*=1.+br;}
 else if(A.x>1.5&&A.x<2.5){float k=A.y;p.y+=sin(T*13.+A.z*3.)*.10*k;p.z+=cos(T*13.+A.z*3.)*.10*k;p.x*=1.+br;}
 else if(A.x>2.5){float k=max(0.,-.5-p.y);p.x+=sin(T*7.-k*3.)*.26*k;p.y-=br*.5;}
 else p*=1.+br;`,
  build(S, M) {
    const dk = C('#241248'), md = C('#5a2f9c'), be = C('#ffe3b8'), or = C('#ff8a2a'), hot = C('#ffb040'), R = rng(11);
    const rx = .60, ry = .60, rz = .50;
    S.ell([0, 0, 0], [rx, ry, rz], 34, 24, {
      pat: 2, us: 22, vs: 26, amt: .7, rough: .24, irid: .8, minU: 18, minV: 14,
      def: (p) => { const k = 1 + .05 * bump(p.y, .85, .25); p.x *= k * (1 - .10 * smooth(.2, 1, -p.y)); },
      paint: (s, v, u, p) => {
        const t = smooth(-.10, .20, p.z + .10 * Math.sin(p.x * 9) * Math.cos(p.y * 9) * .5); set(s, mix3(be, mix3(md, dk, smooth(.2, .48, p.z)), t));
        const m = smooth(.0, .22, p.z) * smooth(.24, .02, p.z); glow(s, or, .10 * m); s.ao = .5 + .5 * smooth(-.4, .05, p.z);
      }
    });
    const N = 62; let c = 0;
    for (let i = 0; i < N; i++) {
      const y = 1 - (i + .5) / N * 2, a = i * 2.39996, r = Math.sqrt(1 - y * y), x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (y > .80 || y < -.90 || z < -.55 || (z > .15 && y > .3 && Math.abs(Math.abs(x) - .5) < .26)) continue;
      let nx = x / rx, ny = y / ry, nz = z / rz; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
      const L = .20 + .10 * (1 - Math.abs(z)) + .04 * R();
      S.spike([x * rx * .97, y * ry * .97, z * rz * .97], [nx, ny - .18, nz], L, .042, { sides: 6, rows: 3, col: md, irid: .6, rough: .2, paint: (s, u) => { set(s, mix3(mix3(md, be, .2), hot, smooth(.1, .8, u))); s.a0 = 1; s.a1 = u; glow(s, or, .15 + 2.3 * smooth(.35, 1, u)); } });
    }
    // eyes, big and offended
    S.ell([.33, .36, .28], [.165, .16, .13], 16, 9, { mirror: true, col: md, irid: .9, rough: .2, paint: (s, v, u, p) => set(s, mix3(md, dk, smooth(.3, .4, p.z))) });
    S.eye([.345, .385, .305], [.36, .42, .83], .135, { mirror: true, emi: C('#ffb52e', 2.6), pupil: .3, col: C('#ffe9c8'), ext: .6 });
    // beak lips
    S.surf(20, 8, (u, v, p) => { const a = u * TAU, b = v * TAU, r = 1 + .42 * Math.cos(b); p.x = Math.cos(a) * .135 * r; p.z = .03 + Math.sin(a) * .085 * r; p.y = .60 + .05 * Math.sin(b) - .06 * Math.abs(Math.cos(a)); }, { col: C('#ff9c78'), rough: .2, irid: .4, emi: C('#ff6a3a', .12) });
    S.ell([0, .60, .03], [.10, .03, .06], 10, 6, { col: C('#fff0d8'), rough: .15, irid: .2, emi: C('#ff8040', .25) });
    // fins
    const fb = [[.56, .08, .06], [.60, .0, .05], [.57, -.12, .04]];
    M.fin(fb, [[.90, .22, .10], [1.0, -.05, .12], [.84, -.32, .06]], 18, 4, { mirror: true, ribs: 6, scallop: .18, rough: .55, metal: 1.2, irid: .8, col: C('#ff8a3c'), emi: C('#ff7a26', .35), paint: (s, u, v) => { s.a0 = 2; s.a1 = v; s.a2 = u; } });
    S.tube([[0, -.5, .04], [0, -.64, .03], [0, -.76, .02]], [.18, .10, .07], 6, 12, { col: md, irid: .8, anim: [3, 0, 0, 0] });
    M.fin([[-.06, -.72, .02], [0, -.75, .04], [.06, -.72, .02]], [[-.30, -1.02, 0], [0, -1.12, .04], [.30, -1.02, 0]], 18, 4, { ribs: 6, scallop: .16, rough: .55, metal: 1.2, irid: .8, col: C('#ff8a3c'), emi: C('#ff7a26', .35), anim: [3, 0, 0, 0] });
    M.halo([0, 0, .1], 1.05, C('#ff7a26', .12));
  }
};
/* ---------------------------------------------------------------- muren: eel in parts */
const eelRim = C('#5affea', 1.25);
const eelPaint = (s, y, x, z, t) => {
  const dk = C('#04222c'), md = C('#0c5a6b'), be = C('#e8d9a0'), li = C('#d6ff3e');
  const m = Math.sin(x * 15 + Math.sin(y * 13) * 1.5) * Math.sin(y * 15 + Math.cos(x * 11)), sp = smooth(.1, .5, m);
  set(s, mix3(be, mix3(dk, mix3(md, C('#e0c04a'), .25), sp * .85), smooth(-.16, .06, z))); return li;
};
const murenHead = {
  rim: eelRim, rimK: 1.0, fill: 1.05,
  mark: `if(pid==1){vec3 w=worley(vec2(o.x*7.5,o.y*6.)+o.z*2.,.9);float t=smoothstep(-.12,.02,o.z);float rr=.10+.26*w.z*w.z;float s=edge(rr,w.x);vec3 y=mix(vec3(.85,.66,.12),vec3(.25,.75,.45),smoothstep(-.4,.4,sin(o.y*3.)));
   alb=mix(alb,mix(y*.7,vec3(.003,.035,.055),s),t*.92);float l=(1.-edge(.045,abs(w.x-rr)))*t;emi+=vec3(.55,.9,.10)*l*.22;}`, cap: 80,
  anim: `if(A.x>.5&&A.x<1.5){float a=(-.10-.07*sin(T*2.4)-.42*CH)*A.y;vec2 q=p.yz-vec2(.02,-.04);p.yz=r2(a)*q+vec2(.02,-.04);}
 else if(A.x>1.5){p.x+=sin(T*8.+p.y*9.)*.05*A.y;}`,
  build(S, M) {
    const li = C('#d6ff3e'), cy = C('#3affea'), dk = C('#04222c'), md = C('#0c5a6b'), tooth = C('#f4fff0');
    S.loft([[.98, 0, 0, 0, .06], [.97, .06, .05, .03, .06], [.88, .125, .10, .06, .05], [.66, .18, .15, .09, .05], [.42, .26, .225, .10, .05], [.18, .325, .29, .16, .02], [-.06, .335, .315, .26], [-.30, .315, .30, .27], [-.42, .29, .27, .25], [-.44, .15, .14, .12], [-.44, 0, 0, 0]], 28, 26, {
      pat: 1, us: 22, vs: 20, amt: .8, rough: .2, irid: 1,
      def: (p, u, a) => { const t = Math.max(0, Math.sin(a)); p.z += .05 * bump(Math.abs(p.x), .16, .07) * bump(p.y, .44, .2) * t - .03 * bump(p.x, 0, .05) * t * bump(p.y, .5, .25); },
      paint: (s, u, v, p) => { eelPaint(s, p.y, p.x, p.z); glow(s, cy, 1.0 * bump(Math.abs(p.x), .265 - .30 * smooth(.2, .95, p.y), .022) * (p.z > .05 ? 1 : 0) * smooth(-.4, -.2, p.y) + 1.3 * bump(p.y, -.38, .025)); s.ao = .5 + .5 * smooth(-.2, .05, p.z); }
    });
    // lower jaw, longer than the snout so it shows from above
    S.loft([[1.06, 0, 0, 0, -.06], [1.05, .06, .03, .05, -.06], [.94, .125, .03, .07, -.07], [.66, .185, .03, .09, -.09], [.36, .25, .04, .11, -.10], [.08, .28, .05, .12, -.10], [-.1, .2, .04, .1, -.08], [-.15, 0, 0, 0, -.06]], 18, 16, { pat: 1, us: 18, vs: 14, rough: .22, irid: .9, anim: [1, 1, 0, 0], paint: (s, u, v, p) => { eelPaint(s, p.y, p.x, p.z + .13); const top = Math.sin(v * TAU); if (top > .2) { set(s, C('#3a0a24')); s.er = .75; s.eg = .06; s.eb = .22; s.irid = 0; } } });
    for (let i = 0; i < 7; i++) { const y = 1.0 - i * .115, x = lerp(.05, .235, Math.pow(i / 6, .8)), L = (i % 2 ? .10 : .165) * (1 - i * .06); S.spike([x, y, -.05], [.30, .12, .92], L, .022, { mirror: true, sides: 5, col: tooth, rough: .12, bend: [-.03, -.03, 0], paint: (s, u) => { s.er = .3 + .4 * u; s.eg = .4 + .5 * u; s.eb = .3 + .4 * u; s.a0 = 1; s.a1 = 1; } }); }
    for (let i = 0; i < 6; i++) { const y = .93 - i * .12, x = lerp(.06, .22, Math.pow(i / 5, .8)); S.spike([x, y, .03], [.45, .25, -.8], .12 - i * .008, .02, { mirror: true, sides: 5, col: tooth, rough: .12, paint: (s, u) => { s.er = .3 + .4 * u; s.eg = .4 + .5 * u; s.eb = .3 + .4 * u; } }); }
    S.ell([.185, .42, .185], [.085, .115, .07], 12, 7, { mirror: true, col: md, irid: 1, rough: .18 });
    S.eye([.195, .435, .205], [.42, .32, .85], .076, { mirror: true, emi: C('#eaff4a', 3.4), pupil: -.30 });
    S.tube([[.055, .90, .10], [.075, .99, .15], [.10, 1.06, .16]], [.022, .018, .024], 5, 7, { mirror: true, col: md, paint: (s, u) => glow(s, li, 2 * smooth(.6, 1, u)) });
    M.fin([[0, .20, .28], [0, -.10, .30], [0, -.44, .25]], [[0, .04, .42], [0, -.24, .56], [0, -.60, .50]], 20, 4, { ribs: 6, scallop: .2, rough: .5, metal: 1.2, irid: 1, col: C('#0f8a94'), emi: C('#38ffe6', .4), paint: (s, u, v) => { s.a0 = 2; s.a1 = v; } });
    M.fin([[.31, .06, .02], [.33, -.06, .02], [.31, -.18, .02]], [[.52, .02, .06], [.62, -.24, .08], [.42, -.42, .04]], 14, 4, { mirror: true, ribs: 5, scallop: .2, rough: .5, metal: 1.2, irid: 1, col: C('#0f8a94'), emi: C('#38ffe6', .4), paint: (s, u, v) => { s.a0 = 2; s.a1 = v; } });
    M.halo([.195, .45, .26], .2, C('#e2ff4a', .35)); M.halo([-.195, .45, .26], .2, C('#e2ff4a', .35));
  }
};
const murenBody = {
  rim: eelRim, rimK: 1.0, fill: 1.05,
  mark: `if(pid==1){vec3 w=worley(vec2(o.x*7.5,o.y*6.)+o.z*2.,.9);float t=smoothstep(-.12,.02,o.z);float rr=.10+.26*w.z*w.z;float s=edge(rr,w.x);vec3 y=mix(vec3(.85,.66,.12),vec3(.25,.75,.45),smoothstep(-.4,.4,sin(o.y*3.)));
   alb=mix(alb,mix(y*.7,vec3(.003,.035,.055),s),t*.92);float l=(1.-edge(.045,abs(w.x-rr)))*t;emi+=vec3(.55,.9,.10)*l*.22;}`, cap: 420,
  anim: `if(A.x>1.5){p.x+=sin(T*6.+p.y*7.)*.07*A.y;}else{float b=1.+sin(T*4.)*.02;p.xz*=b;}`,
  build(S, M) {
    const cy = C('#3affea'), li = C('#d6ff3e');
    // overlapping armoured collar: narrow front slides beneath the previous segment
    S.loft([[.36, 0, 0, 0], [.35, .20, .19, .18], [.24, .27, .26, .235], [.05, .30, .29, .255], [-.14, .315, .305, .26], [-.27, .325, .315, .265], [-.305, .31, .30, .25], [-.29, .22, .2, .18]], 11, 20, {
      pat: 1, us: 9, vs: 20, amt: .8, rough: .2, irid: 1,
      def: (p, u, a) => { const t = Math.max(0, Math.sin(a)); p.z += .035 * bump(p.x, 0, .06) * t * smooth(.2, .6, u); p.y -= .05 * Math.abs(Math.sin(a)) * smooth(.4, .9, u) * (Math.sin(a) > 0 ? 1 : 0); },
      paint: (s, u, v, p) => { eelPaint(s, p.y, p.x, p.z); const lat = bump(Math.abs(p.x), .235, .024) * (p.z > 0 ? 1 : 0); glow(s, cy, 1.0 * lat * smooth(.2, .35, u) + 1.4 * bump(u, .80, .05)); glow(s, li, 1.4 * bump(p.y, -.02, .05) * bump(p.x, 0, .05) * (p.z > 0 ? 1 : 0)); s.ao = .5 + .5 * smooth(-.2, .05, p.z); }
    });
    M.fin([[0, .26, .25], [0, 0, .28], [0, -.28, .27]], [[0, .16, .42], [0, -.14, .47], [0, -.42, .42]], 10, 3, { ribs: 4, scallop: .22, rough: .5, metal: 1.2, irid: 1, col: C('#0f8a94'), emi: C('#38ffe6', .45), paint: (s, u, v) => { s.a0 = 2; s.a1 = v; } });
    M.fin([[.29, .16, 0], [.31, 0, 0], [.31, -.2, 0]], [[.37, .06, .02], [.46, -.14, .03], [.40, -.36, .02]], 8, 3, { mirror: true, ribs: 3, scallop: .25, rough: .45, metal: 1.2, irid: 1, col: C('#0f8a94'), emi: C('#38ffe6', .4), paint: (s, u, v) => { s.a0 = 2; s.a1 = v; } });
  }
};
const murenTail = {
  rim: eelRim, rimK: 1.0, fill: 1.05,
  mark: `if(pid==1){vec3 w=worley(vec2(o.x*7.5,o.y*6.)+o.z*2.,.9);float t=smoothstep(-.12,.02,o.z);float rr=.10+.26*w.z*w.z;float s=edge(rr,w.x);vec3 y=mix(vec3(.85,.66,.12),vec3(.25,.75,.45),smoothstep(-.4,.4,sin(o.y*3.)));
   alb=mix(alb,mix(y*.7,vec3(.003,.035,.055),s),t*.92);float l=(1.-edge(.045,abs(w.x-rr)))*t;emi+=vec3(.55,.9,.10)*l*.22;}`, cap: 80,
  anim: `float k=max(0.,.1-p.y);p.x+=sin(T*4.2-k*2.4)*.16*k;if(A.x>1.5)p.x+=sin(T*6.+p.y*7.)*.05*A.y;`,
  build(S, M) {
    const cy = C('#3affea');
    S.loft([[.36, 0, 0, 0], [.35, .20, .19, .18], [.22, .28, .27, .24], [-.05, .27, .26, .22], [-.4, .19, .18, .15], [-.8, .10, .095, .08], [-1.15, .035, .035, .03], [-1.3, 0, 0, 0]], 22, 18, { pat: 1, us: 26, vs: 18, amt: .8, rough: .2, irid: 1, paint: (s, u, v, p) => { eelPaint(s, p.y, p.x, p.z); glow(s, cy, 1.0 * bump(Math.abs(p.x), .235 * smooth(-1.25, .1, p.y), .02) * (p.z > 0 ? 1 : 0) + 1.8 * smooth(.88, 1, u)); s.ao = .5 + .5 * smooth(-.2, .05, p.z); } });
    M.fin([[.24, -.1, 0], [.17, -.45, 0], [.08, -.85, 0], [0, -1.26, 0]], [[.36, -.3, .02], [.36, -.75, .03], [.27, -1.2, .02], [.03, -1.68, 0]], 22, 4, { mirror: true, ribs: 9, scallop: .2, rough: .5, metal: 1.2, irid: 1, col: C('#0f8a94'), emi: C('#38ffe6', .45), paint: (s, u, v) => { s.a0 = 2; s.a1 = v; } });
    M.fin([[0, .25, .25], [0, -.3, .2], [0, -.8, .1]], [[0, .1, .42], [0, -.5, .38], [0, -1.05, .2]], 14, 3, { ribs: 6, scallop: .2, rough: .5, metal: 1.2, irid: 1, col: C('#0f8a94'), emi: C('#38ffe6', .45), paint: (s, u, v) => { s.a0 = 2; s.a1 = v; } });
  }
};

/* ---------------------------------------------------------------- yengec: guardian crab */
const yengec = {
  rim: C('#ff6f8f', 1.25), fill: 1.15,
  mark: `if(pid==2&&o.z>.0){bool body=o.y<.47&&abs(o.x)<.72&&o.z>.02;if(body){float x=abs(o.x),t=smoothstep(.02,.12,o.z);
   float a=abs(x-(.17+.45*(o.y-.02)*(o.y-.02)))+max(0.,max(-.28-o.y,o.y-.31));float b=abs(o.y-.05-x*x*.35)+max(0.,max(.18-x,x-.50));float c=abs(o.y+.02+x*x*1.4)+max(0.,x-.165);
   float g=(1.-edge(.013,min(a,min(b,c))))*t;float n=vnoise(vec3(x,o.yz)*vec3(9.,9.,5.));float m=edge(.52,n)*t;
   alb=mix(alb,vec3(.045,.008,.05),t*.80*smoothstep(.62,.42,x));alb=mix(alb,vec3(.55,.03,.10),m*.55);float ml=(1.-edge(.03,abs(n-.52)))*t;alb=mix(alb,vec3(1.,.30,.25),ml*.5);
   alb*=1.-.9*g;emi+=vec3(1.,.10,.22)*g*1.5;}
   else{vec3 w=worley(o.xy*9.,.9);float s=(1.-edge(.12+.2*w.z,w.x));alb=mix(alb,vec3(1.,.55,.38),s*.7);}}`,
  anim: `if(A.x>.5&&A.x<1.5){float k=A.y,w=T*7.+A.z;p.y+=sin(w)*.10*k;p.z+=max(0.,cos(w))*.12*k;}
 else if(A.x>1.5){float s=sign(p.x);p.xy=r2(s*(sin(T*2.1)*.07+CH*.16))*(p.xy-vec2(s*.5,.2))+vec2(s*.5,.2);
  if(A.x>2.5){float o=.5+.5*sin(T*3.3+s);o=o*o*.45+CH*.35*(.6+.4*sin(T*22.));vec2 pv=vec2(s*.655,.80);p.xy=r2(s*o)*(p.xy-pv)+pv;}}
 else p.z+=sin(T*3.5)*.015;`,
  build(S, M) {
    const dk = C('#2b0a26'), md = C('#8a1538'), hi = C('#e8365a'), be = C('#ffc9a8'), gl = C('#ff4d6e'), bl = C('#58e6ff'), R = rng(9);
    // carapace, broad shield with toothed front edge
    const cw = y => cr([[.0], [.30], [.50], [.62], [.66], [.60], [.48], [.33], [.0]], clamp((.46 - y) / .90), 0);
    S.loft([[.46, .0, .0, .0], [.45, .24, .07, .06], [.36, .46, .19, .13], [.20, .64, .285, .18], [.02, .665, .33, .2], [-.16, .57, .31, .19], [-.30, .43, .23, .16], [-.41, .30, .12, .1], [-.43, 0, 0, 0]], 24, 30, {
      pat: 2, us: 26, vs: 34, amt: .8, rough: .2, irid: 1, minU: 16, minV: 18,
      def: (p, u, a) => {
        const s = Math.max(0, Math.sin(a)), e = Math.pow(Math.abs(Math.cos(a)), 14), t = Math.pow(.5 + .5 * Math.cos(p.y * 52), 1.5); p.x *= 1 + .085 * e * t * smooth(-.12, .05, p.y) * smooth(.45, .3, p.y);
        const g = bump(Math.abs(p.x), .17 + .10 * Math.pow((p.y - .02) * 3, 2) * .5, .028) * smooth(-.32, -.1, p.y) * smooth(.36, .2, p.y) + bump(p.y, .03 + p.x * p.x * .4, .022) * smooth(.52, .3, Math.abs(p.x)) * .9; p.z -= .035 * g * s;
        p.z += .04 * (bump(Math.abs(p.x), .36, .13) * bump(p.y, .14, .12) + bump(p.x, 0, .11) * bump(p.y, .22, .09) + bump(p.x, 0, .12) * bump(p.y, -.15, .11)) * s;
      },
      paint: (s, u, v, p) => {
        const a = v * TAU, top = Math.sin(a); if (top < -.1) { set(s, mix3(be, md, .35)); s.ao = .5; return; }
        const r = Math.hypot(p.x / .66, (p.y - .02) / .45); set(s, mix3(mix3(dk, md, .35 + .3 * Math.sin(p.x * 13) * Math.sin(p.y * 15)), hi, smooth(.72, 1.0, r) * .8));
        const g = bump(Math.abs(p.x), .17 + .10 * Math.pow((p.y - .02) * 3, 2) * .5, .026) * smooth(-.32, -.1, p.y) * smooth(.36, .2, p.y) + bump(p.y, .03 + p.x * p.x * .4, .022) * smooth(.52, .3, Math.abs(p.x)); 
        glow(s, gl, .8 * bump(top, 0, .10) * smooth(-.3, .1, p.y));
      }
    });
    // shield emitters: two cool lamps, hint at its protective aura
    S.ell([.36, .13, .27], [.075, .085, .05], 12, 7, { mirror: true, pat: 6, col: dk, emi: C('#48dcff', 1.7), rough: .06 });
    S.ell([0, -.16, .325], [.10, .085, .05], 14, 7, { pat: 6, col: dk, emi: C('#48dcff', 1.8), rough: .06 });
    // stalk eyes
    S.tube([[.14, .38, .08], [.17, .48, .16], [.185, .56, .24]], [.05, .038, .045], 6, 9, { mirror: true, col: md, irid: .9 });
    S.eye([.19, .60, .285], [.18, .55, .8], .082, { mirror: true, emi: C('#ffe14a', 3), pupil: -.28, ext: .8 });
    // walking legs
    for (let k = 0; k < 4; k++) {
      const y0 = .10 - k * .135, y1 = lerp(.26, -.62, k / 3), L = [.98, 1.08, 1.02, .84][k], ph = k * 1.6;
      S.tube([[.50 - k * .05, y0, -.02], [.74 - k * .06, y0 + (y1 - y0) * .25 + .05, .16], [.84 - k * .06, y0 + (y1 - y0) * .42 + .05, .15], [L - .04, lerp(y0, y1, .75), -.02], [L, y1 - .02, -.16], [L - .04, y1 - .10, -.24]], [.075, .072, .05, .052, .03, .006], 14, 7, { mirror: true, minU: 11, irid: .9, rough: .2, flat: 1.15, paint: (s, u, v) => { const j = bump(u, .37, .04) + bump(u, .66, .035); set(s, mix3(mix3(md, dk, smooth(.1, .5, u)), hi, smooth(.7, .95, u))); set(s, mix3([s.r, s.g, s.b], be, j * .5)); s.a0 = 1; s.a1 = u; s.a2 = ph; glow(s, gl, .9 * j + 1.6 * smooth(.88, 1, u)); } });
    }
    // claw arms
    S.tube([[.46, .22, 0], [.70, .26, .06], [.86, .40, .08], [.84, .56, .06]], [.09, .095, .10, .09], 12, 10, { mirror: true, irid: 1, rough: .2, anim: [2, 0, 0, 0], paint: (s, u) => { set(s, mix3(md, dk, u)); glow(s, gl, 1.1 * bump(u, .62, .04)); } });
    S.ell([.755, .72, .06], [.185, .27, .15], 16, 11, { mirror: true, rot: [0, 0, .22], pat: 2, us: 12, vs: 14, irid: 1, rough: .18, anim: [2, 0, 0, 0], def: p => { p.x *= 1 + .12 * p.y; }, paint: (s, v, u, p) => { set(s, mix3(mix3(dk, md, .5), hi, smooth(.55, .95, v < .5 ? 1 - v : v * .8))); set(s, mix3([s.r, s.g, s.b], hi, bump(p.x, .90, .06) * .9)); glow(s, gl, .9 * bump(v, .30, .03)); } });
    S.tube([[.80, .86, .05], [.86, 1.04, .05], [.80, 1.22, .04], [.62, 1.33, .03], [.56, 1.34, .03]], [.115, .10, .075, .035, .006], 13, 8, { mirror: true, flat: .85, irid: 1, rough: .16, anim: [2, 0, 0, 0], def: (p, u, a) => { const t = Math.pow(.5 + .5 * Math.cos(u * TAU * 7), 2) * smooth(.4, .9, Math.cos(a) * -1) * .018; p.x -= t; }, paint: (s, u, v) => { set(s, mix3(md, hi, u)); const inn = smooth(.5, .95, -Math.cos(v * TAU)); set(s, mix3([s.r, s.g, s.b], be, inn * .6)); glow(s, gl, 1.7 * inn * smooth(.05, .3, u) + 1.3 * smooth(.85, 1, u)); } });
    S.tube([[.655, .80, .06], [.60, .95, .06], [.565, 1.08, .05], [.575, 1.20, .04], [.60, 1.25, .04]], [.09, .078, .055, .028, .006], 11, 7, { mirror: true, flat: .85, irid: 1, rough: .16, anim: [3, 0, 0, 0], paint: (s, u, v) => { set(s, mix3(md, hi, u)); const inn = smooth(.5, .95, Math.cos(v * TAU)); set(s, mix3([s.r, s.g, s.b], be, inn * .6)); glow(s, gl, 1.7 * inn * smooth(.05, .3, u) + 1.3 * smooth(.85, 1, u)); } });
    M.halo([0, -.16, .4], .30, C('#4fe0ff', .2)); M.halo([.36, .13, .33], .24, C('#4fe0ff', .16)); M.halo([-.36, .13, .33], .24, C('#4fe0ff', .16));
  }
};

/* ---------------------------------------------------------------- yildiz: starfish */
const starR = th => { const k = Math.cos(5 * (th - Math.PI / 2)); const s = .5 + .5 * k; return .36 + .60 * Math.pow(s, 2.1) + .02 * s; };
const yildiz = {
  rim: C('#b79bff', 1.35), fill: 1.15,
  anim: `float r=length(p.xy);p.z+=sin(T*3.-r*3.)*.10*r*r;p.xy=r2(uT*2.1+PH-r*(.42+.12*sin(T*2.2)+CH*.5))*p.xy;p.xy*=1.+.03*sin(T*3.);`,
  build(S, M) {
    const dk = C('#20105e'), md = C('#5b34d6'), lt = C('#e9d6ff'), ic = C('#a9c4ff'), pk = C('#ff6fd8');
    const Z = (rho, th) => { const v = rho / starR(th); const d = Math.abs(Math.sin((th - Math.PI / 2) * 2.5)); return .285 * Math.pow(clamp(1 - Math.pow(clamp(v), 2.1)), .55) * (1 - .30 * smooth(0, 1, rho)) * (1 - .10 * d * smooth(.1, .5, rho)); };
    S.surf(16, 80, (v, u, p) => {
      const th = u * TAU, R = starR(th), up = v < .62, q = up ? v / .62 : (1 - v) / .38, rho = R * clamp(Math.sin(q * Math.PI / 2)); p.x = Math.cos(th) * rho; p.y = Math.sin(th) * rho;
      p.z = up ? Z(rho, th) : -.45 * Z(rho, th); if (up) p.z += .022 * bump(Math.sin((th - Math.PI / 2) * 2.5) * rho, 0, .035) * smooth(.12, .3, rho);
    }, {
      pat: 2, us: 16, vs: 60, rough: .24, irid: 1, minU: 13, minV: 50,
      paint: (s, v, u, p) => {
        const r = Math.hypot(p.x, p.y), th = u * TAU, d = Math.abs(Math.sin((th - Math.PI / 2) * 2.5)) * r; s.pu = p.x * 17; s.pv = p.y * 17;
        if (v > .66) { set(s, mix3(lt, pk, .4)); s.ao = .55; return; }
        const e = r / starR(th); set(s, mix3(mix3(md, dk, smooth(.0, .16, d) * .85), ic, smooth(.62, 1, r) * .55)); set(s, mix3([s.r, s.g, s.b], ic, .75 * smooth(.90, .99, e)));
        glow(s, ic, .55 * smooth(.93, 1, e) + 1.2 * smooth(.88, .96, r)); glow(s, pk, .5 * bump(d, 0, .02) * smooth(.15, .3, r) * smooth(.9, .7, r));
      }
    });
    // pearl tubercles
    for (let a = 0; a < 5; a++) {
      const th = Math.PI / 2 + a / 5 * TAU;
      for (let i = 0; i < 6; i++) { const r = .24 + i * .12, sz = .052 - i * .0055; S.ell([Math.cos(th) * r, Math.sin(th) * r, Z(r, th) + .022], [sz, sz, sz * .8], 7, 4, { pat: 6, col: md, emi: C('#b9a8ff', 1.7 - i * .1), rough: .08, minU: 6, minV: 4 }); }
      for (let sd = -1; sd <= 1; sd += 2) for (let i = 0; i < 4; i++) { const r = .27 + i * .12, t2 = th + sd * (.115 - i * .008) / r; const sz = .030 - i * .003; S.ell([Math.cos(t2) * r, Math.sin(t2) * r, Z(r, t2) + .008], [sz, sz, sz], 5, 3, { col: lt, rough: .12, irid: 1, minU: 5, minV: 3, emi: C('#b79bff', .5) }); }
    }
    // central eye
    S.surf(24, 8, (u, v, p) => { const a = u * TAU, b = v * TAU, r = .155 + .038 * Math.cos(b); p.x = Math.cos(a) * r; p.y = Math.sin(a) * r; p.z = .285 + .045 * Math.sin(b); }, { col: lt, irid: 1, rough: .14, emi: C('#8f7bff', .3) });
    S.eye([0, 0, .22], [0, 0, 1], .145, { emi: C('#ff6fe0', 2.8), pupil: .34 });
    M.halo([0, 0, .36], .42, C('#ff5fd8', .28));
    // webbing between the arms
    M.surf(70, 2, (u, v, p) => { const th = u * TAU, r0 = starR(th) * .96, k = Math.cos(5 * (th - Math.PI / 2)), r1 = r0 + .20 * Math.pow(.5 - .5 * k, .8) + .03, r = lerp(r0, r1, v); p.x = Math.cos(th) * r; p.y = Math.sin(th) * r; p.z = -.01; }, { pat: 8, us: 40, rough: .34, metal: 1.3, irid: 1, col: C('#4a35d0'), emi: C('#8f8bff', .5), minU: 60 });
  }
};

/* ---------------------------------------------------------------- sandik: treasure boxfish */
const sandik = {
  rim: C('#ffd889', 1.2), fill: 1.15,
  mark: `if(pid==10){vec2 p=abs(o.x)<.40*(1.-.35*smoothstep(.2,.7,abs(o.y)))?o.xy:vec2(o.x+sign(o.x)*(.40-o.z),o.y);p*=6.6;const vec2 s=vec2(1.,1.7320508);vec4 hc=floor(vec4(p,p-vec2(.5,1.))/s.xyxy)+.5;vec4 h=vec4(p-hc.xy*s,p-(hc.zw+.5)*s);
   vec2 g=dot(h.xy,h.xy)<dot(h.zw,h.zw)?h.xy:h.zw;vec2 id=dot(h.xy,h.xy)<dot(h.zw,h.zw)?hc.xy:hc.zw+9.;vec2 q=abs(g);float d=max(dot(q,s*.5),q.x);float rn=h22(id).x,t=smoothstep(-.22,.0,o.z);
   float seam=edge(.445,d);hgt=(1.-smoothstep(.30,.50,d))*.9;alb*=mix(.75+.5*rn,.16,seam*.85);emi+=vec3(1.,.42,.05)*seam*.30*t;rg=mix(rg,.5,seam);
   float r=length(g),b=step(.45,rn);float dot1=(1.-edge(.20,r))*b*t,rr=(1.-edge(.28,r))*b*t;alb=mix(alb,vec3(.01,.05,.16),rr);alb=mix(alb,vec3(.02,.45,.85),dot1);mt*=1.-rr;emi+=vec3(.03,.55,1.)*dot1*1.0;}`,
  anim: `if(A.x>.5&&A.x<1.5){float k=A.y;p.y+=sin(T*17.+A.z*4.)*.10*k;p.z+=cos(T*17.+A.z*4.)*.11*k;}
 else if(A.x>1.5){float k=max(0.,-.5-p.y);p.x+=sin(T*8.-k*2.)*.28*k;}
 p.x+=sin(T*4.)*.012;`,
  build(S, M) {
    const gd = C('#cf7f10'), dg = C('#6b3306'), lt = C('#fff0b0'), bl = C('#36d6ff'), nv = C('#123a6a'), hot = C('#ffd24a');
    S.loft([[.68, .0, .0, .0, .0], [.67, .14, .11, .11], [.58, .30, .25, .22], [.40, .445, .37, .31], [.12, .52, .43, .34], [-.18, .52, .43, .34], [-.42, .43, .35, .29], [-.56, .25, .2, .18], [-.62, .12, .11, .1], [-.63, 0, 0, 0]], 28, 36, {
      ex: .56, pat: 10, us: 15, vs: 34, amt: .55, rough: .2, metal: .35, irid: .7, minU: 18, minV: 20,
      paint: (s, u, v, p) => {
        const t = smooth(-.2, .15, p.z); set(s, mix3(lt, mix3(gd, dg, .5 * smooth(.2, -.5, p.y)), t));
        s.ao = .5 + .5 * smooth(-.3, .0, p.z);
      }
    });
    // chest straps and edge rails
    const strap = (y, w, h, b) => S.surf(44, 8, (u, v, p) => { const a = u * TAU, pw = x => Math.sign(x) * Math.pow(Math.abs(x), .56), t = v * TAU, r = 1 + .055 * (.35 + Math.cos(t) * .65); p.x = pw(Math.cos(a)) * w * r; const s = pw(Math.sin(a)); p.z = s * (s > 0 ? h : b) * r; p.y = y + Math.sin(t) * .042; }, { col: C('#ffdf8a'), rough: .16, metal: .9, irid: .3, minU: 28, paint: (s, u, v) => { if (Math.pow(.5 + .5 * Math.cos(u * TAU * 16), 10) > .5 && Math.cos(v * TAU) > .4) glow(s, hot, .8); } });
    strap(.33, .470, .387, .32); strap(-.27, .505, .415, .33);
    // glowing treasure window
    S.surf(28, 8, (u, v, p) => { const a = u * TAU, b = v * TAU, r = 1 + .16 * Math.cos(b); p.x = Math.cos(a) * .20 * r; p.y = .03 + Math.sin(a) * .20 * r; p.z = .425 + .038 * Math.sin(b); }, { col: C('#ffe6a0'), rough: .14, metal: .9, irid: .3 });
    S.surf(5, 8, (v, u, p) => { const a = (u + .0625) * TAU, q = clamp(v), r = [.185, .185, .12, .065, .0], z = [.40, .44, .50, .515, .515], i = Math.min(3, Math.floor(q * 4)), f = q * 4 - i; const rr = lerp(r[i], r[i + 1], f); p.x = Math.cos(a) * rr; p.y = .03 + Math.sin(a) * rr; p.z = lerp(z[i], z[i + 1], f); }, { exact: true, facet: true, col: C('#7a4a00'), emi: C('#ff8a10', 1.15), rough: .04, irid: .6, pat: 6 });
    // horns, lips, eyes
    S.tube([[.29, .50, .26], [.33, .66, .36], [.30, .84, .40], [.22, .95, .36]], [.075, .058, .036, .006], 9, 9, { mirror: true, col: gd, metal: .5, rough: .16, paint: (s, u) => { set(s, mix3(dg, lt, u)); glow(s, hot, 2.2 * smooth(.6, 1, u)); } });
    S.surf(18, 8, (u, v, p) => { const a = u * TAU, b = v * TAU, r = 1 + .45 * Math.cos(b); p.x = Math.cos(a) * .085 * r; p.z = -.02 + Math.sin(a) * .06 * r; p.y = .70 + .045 * Math.sin(b); }, { col: C('#ff9f70'), rough: .2, irid: .4 });
    S.ell([.385, .34, .24], [.115, .125, .115], 14, 8, { mirror: true, col: dg, metal: .4, rough: .2 });
    S.eye([.41, .355, .26], [.5, .3, .8], .10, { mirror: true, emi: C('#59e4ff', 2.8), pupil: .32 });
    // fins
    const f = o => ({ ribs: 6, scallop: .18, rough: .6, metal: 1.2, irid: .8, col: C('#ffb84a'), emi: C('#ffb02e', .35), ...o });
    M.fin([[.50, .05, .02], [.52, -.04, .02], [.50, -.14, .02]], [[.78, .20, .1], [.92, -.06, .12], [.76, -.34, .06]], 16, 4, f({ mirror: true, paint: (s, u, v) => { s.a0 = 1; s.a1 = v; s.a2 = u; } }));
    S.tube([[0, -.56, .02], [0, -.70, .02], [0, -.82, .02]], [.12, .08, .06], 6, 10, { col: gd, metal: .4, anim: [2, 0, 0, 0] });
    M.fin([[-.05, -.78, .02], [0, -.81, .03], [.05, -.78, .02]], [[-.30, -1.12, .0], [0, -1.20, .04], [.30, -1.12, .0]], 18, 4, f({ anim: [2, 0, 0, 0] }));
    M.fin([[0, -.36, .37], [0, -.44, .33], [0, -.54, .22]], [[0, -.52, .62], [0, -.72, .58], [0, -.76, .36]], 10, 3, f({ ribs: 4, paint: (s, u, v) => { s.a0 = 1; s.a1 = v * .5; s.a2 = u; } }));
    M.halo([0, .03, .5], .5, C('#ffa52e', .2));
  }
};
export const CREATURES2 = { denizati, balon, murenHead, murenBody, murenTail, yengec, yildiz, sandik };
