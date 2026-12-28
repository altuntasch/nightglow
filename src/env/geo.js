// Procedural prop geometry. Attributes: position, normal, aC (rgb colour + tag, meaning depends on the material).
import * as THREE from 'three';
import { rng, lerp, clamp } from './core.js';

const h3 = (x, y, z) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
const sm = t => t * t * (3 - 2 * t);
export function vn(x, y, z) { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = sm(x - i), v = sm(y - j), w = sm(z - k); const c = (a, b, d) => h3(i + a, j + b, k + d); return lerp(lerp(lerp(c(0, 0, 0), c(1, 0, 0), u), lerp(c(0, 1, 0), c(1, 1, 0), u), v), lerp(lerp(c(0, 0, 1), c(1, 0, 1), u), lerp(c(0, 1, 1), c(1, 1, 1), u), v), w); }
export const fb3 = (x, y, z, o = 4) => { let a = .5, r = 0; for (let i = 0; i < o; i++) { r += a * (vn(x, y, z) * 2 - 1); x = x * 2.03 + 17; y = y * 2.03 + 5; z = z * 2.03 + 11; a *= .5; } return r; };

const V = (x, y, z) => new THREE.Vector3(x, y, z), up = V(0, 1, 0);
const basis = d => { const t = Math.abs(d.y) < .9 ? up : V(1, 0, 0), a = V(0, 0, 0).crossVectors(d, t).normalize(); return [a, V(0, 0, 0).crossVectors(d, a).normalize()]; };

export class Build {
  constructor() { this.p = []; this.n = []; this.c = []; this.i = []; }
  v(p, n, c, a) { this.p.push(p.x, p.y, p.z); this.n.push(n.x, n.y, n.z); this.c.push(c[0], c[1], c[2], a); return this.p.length / 3 - 1; }
  // smooth tube along points; rad: number[]; col(k) -> [r,g,b]; tag number or fn
  tube(pts, rad, seg, col, tag = 0, cap = true) {
    let last = null; const N = pts.length, d = V(); let a, b;
    for (let k = 0; k < N; k++) {
      d.subVectors(pts[Math.min(k + 1, N - 1)], pts[Math.max(k - 1, 0)]).normalize(); if (!a) [a, b] = basis(d); else { a.addScaledVector(d, -a.dot(d)).normalize(); b.crossVectors(d, a); }
      const ring = [], c = typeof col === 'function' ? col(k / (N - 1)) : col, tg = typeof tag === 'function' ? tag(k / (N - 1)) : tag;
      for (let s = 0; s < seg; s++) { const th = s / seg * 6.2831853, n = V().addScaledVector(a, Math.cos(th)).addScaledVector(b, Math.sin(th)); ring.push(this.v(V().copy(pts[k]).addScaledVector(n, rad[k]), n, c, tg)); }
      if (last) for (let s = 0; s < seg; s++) { const s1 = (s + 1) % seg; this.i.push(last[s], ring[s1], ring[s], last[s], last[s1], ring[s1]); }
      last = ring;
      if (k === N - 1 && cap) { const e = this.v(V().copy(pts[k]).addScaledVector(d, rad[k] * .8), d.clone(), c, tg); for (let s = 0; s < seg; s++)this.i.push(ring[s], ring[(s + 1) % seg], e); }
    }
  }
  quad(a, b, c, d, col, tag = 0) { const n = V().crossVectors(V().subVectors(b, a), V().subVectors(d, a)).normalize(); const i = this.v(a, n, col, tag); this.v(b, n, col, tag); this.v(c, n, col, tag); this.v(d, n, col, tag); this.i.push(i, i + 1, i + 2, i, i + 2, i + 3); }
  box(c, s, col, tag = 0, q = null, taper = 1) {
    const P = [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1], [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1]].map(k => { const v = V(k[0] * s[0] / 2 * (k[1] > 0 ? taper : 1), k[1] * s[1] / 2, k[2] * s[2] / 2 * (k[1] > 0 ? taper : 1)); if (q) v.applyQuaternion(q); return v.add(V(...c)); });
    for (const f of [[0, 1, 2, 3], [5, 4, 7, 6], [1, 5, 6, 2], [4, 0, 3, 7], [3, 2, 6, 7], [4, 5, 1, 0]]) this.quad(P[f[0]], P[f[1]], P[f[2]], P[f[3]], col, tag);
  }
  // profile: [[r,y,col?,tag?]...] each segment gets its own normal; arc allows partial revolve
  lathe(prof, seg, col, tag = 0, m = null) {
    let c = col, tg = tag; const P = V(), N = V();
    for (let k = 0; k < prof.length - 1; k++) {
      const [r0, y0] = prof[k], [r1, y1] = prof[k + 1]; if (prof[k + 1][2]) c = prof[k + 1][2]; if (prof[k + 1][3] !== undefined) tg = prof[k + 1][3];
      const dr = r1 - r0, dy = y1 - y0, l = Math.hypot(dr, dy) || 1, st = this.p.length / 3;
      for (let s = 0; s <= seg; s++) { const th = s / seg * 6.2831853, x = Math.sin(th), z = Math.cos(th); N.set(x * dy / l, -dr / l, z * dy / l); if (m) N.transformDirection(m); P.set(x * r0, y0, z * r0); if (m) P.applyMatrix4(m); this.v(P, N, c, tg); P.set(x * r1, y1, z * r1); if (m) P.applyMatrix4(m); this.v(P, N, c, tg); }
      for (let s = 0; s < seg; s++) { const i = st + s * 2; this.i.push(i, i + 2, i + 3, i, i + 3, i + 1); }
    }
  }
  geometry() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.p), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(this.n), 3)); g.setAttribute('aC', new THREE.BufferAttribute(new Float32Array(this.c), 4)); const n = this.p.length / 3; g.setIndex(new THREE.BufferAttribute(n > 65535 ? new Uint32Array(this.i) : new Uint16Array(this.i), 1)); return g; }
}

function ico(level) {
  const t = (1 + Math.sqrt(5)) / 2, P = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(a => V(...a).normalize());
  let F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  for (let l = 0; l < level; l++) { const m = new Map(), mid = (a, b) => { const k = a < b ? a * 1e6 + b : b * 1e6 + a; let i = m.get(k); if (i === undefined) { i = P.length; P.push(V().addVectors(P[a], P[b]).normalize()); m.set(k, i); } return i; }; const G = []; for (const [a, b, c] of F) { const x = mid(a, b), y = mid(b, c), z = mid(c, a); G.push([a, x, z], [b, y, x], [c, z, y], [x, y, z]); } F = G; }
  return { P, F };
}
function addRock(B, level, disp, colFn, tag) {
  const { P, F } = ico(level), D = P.map(p => { const k = disp(p); return V().copy(p).multiplyScalar(k); }), N = P.map(() => V()), a = V(), b = V();
  for (const [i, j, k] of F) { a.subVectors(D[j], D[i]); b.subVectors(D[k], D[i]); a.cross(b); N[i].add(a); N[j].add(a); N[k].add(a); }
  const st = B.p.length / 3; D.forEach((p, i) => { N[i].normalize(); B.v(p, N[i], colFn(p, N[i], P[i]), typeof tag === 'function' ? tag(p, P[i]) : tag); }); for (const [i, j, k] of F) B.i.push(st + i, st + j, st + k);
}

const CORAL = [[.95, .20, .26], [1.0, .42, .13], [.98, .55, .42], [.10, .62, .58], [.80, .16, .46], [1., .72, .30]];
// Asteroid overgrown with a reef: staghorn, brain and table corals, tube sponges, sea fans. aC.a = glow of polyps.
// lod 1: the same reef for rocks that stay small on screen, about a quarter of the triangles
export function coralRock(seed, q, lod = 0) {
  const r = rng(seed), B = new Build(), o = r() * 50, sx = .85 + .3 * r(), sy = .8 + .3 * r();
  const disp = p => (.78 + .42 * fb3(p.x * 1.3 + o, p.y * 1.3, p.z * 1.3, 5) + .12 * Math.abs(fb3(p.x * 4 + o, p.y * 4, p.z * 4, 3))) * (1 - .25 * Math.abs(p.x * sx - p.y * sy) * .5);
  addRock(B, [3, 4, 5, 5][q] - lod, disp, (p, n, u) => { const m = sm(clamp(fb3(u.x * 2.4 + o + 9, u.y * 2.4, u.z * 2.4, 4) * 2.2 + .45 + u.y * .35, 0, 1)), k = Math.floor(vn(u.x * 2.2 + o, u.y * 2.2, u.z * 2.2) * 5.99), c = CORAL[k]; return [lerp(.045, c[0] * .55, m), lerp(.075, c[1] * .45, m), lerp(.095, c[2] * .5, m)]; }, .0);
  const spots = [], pick = () => { const v = V(r() * 2 - 1, r() * 2 - 1 + .25, r() * 2 - 1 + .25).normalize(); return v; };
  const N = [16, 34, 62, 84][q], seg = lod ? 3 : [4, 5, 6, 7][q];
  // growths cluster around a few centres so that bare rock stays visible
  const cen = Array.from({ length: 6 }, pick);
  for (let g = 0; g < N; g++) {
    const c = cen[g % 6], d = V(c.x + (r() - .5) * 1.1, c.y + (r() - .5) * 1.1, c.z + (r() - .5) * 1.1).normalize(), R = disp(d), base = V().copy(d).multiplyScalar(R * .96), col = CORAL[(g % 6 + (r() < .25 ? 1 : 0)) % 6], tip = col.map(x => Math.min(1.3, x * .5 + .75)), t = r();
    const dk = col.map(x => x * .35), [ax, ay] = basis(d);
    if (t < .42) { // staghorn
      const grow = (p, dir, len, rad, dep) => { const M = 4, pts = [], rd = [], dd = dir.clone(); let cur = p.clone(); for (let k = 0; k <= M; k++) { pts.push(cur.clone()); rd.push(rad * (1 - .4 * k / M)); dd.add(V((r() - .5) * .5, (r() - .5) * .5, (r() - .5) * .5)).normalize(); cur.addScaledVector(dd, len / M); } const e0 = 1 - dep / 3; B.tube(lod ? [pts[0], pts[2], pts[M]] : pts, lod ? [rd[0], rd[2], rd[M]] : rd, seg, k => { const e = dep === 0 ? k : k * .3; return [lerp(dk[0], tip[0], e), lerp(dk[1], tip[1], e), lerp(dk[2], tip[2], e)]; }, k => dep === 0 ? k * k * .8 : 0, !lod); if (dep > 0) { const nb = 2 + (r() < .5 ? 1 : 0); for (let b = 0; b < nb; b++) { const nd = dd.clone().add(V((r() - .5) * 1.5, (r() - .5) * 1.5, (r() - .5) * 1.5)).addScaledVector(d, .5).normalize(); grow(pts[M - (b % 2)], nd, len * .78, rad * .66, dep - 1); } } };
      grow(base, d, .13 + .08 * r(), .026 + .01 * r(), q > 0 ? 2 : 1);
    } else if (t < .62) { // brain coral dome
      const s = .07 + .11 * r(), H = lod ? 3 : 5, S = seg + 6 - lod * 2; let last = null; for (let h = 0; h <= H; h++) { const a = h / H * 1.75, ring = []; for (let k = 0; k < S; k++) { const th = k / S * 6.2831853, n = V().addScaledVector(d, Math.cos(a)).addScaledVector(ax, Math.sin(a) * Math.cos(th)).addScaledVector(ay, Math.sin(a) * Math.sin(th)); const bump = 1 + .08 * Math.sin(th * 5 + a * 9); ring.push(B.v(V().copy(base).addScaledVector(n, s * bump), n, [lerp(col[0], dk[0], h / H), lerp(col[1], dk[1], h / H), lerp(col[2], dk[2], h / H)], -1)); } if (last) for (let k = 0; k < S; k++) { const k1 = (k + 1) % S; B.i.push(last[k], ring[k], ring[k1], last[k], ring[k1], last[k1]); } last = ring; }
    } else if (t < .80) { // tube sponges
      const n = 3 + r() * 4 | 0; for (let k = 0; k < n; k++) { const b = V().copy(base).addScaledVector(ax, (r() - .5) * .14).addScaledVector(ay, (r() - .5) * .14), dd = V().copy(d).addScaledVector(ax, (r() - .5) * .5).addScaledVector(ay, (r() - .5) * .5).normalize(), L = .10 + .15 * r(), w = .018 + .014 * r(); B.tube([b, V().copy(b).addScaledVector(dd, L * .5), V().copy(b).addScaledVector(dd, L), V().copy(b).addScaledVector(dd, L * 1.02), V().copy(b).addScaledVector(dd, L * .8)], [w * .7, w, w * 1.25, w * .95, w * .7], seg + 1, k => k < .5 ? [lerp(dk[0], col[0], k * 2), lerp(dk[1], col[1], k * 2), lerp(dk[2], col[2], k * 2)] : k < .9 ? tip : [.02, .02, .03], k => k > .4 && k < .9 ? .5 : 0, false); }
    } else if (t < .92) { // table coral
      const s = .10 + .12 * r(), top = V().copy(base).addScaledVector(d, .10 + .08 * r()), nn = V().copy(d).addScaledVector(ax, .4 * (r() - .5)).normalize(), S = seg * 2 + 2; B.tube([base, top], [.03, .02], seg, dk); const cc = B.v(top, nn, dk, 0), rg = []; for (let k = 0; k <= S; k++) { const th = k / S * 6.2831853, w = s * (1 + .18 * Math.sin(th * 3 + g) + .1 * Math.sin(th * 7)), p = V().copy(top).addScaledVector(ax, Math.cos(th) * w).addScaledVector(ay, Math.sin(th) * w).addScaledVector(d, .03); rg.push([B.v(p, nn, tip, .35), B.v(V().copy(p).addScaledVector(d, -.018), V().copy(nn).multiplyScalar(-1), dk, 0)]); } for (let k = 0; k < S; k++) { B.i.push(cc, rg[k][0], rg[k + 1][0], cc, rg[k + 1][0], rg[k][0], rg[k][1], rg[k + 1][1], rg[k + 1][0], rg[k][1], rg[k + 1][0], rg[k][0]); }
    } else { // sea fan
      const fan = (p, a, len, rad, dep) => { const dir = V().copy(d).multiplyScalar(Math.cos(a)).addScaledVector(ax, Math.sin(a)), e = V().copy(p).addScaledVector(dir, len); B.tube([p, e], [rad, rad * .7], lod ? 3 : 4, k => [lerp(col[0] * .6, tip[0], k * (dep < 2 ? 1 : 0)), lerp(col[1] * .6, tip[1], k * (dep < 2 ? 1 : 0)), lerp(col[2] * .6, tip[2], k * (dep < 2 ? 1 : 0))], dep < 1 ? .5 : 0, false); if (dep > 0) { fan(e, a + .32 + .2 * r(), len * .8, rad * .7, dep - 1); fan(e, a - .32 - .2 * r(), len * .8, rad * .7, dep - 1); if (r() < .5) fan(e, a, len * .7, rad * .7, dep - 1); } };
      fan(base, 0, .10, .012, q > 0 ? 4 : 2);
    }
  }
  return B.geometry();
}

// Broken basalt / ice boulder with planar facets
export function facetRock(seed, level, cuts = 14, col = [.05, .05, .06]) {
  const r = rng(seed), B = new Build(), pl = Array.from({ length: cuts }, () => ({ n: V(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1).normalize(), d: .62 + .36 * r() }));
  addRock(B, level, p => { let k = 1.1; for (const c of pl) { const x = p.dot(c.n); if (x > .01) k = Math.min(k, c.d / x); } return k * (1 + .05 * fb3(p.x * 5, p.y * 5, p.z * 5, 3)); }, () => col, 0); return B.geometry();
}

// Cluster of hexagonal crystals. aC = (across -1..1, along 0..1, facet random, tag)
export function crystals(seed, n) {
  const r = rng(seed), B = new Build();
  for (let k = 0; k < n; k++) {
    const big = k === 0, th = k * 2.399 + r(), sp = big ? .08 : .25 + .75 * Math.sqrt(k / n), d = V(Math.cos(th) * sp, 1, Math.sin(th) * sp).normalize(), L = (big ? 1.35 : lerp(1.05, .35, k / n) * (.7 + .5 * r())), w = L * (.10 + .07 * r()) + .03, [a, b] = basis(d), base = V(Math.cos(th) * sp * .22, -.18, Math.sin(th) * sp * .22), tipO = V().addScaledVector(a, (r() - .5) * w * .9).addScaledVector(b, (r() - .5) * w * .9), tip = V().copy(base).addScaledVector(d, L).add(tipO), sh = .72 + .14 * r(), R = [], fl = Array.from({ length: 6 }, () => .8 + .4 * r());
    for (let s = 0; s < 6; s++) { const t = s / 6 * 6.2831853 + k, e = V().addScaledVector(a, Math.cos(t) * w * fl[s]).addScaledVector(b, Math.sin(t) * w * fl[s]); R.push([V().copy(base).addScaledVector(e, .6), V().copy(base).addScaledVector(d, L * (sh + .06 * Math.sin(t * 2))).add(e)]); }
    for (let s = 0; s < 6; s++) {
      const A = R[s], C = R[(s + 1) % 6], f = r(), nn = V().crossVectors(V().subVectors(C[0], A[0]), V().subVectors(A[1], A[0])).normalize(), c = V().addVectors(A[1], C[1]).multiplyScalar(.5).sub(V().copy(base).addScaledVector(d, L * sh)); const sg = nn.dot(c) < 0 ? -1 : 1; nn.multiplyScalar(sg);
      const i = B.v(A[0], nn, [-1, 0, f], 0); B.v(C[0], nn, [1, 0, f], 0); B.v(C[1], nn, [1, .8, f], 0); B.v(A[1], nn, [-1, .8, f], 0); sg > 0 ? B.i.push(i, i + 1, i + 2, i, i + 2, i + 3) : B.i.push(i, i + 2, i + 1, i, i + 3, i + 2);
      const m = V().crossVectors(V().subVectors(C[1], A[1]), V().subVectors(tip, A[1])).normalize(), s2 = m.dot(c) + m.dot(d) * .1 < 0 ? -1 : 1; m.multiplyScalar(s2); const f2 = r(), j = B.v(A[1], m, [-1, .8, f2], 1); B.v(C[1], m, [1, .8, f2], 1); B.v(tip, m, [0, 1, f2], 1); s2 > 0 ? B.i.push(j, j + 1, j + 2) : B.i.push(j, j + 2, j + 1);
    }
  }
  return B.geometry();
}

// Sunken ship. x = length (bow at +5), y up, tag: 1 hull plating, 2 windows wall, 3 deck, 4 bare metal, 5 lit lamp
export function wreck(seed, q, kind) {
  const r = rng(seed), B = new Build(), S = [28, 44, 64, 80][q], T = [12, 16, 22, 26][q], L = 10, bm = kind ? .82 : 1.05, dp = kind ? 1.15 : 1.5;
  const half = u => bm * Math.pow(Math.sin(Math.min(1, (u * .96 + .13)) * Math.PI), .42) * (u > .72 ? 1 - Math.pow((u - .72) / .28, 2.2) * .97 : 1), sheer = u => .22 * Math.pow(Math.abs(u - .42) * 2, 2.4) + (u > .82 ? .12 : 0), keel = u => dp * (1 - .55 * Math.pow(clamp((u - .8) / .2, 0, 1), 2) - .35 * Math.pow(clamp((.14 - u) / .14, 0, 1), 2));
  const sec = (u, v, k = 1) => { const a = v * Math.PI / 2, yb = Math.pow(Math.cos(a), .55), w = half(u); return V((u - .5) * L + (u > .9 ? (1 - yb) * .35 * (u - .9) * 10 : 0), sheer(u) - (keel(u) + sheer(u)) * yb * k, Math.sign(v) * w * Math.pow(Math.abs(Math.sin(a)), .62) * (1 - .12 * yb) * k); };
  const st = B.p.length / 3, e = .002; for (let i = 0; i <= S; i++) for (let j = 0; j <= T; j++) { const u = i / S, v = j / T * 2 - 1, p = sec(u, v), a = sec(Math.min(1, u + e), v).sub(sec(Math.max(0, u - e), v)), b = sec(u, Math.min(1, v + e * 3)).sub(sec(u, Math.max(-1, v - e * 3))), n = a.cross(b).normalize(); if (n.lengthSq() < .5) n.set(0, 0, Math.sign(v) || 1); if (n.dot(V(0, p.y + .5, p.z)) < 0) n.multiplyScalar(-1); B.v(p, n, [u, v * .5 + .5, 0], 1); }
  for (let i = 0; i < S; i++) for (let j = 0; j < T; j++) { const a = st + i * (T + 1) + j; B.i.push(a, a + T + 1, a + T + 2, a, a + T + 2, a + 1); }
  // deck strips
  for (let i = 0; i < S; i++) { const u0 = i / S, u1 = (i + 1) / S, y0 = sheer(u0) - .1, y1 = sheer(u1) - .1; if (u0 > .5 && u0 < .6) continue; B.quad(V((u0 - .5) * L, y0, half(u0) * .97), V((u1 - .5) * L, y1, half(u1) * .97), V((u1 - .5) * L, y1, -half(u1) * .97), V((u0 - .5) * L, y0, -half(u0) * .97), [.3, .3, .25], 3); }
  // ribs show where the plating is gone
  if (q > 0) for (let i = 1; i < 30; i++) { const u = .1 + i / 30 * .82, pts = []; for (let j = 0; j <= 10; j++) pts.push(sec(u, j / 10 * 2 - 1, .965)); B.tube(pts, pts.map(() => .026), 4, [.3, .3, .3], 4, false); }
  B.tube([V(-4.9, -dp - .02, 0), V(2.8, -dp - .02, 0), V(4.1, -dp * .55, 0), V(5.02, .42, 0)], [.06, .06, .06, .05], 5, [.3, .3, .3], 4);
  const box = (x, y, z, a, b, c, t = 2, tp = 1) => B.box([x, y + b / 2, z], [a, b, c], [.5, .5, .5], t, null, tp), mast = (x, y, h, lean, yards) => { const top = V(x + lean, y + h, 0); B.tube([V(x, y, 0), V(x + lean * .5, y + h * .5, 0), top], [.05, .038, .018], 5, [.4, .4, .4], 4); for (let k = 0; k < yards; k++) { const f = .45 + k * .22, w = .85 - k * .22, c = V(x + lean * f, y + h * f, 0), s = (r() - .5) * .35; B.tube([V(c.x - .02, c.y - s * w, -w), V(c.x - .02, c.y + s * w, w)], [.018, .018], 4, [.4, .4, .4], 4); } for (const [dx, dz] of [[-1.5, .7], [1.5, .7], [-1.5, -.7], [1.5, -.7]]) if (r() < .8) B.tube([V(top.x, top.y - .1, 0), V(x + dx * .55, y + h * .36, dz * .55), V(x + dx, y - .02, dz)], [.008, .008, .008], 3, [.3, .3, .3], 4, false); return top; };
  if (kind === 0) { // liner: stacked decks and leaning funnels
    box(-.6, .0, 0, 4.6, .42, 1.55); box(-.5, .42, 0, 3.9, .34, 1.3); box(-.2, .76, 0, 2.7, .30, 1.05); box(1.35, .76, 0, .75, .55, 1.25, 2, .9); box(-3.5, .1, 0, .9, .35, 1.1);
    for (const [x, lean, h] of [[.55, -.18, 1.15], [-.45, -.18, 1.2], [-1.45, -.75, .75]]) { const m = new THREE.Matrix4().makeTranslation(x, 1.0, 0).multiply(new THREE.Matrix4().makeRotationZ(-lean)); B.lathe([[.27, 0], [.25, h * .7], [.27, h * .72], [.27, h * .84], [.24, h * .86], [.25, h], [.21, h], [.19, h * .6]], 10 + q * 3, [.5, .5, .5], 4, m); }
    const t = mast(3.1, .2, 2.5, .35, 2); mast(-3.3, .3, 2.0, -.3, 1); B.box([t.x, t.y, 0], [.09, .12, .09], [1, .6, .2], 5);
  } else if (kind === 1) { // tall ship
    mast(2.5, .1, 3.5, -.12, 3); mast(.2, .0, 4.0, -.1, 3); mast(-2.4, .1, 2.3, -.75, 2); box(-3.9, .2, 0, 1.6, .5, 1.15, 2, .92); B.tube([V(4.7, .35, 0), V(6.6, 1.1, 0)], [.05, .02], 5, [.4, .4, .4], 4); B.tube([V(6.4, 1.02, 0), V(4.4, 2.4, 0), V(2.4, 3.5, 0)], [.008, .008, .008], 3, [.3, .3, .3], 4, false); B.box([-4.75, .95, 0], [.12, .18, .12], [1, .6, .2], 5);
  } else { // trawler / tug with crane
    box(-2.6, .05, 0, 1.7, .75, 1.2, 2, .94); box(-2.5, .8, 0, 1.1, .5, .95, 2, .9); const t = mast(-1.5, .7, 1.8, 0, 1); mast(2.6, .15, 1.9, .5, 1); B.tube([V(.9, 0, 0), V(2.2, 2.0, .1), V(3.6, 1.9, .3)], [.07, .05, .03], 5, [.4, .4, .4], 4); B.box([t.x, t.y, 0], [.1, .14, .1], [1, .6, .2], 5); for (let k = 0; k < 6; k++)B.box([lerp(-.9, .8, r()), .1, (r() - .5) * 1.1], [.45, .3, .35], [.4, .4, .4], 3);
  }
  for (const s of [-1, 1]) { const a = [], b = []; for (let k = 0; k <= 24; k++) { const u = .03 + k / 24 * .95; a.push(V((u - .5) * L, sheer(u) + .16, s * half(u) * .98)); if (q > 0 && k % 1 === 0 && u < .97) B.tube([V((u - .5) * L, sheer(u) - .02, s * half(u) * .98), V((u - .5) * L, sheer(u) + .16, s * half(u) * .98)], [.009, .009], 3, [.4, .4, .4], 4, false); } B.tube(a, a.map(() => .012), 3, [.4, .4, .4], 4, false); }
  if (kind !== 1) for (let k = 0; k < 4; k++) { const a = k / 4 * 6.283, d = V(0, Math.cos(a), Math.sin(a)); B.tube([V(-5.05, -dp * .62, 0), V(-5.1, -dp * .62, 0).addScaledVector(d, .2), V(-5.05, -dp * .62, 0).addScaledVector(d, .4)], [.05, .1, .05], 4, [.5, .4, .2], 4); }
  return B.geometry();
}

// The great lighthouse. y up, total height about 10 (0..10), lamp at y = LAMP_Y. tag: 0 ivory enamel, 1 brass, 2 dark inside, 3 lamp glass, 4 windowed ivory
export const LAMP_Y = 8.05;
const IV = [.86, .80, .68], BR = [.92, .60, .22], DK = [.05, .05, .10];
export function lighthouse(q) {
  const B = new Build(), S = [16, 28, 44, 64][q], K = [8, 12, 16, 24][q], ringPts = (R, y, n) => Array.from({ length: n + 1 }, (_, i) => V(Math.sin(i / n * 6.2831853) * R, y, Math.cos(i / n * 6.2831853) * R));
  const torus = (R, y, w, c = BR, t = 1) => B.tube(ringPts(R, y, S), ringPts(R, y, S).map(() => w), 5 + q, c, t, false);
  // foot: stepped drum hanging below into the void
  B.lathe([[.0, -3.4, BR, 1], [.10, -3.2], [.16, -2.6], [.55, -1.9], [.62, -1.75], [1.15, -1.1], [1.55, -.55], [1.62, -.42]], S, BR, 1);
  B.lathe([[1.62, -.42], [2.15, -.30, BR, 1], [2.2, -.12], [2.15, .05], [1.9, .10, IV, 0], [1.86, .55], [1.98, .60, BR, 1], [1.98, .72], [1.62, .80, IV, 0], [1.5, 1.0, IV, 4]], S, IV, 0);
  // tapered, slightly concave shaft with brass bands
  const R = y => .60 + .86 * Math.pow(1 - y, 2.1); let pr = [[R(0), 1.0]]; const M = 7; for (let k = 1; k <= M; k++) { const y0 = (k - .1) / M, y1 = k / M; pr.push([R(y0), 1 + y0 * 5.2, k % 2 ? IV : [.50, .13, .10], 4]); const b = R(y1) + .035; pr.push([b, 1 + y0 * 5.2 + .01, BR, 1], [b, 1 + y1 * 5.2]); } B.lathe(pr, S, IV, 4);
  for (let k = 0; k < K; k++) { const a = k / K * 6.2831853, s = Math.sin(a), c = Math.cos(a); B.tube([V(s * (R(0) + .02), 1, c * (R(0) + .02)), V(s * (R(.3) + .02), 1 + .3 * 5.2, c * (R(.3) + .02)), V(s * (R(.65) + .02), 1 + .65 * 5.2, c * (R(.65) + .02)), V(s * (R(1) + .02), 6.2, c * (R(1) + .02))], [.035, .028, .022, .02], 4, BR, 1, false); if (q > 0) B.tube([V(s * .62, 6.2, c * .62), V(s * .95, 6.38, c * .95), V(s * 1.18, 6.75, c * 1.18)], [.035, .045, .03], 4, BR, 1, false); const b = B; b.tube([V(s * 2.02, .05, c * 2.02), V(s * 2.02, .42, c * 2.02)], [.018, .018], 4, BR, 1); }
  torus(2.02, .42, .022);
  // gallery
  B.lathe([[.62, 6.2], [.70, 6.45, IV, 0], [1.05, 6.70], [1.32, 6.78, BR, 1], [1.36, 6.88], [1.30, 6.95], [.72, 6.97, DK, 0], [.72, 7.25, IV, 0], [.80, 7.30, BR, 1], [.80, 7.38], [.66, 7.40]], S, BR, 1);
  const P = K * 2; for (let k = 0; k < P; k++) { const a = k / P * 6.2831853, s = Math.sin(a), c = Math.cos(a); B.tube([V(s * 1.29, 6.95, c * 1.29), V(s * 1.29, 7.25, c * 1.29)], [.012, .012], 4, BR, 1); } torus(1.29, 7.25, .018); torus(1.29, 7.10, .010);
  // lantern room: glass, mullions, fresnel lens
  B.lathe([[.60, 7.40], [.60, 8.70]], S, [1, .8, .45], 3);
  for (let k = 0; k < 10; k++) { const a = k / 10 * 6.2831853, a2 = (k + 1) / 10 * 6.2831853, s = Math.sin(a), c = Math.cos(a); B.tube([V(s * .63, 7.4, c * .63), V(s * .63, 8.7, c * .63)], [.026, .026], 4, BR, 1); if (q > 0) { B.tube([V(s * .63, 7.4, c * .63), V(Math.sin(a2) * .63, 8.05, Math.cos(a2) * .63)], [.012, .012], 3, BR, 1, false); B.tube([V(s * .63, 8.7, c * .63), V(Math.sin(a2) * .63, 8.05, Math.cos(a2) * .63)], [.012, .012], 3, BR, 1, false); } }
  torus(.63, 8.05, .02);
  // dome, vents, finial
  const dome = [[.60, 8.68, BR, 1], [.92, 8.72, BR, 1], [.94, 8.80]]; for (let k = 0; k <= 9; k++) { const a = k / 9 * 1.45; dome.push([.84 * Math.cos(a), 8.84 + .66 * Math.sin(a)]); } dome.push([.14, 9.52], [.14, 9.70], [.24, 9.74], [.24, 9.80], [.10, 9.92], [.05, 10.0], [.12, 10.12], [.10, 10.25], [.025, 10.35], [.012, 11.3]); B.lathe(dome, S, BR, 1);
  for (let k = 0; k < K; k++) { const a = k / K * 6.2831853, s = Math.sin(a), c = Math.cos(a), pts = []; for (let j = 0; j <= 6; j++) { const t = j / 6 * 1.4; pts.push(V(s * .855 * Math.cos(t), 8.84 + .675 * Math.sin(t), c * .855 * Math.cos(t))); } B.tube(pts, pts.map(() => .016), 4, IV, 1, false); }
  // flying buttress docks: three curved arms with small lanterns
  for (let k = 0; k < 4; k++) { const a = k / 4 * 6.2831853 + .5, s = Math.sin(a), c = Math.cos(a), at = (r, y) => V(s * r, y, c * r); B.tube([at(1.0, 3.0), at(1.9, 3.1), at(2.7, 2.6), at(3.0, 1.9), at(3.0, .9)], [.07, .08, .08, .07, .05], 6, BR, 1); B.tube([at(1.2, 2.2), at(2.0, 2.55), at(2.7, 2.6)], [.04, .04, .04], 5, BR, 1, false); B.lathe([[.0, .55], [.16, .62], [.16, .9], [.02, 1.02]], 8, [1, .8, .45], 3, new THREE.Matrix4().makeTranslation(s * 3, 0, c * 3)); B.lathe([[.21, .88], [.02, 1.12]], 8, BR, 1, new THREE.Matrix4().makeTranslation(s * 3, 0, c * 3)); }
  return B.geometry();
}
// Graduated astrolabe ring, radius 1, thin and flat, with ticks and four medallions
export function astrolabe(q) {
  const B = new Build(), S = [64, 96, 150, 220][q], m = new THREE.Matrix4().makeRotationX(Math.PI / 2);
  B.lathe([[.895, -.012], [.90, -.018], [.995, -.018], [1.0, -.012], [1.0, .012], [.995, .018], [.90, .018], [.895, .012], [.895, -.012]], S, BR, 1, m);
  for (const r of [.905, .990]) for (const z of [-.02, .02]) { const pts = Array.from({ length: S + 1 }, (_, i) => V(Math.sin(i / S * 6.2831853) * r, Math.cos(i / S * 6.2831853) * r, z)); B.tube(pts, pts.map(() => .006), 4, BR, 1, false); }
  for (let i = 0; i < 4; i++) { const a = i / 4 * 6.2831853, t = new THREE.Matrix4().makeTranslation(Math.sin(a) * .95, Math.cos(a) * .95, 0).multiply(m); B.lathe([[.0, .055], [.030, .050], [.034, .042], [.062, .036], [.072, .022], [.072, -.022], [.062, -.036], [.034, -.042], [.030, -.050], [.0, -.055]], 14 + q * 5, BR, 1, t); }
  return B.geometry();
}

// Jellyfish. aC = (t along, side -1..1, angle/id, tag 0 bell / 1 tentacle / 2 oral arm)
export function jelly(seed, q) {
  const r = rng(seed), B = new Build(), S = [24, 36, 56, 72][q], H = [10, 14, 20, 24][q], prof = t => { const a = t * 1.72; return [Math.sin(a) * (1 + .06 * Math.sin(t * 9)), Math.cos(a) * .82 + .1 * t]; };
  for (let layer = 0; layer < 2; layer++) { const k = layer ? .66 : 1, st = B.p.length / 3; for (let i = 0; i <= H; i++) { const t = i / H, [x, y] = prof(t), [x1, y1] = prof(t + .01), l = Math.hypot(x1 - x, y1 - y); for (let j = 0; j <= S; j++) { const a = j / S * 6.2831853, s = Math.sin(a), c = Math.cos(a), sc = 1 + (layer ? 0 : .045 * Math.cos(a * 16) * t * t * t); B.v(V(s * x * k * sc, y * k - layer * .06, c * x * k * sc), V(s * -(y1 - y) / l, (x1 - x) / l, c * -(y1 - y) / l), [t, layer, a], 0); } } for (let i = 0; i < H; i++)for (let j = 0; j < S; j++) { const a = st + i * (S + 1) + j; B.i.push(a, a + S + 1, a + S + 2, a, a + S + 2, a + 1); } }
  const strip = (x, z, L, w, tag, n, id) => { const st = B.p.length / 3; for (let i = 0; i <= n; i++) { const t = i / n; for (const s of [-1, 1]) B.v(V(x, tag === 1 ? -.02 : .25, z), V(w, L, 0), [t, s, id], tag); } for (let i = 0; i < n; i++) { const a = st + i * 2; B.i.push(a, a + 1, a + 3, a, a + 3, a + 2); } };
  const nt = [12, 20, 32, 40][q]; for (let i = 0; i < nt; i++) { const a = i / nt * 6.2831853 + r() * .1; strip(Math.sin(a) * .97, Math.cos(a) * .97, 2.6 + 2.6 * r(), .014 + .012 * r(), 1, [14, 22, 34, 44][q], r()); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.2831853; strip(Math.sin(a) * .20, Math.cos(a) * .20, 1.9 + 1.3 * r(), .15 + .06 * r(), 2, [14, 22, 34, 44][q], r()); }
  return B.geometry();
}
// Drifting weed: ribbons radiating from a float. aC = (t, side, id, tag)
export function weed(seed, q) { const r = rng(seed), B = new Build(), n = [9, 14, 20, 26][q], m = [10, 14, 20, 26][q]; for (let k = 0; k < n; k++) { const a = k / n * 6.2831853 + r() * .4, st = B.p.length / 3, L = .7 + .9 * r(), w = .035 + .035 * r(); for (let i = 0; i <= m; i++) for (const s of [-1, 1]) B.v(V(Math.cos(a) * .06, Math.sin(a) * .06, (r() - .5) * .02), V(a, L, w), [i / m, s, k / n + .001], 0); for (let i = 0; i < m; i++) { const j = st + i * 2; B.i.push(j, j + 1, j + 3, j, j + 3, j + 2); } } return B.geometry(); }
// Unit hexagonal column (radius 1, top at z=0, goes down to z=-1). aC = (edge 0..1, depth 0..1, corner angle, tag 1 = cap)
export function hexColumn() { const B = new Build(), at = (a, r, z) => V(Math.cos(a) * r, Math.sin(a) * r, z); for (let k = 0; k < 6; k++) { const a = k / 6 * 6.2831853, b = (k + 1) / 6 * 6.2831853, m = (a + b) / 2, nm = V(Math.cos(m), Math.sin(m), 0), nb = V(Math.cos(m) * .7, Math.sin(m) * .7, .714), z = V(0, 0, 1); let i = B.v(V(0, 0, 0), z, [0, 0, m], 1); B.v(at(a, .88, 0), z, [.9, 0, a], 1); B.v(at(b, .88, 0), z, [.9, 0, b], 1); B.i.push(i, i + 1, i + 2); i = B.v(at(a, .88, 0), nb, [.9, 0, a], 1); B.v(at(a, .97, -.012), nb, [1, 0, a], .5); B.v(at(b, .97, -.012), nb, [1, 0, b], .5); B.v(at(b, .88, 0), nb, [.9, 0, b], 1); B.i.push(i, i + 1, i + 2, i, i + 2, i + 3); i = B.v(at(a, .97, -.012), nm, [-1, 0, a], 0); B.v(at(a, .97, -1), nm, [-1, 1, a], 0); B.v(at(b, .97, -1), nm, [1, 1, b], 0); B.v(at(b, .97, -.012), nm, [1, 0, b], 0); B.i.push(i, i + 1, i + 2, i, i + 2, i + 3); } return B.geometry(); }
