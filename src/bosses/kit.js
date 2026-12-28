// Procedural modelling kit + "uber" surface material shared by the ship and all bosses.
// Everything about a surface (colour, metalness, roughness, glow, iridescence, detail type, AO, baked glow light) lives in vertex
// attributes, so one whole animated part is a single draw call.
import * as THREE from 'three';

// ---------------------------------------------------------------- maths
export const TAU = Math.PI * 2;
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const lerp = (a, b, k) => a + (b - a) * k;
export const sstep = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const damp = (a, b, l, dt) => a + (b - a) * (1 - Math.exp(-l * dt));
export function rng(seed) { let s = seed >>> 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const h3 = (x, y, z) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647 ^ 0x5bd1e995) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
export function noise(x, y, z) { // value noise -1..1
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); x -= X; y -= Y; z -= Z;
  const u = x * x * (3 - 2 * x), v = y * y * (3 - 2 * y), w = z * z * (3 - 2 * z), L = lerp;
  return 2 * L(L(L(h3(X, Y, Z), h3(X + 1, Y, Z), u), L(h3(X, Y + 1, Z), h3(X + 1, Y + 1, Z), u), v), L(L(h3(X, Y, Z + 1), h3(X + 1, Y, Z + 1), u), L(h3(X, Y + 1, Z + 1), h3(X + 1, Y + 1, Z + 1), u), v), w) - 1;
}
export const fbm = (x, y, z, o = 3) => { let a = .5, s = 0; for (let i = 0; i < o; i++) { s += a * noise(x, y, z); x = x * 2.03 + 7.1; y = y * 2.03 + 3.7; z = z * 2.03 + 1.3; a *= .5; } return s; };
// Catmull-Rom through points [[x,y,z],...] -> f(s, out)
export function spline(P) {
  const n = P.length - 1, d = P[0].length;
  return (s, o = []) => {
    const x = clamp(s) * n, i = Math.min(n - 1, Math.floor(x)), t = x - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], e = P[Math.min(n, i + 2)];
    for (let k = 0; k < d; k++) o[k] = .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + e[k]) * t * t * t);
    return o;
  };
}
// 1D curve from [[x,y],...] sorted by x, monotone smooth
export function curve1(P) { return x => { if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) { const a = P[i - 1], b = P[i], p0 = P[i - 2] || a, p3 = P[i + 1] || b, h = b[0] - a[0], t = (x - a[0]) / h, m0 = i > 1 ? (b[1] - p0[1]) / (b[0] - p0[0]) * h : (b[1] - a[1]), m1 = i < P.length - 1 ? (p3[1] - a[1]) / (p3[0] - a[0]) * h : (b[1] - a[1]), t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * a[1] + (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) * b[1] + (t3 - t2) * m1; } return P[P.length - 1][1]; }; }

// ---------------------------------------------------------------- surface presets
const _c = new THREE.Color();
export const rgb = h => { if (Array.isArray(h)) return h; _c.setHex(h); return [_c.r, _c.g, _c.b]; };
// detail types: 0 smooth, 1 enamel, 2 brass, 3 skin, 4 chitin, 5 basalt/crust, 6 organ (emissive cells), 7 glass, 8 wood
export function mat(c, o = {}) { return { c: rgb(c), m: o.m ?? 0, r: o.r ?? .5, e: o.e ?? 0, ir: o.ir ?? 0, d: o.d ?? 0, w: o.w ?? 0, ph: o.ph ?? 0, g: o.g ?? 0 }; }
export function mixM(a, b, k, o = { c: [0, 0, 0] }) { k = clamp(k); for (let i = 0; i < 3; i++) o.c[i] = lerp(a.c[i], b.c[i], k); o.m = lerp(a.m, b.m, k); o.r = lerp(a.r, b.r, k); o.e = lerp(a.e, b.e, k); o.ir = lerp(a.ir, b.ir, k); o.w = lerp(a.w, b.w, k); o.ph = lerp(a.ph, b.ph, k); const s = k > .5 ? b : a; o.d = s.d; o.g = s.g; return o; }
export const tint = (M, o) => ({ ...M, ...o, c: o.c !== undefined ? rgb(o.c) : M.c });

// ---------------------------------------------------------------- geometry accumulator
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), _v = V(), _w = V(), _u = V(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion();
export class Geo {
  constructor() { this.p = []; this.n = []; this.c = []; this.s = []; this.f = []; this.t = []; this.i = []; this.M = new THREE.Matrix4(); this.st = []; }
  get nv() { return this.p.length / 3; }
  get tris() { return this.i.length / 3; }
  push() { this.st.push(this.M.clone()); return this; } pop() { this.M = this.st.pop(); return this; }
  tr(x, y, z) { this.M.multiply(_m.makeTranslation(x, y, z)); return this; }
  rx(a) { this.M.multiply(_m.makeRotationX(a)); return this; } ry(a) { this.M.multiply(_m.makeRotationY(a)); return this; } rz(a) { this.M.multiply(_m.makeRotationZ(a)); return this; }
  sc(x, y = x, z = x) { this.M.multiply(_m.makeScale(x, y, z)); return this; }
  // orient local +Z along dir at point p
  aim(p, d) { this.tr(p[0], p[1], p[2]); _v.set(d[0], d[1], d[2]).normalize(); _q.setFromUnitVectors(_w.set(0, 0, 1), _v); this.M.multiply(_m.makeRotationFromQuaternion(_q)); return this; }
  do(fn) { this.push(); fn(this); return this.pop(); }
  _vert(x, y, z, nx, ny, nz, M, u, v) {
    this.p.push(x, y, z); this.n.push(nx, ny, nz); this.c.push(M.c[0], M.c[1], M.c[2]); this.s.push(M.m, M.r, M.e, M.ir); this.f.push(M.d, M.w, M.ph, M.g); this.t.push(u, v);
  }
  // parametric grid. fn(u,v,out[3]). opts: cu/cv closed in u/v, up:[x,y,z] normal hint (default: away from centroid), flip, us/vs explicit parameter arrays, uvs [su,sv]
  surf(nu, nv, fn, M, o = {}) {
    const us = o.us, vs = o.vs; if (us) nu = us.length - 1; if (vs) nv = vs.length - 1;
    const W = nv + 1, N = (nu + 1) * W, P = new Float32Array(N * 3), Q = new Float32Array(N * 3), out = [0, 0, 0]; let cx = 0, cy = 0, cz = 0;
    for (let i = 0, k = 0; i <= nu; i++) for (let j = 0; j <= nv; j++, k += 3) { fn(us ? us[i] : i / nu, vs ? vs[j] : j / nv, out); P[k] = out[0]; P[k + 1] = out[1]; P[k + 2] = out[2]; cx += out[0]; cy += out[1]; cz += out[2]; }
    cx /= N; cy /= N; cz /= N;
    const tri = (a, b, c) => { a *= 3; b *= 3; c *= 3; const ax = P[b] - P[a], ay = P[b + 1] - P[a + 1], az = P[b + 2] - P[a + 2], bx = P[c] - P[a], by = P[c + 1] - P[a + 1], bz = P[c + 2] - P[a + 2], x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx; Q[a] += x; Q[a + 1] += y; Q[a + 2] += z; Q[b] += x; Q[b + 1] += y; Q[b + 2] += z; Q[c] += x; Q[c + 1] += y; Q[c + 2] += z; };
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * W + j, b = a + 1, c = a + W, d = c + 1; tri(a, c, b); tri(b, c, d); }
    const weld = (a, b) => { a *= 3; b *= 3; for (let k = 0; k < 3; k++) Q[a + k] = Q[b + k] = Q[a + k] + Q[b + k]; };
    if (o.cu) for (let j = 0; j <= nv; j++) weld(j, nu * W + j); if (o.cv) for (let i = 0; i <= nu; i++) weld(i * W, i * W + nv);
    const pole = (get, n) => { const a = get(0) * 3; let sx = 0, sy = 0, sz = 0; for (let j = 0; j <= n; j++) { const b = get(j) * 3; if (Math.abs(P[a] - P[b]) + Math.abs(P[a + 1] - P[b + 1]) + Math.abs(P[a + 2] - P[b + 2]) > 1e-5) return; sx += Q[b]; sy += Q[b + 1]; sz += Q[b + 2]; } for (let j = 0; j <= n; j++) { const b = get(j) * 3; Q[b] = sx; Q[b + 1] = sy; Q[b + 2] = sz; } };
    pole(j => j, nv); pole(j => nu * W + j, nv); pole(i => i * W, nu); pole(i => i * W + nv, nu);
    let sgn = 0; if (o.up) for (let k = 0; k < N * 3; k += 3) sgn += Q[k] * o.up[0] + Q[k + 1] * o.up[1] + Q[k + 2] * o.up[2]; else for (let k = 0; k < N * 3; k += 3) sgn += Q[k] * (P[k] - cx) + Q[k + 1] * (P[k + 1] - cy) + Q[k + 2] * (P[k + 2] - cz);
    let f = sgn < 0 ? -1 : 1; if (o.flip) f = -f; const F = typeof M === 'function', base = this.nv, uv = o.uvs || [1, 1];
    for (let i = 0, k = 0; i <= nu; i++) for (let j = 0; j <= nv; j++, k += 3) { let l = Math.hypot(Q[k], Q[k + 1], Q[k + 2]); if (l < 1e-12) { Q[k] = 0; Q[k + 1] = 0; Q[k + 2] = l = 1; } const u = us ? us[i] : i / nu, v = vs ? vs[j] : j / nv; out[0] = P[k]; out[1] = P[k + 1]; out[2] = P[k + 2]; this._vert(P[k], P[k + 1], P[k + 2], f * Q[k] / l, f * Q[k + 1] / l, f * Q[k + 2] / l, F ? M(u, v, out, i, j) : M, u * uv[0], v * uv[1]); }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = base + i * W + j, b = a + 1, c = a + W, d = c + 1; if (f > 0) this.i.push(a, c, b, b, c, d); else this.i.push(a, b, c, b, d, c); }
    return this._xf(base);
  }
  _xf(base) { // apply the current matrix to vertices added since base
    const e = this.M.elements, id = e[0] === 1 && e[5] === 1 && e[10] === 1 && e[12] === 0 && e[13] === 0 && e[14] === 0 && e[1] === 0 && e[2] === 0 && e[6] === 0; if (id) return this;
    const nm = _nm.getNormalMatrix(this.M), det = this.M.determinant() < 0;
    for (let k = base * 3; k < this.p.length; k += 3) { _v.set(this.p[k], this.p[k + 1], this.p[k + 2]).applyMatrix4(this.M); this.p[k] = _v.x; this.p[k + 1] = _v.y; this.p[k + 2] = _v.z; _v.set(this.n[k], this.n[k + 1], this.n[k + 2]).applyMatrix3(nm).normalize(); this.n[k] = _v.x; this.n[k + 1] = _v.y; this.n[k + 2] = _v.z; }
    if (det) { let k = this.i.length; while (k >= 3 && this.i[k - 1] >= base) { k -= 3; const a = this.i[k + 1]; this.i[k + 1] = this.i[k + 2]; this.i[k + 2] = a; } }
    return this;
  }
  mark() { return [this.nv, this.i.length]; }
  // duplicate everything since mark mirrored in x
  mirror(mk = [0, 0], phAdd = 0) {
    const [a, b] = mk, nv = this.nv, ni = this.i.length, d = nv - a;
    for (let k = a; k < nv; k++) { this.p.push(-this.p[k * 3], this.p[k * 3 + 1], this.p[k * 3 + 2]); this.n.push(-this.n[k * 3], this.n[k * 3 + 1], this.n[k * 3 + 2]); for (let j = 0; j < 3; j++) this.c.push(this.c[k * 3 + j]); for (let j = 0; j < 4; j++) { this.s.push(this.s[k * 4 + j]); this.f.push(this.f[k * 4 + j] + (j === 2 ? phAdd : 0)); } this.t.push(this.t[k * 2], this.t[k * 2 + 1]); }
    for (let k = b; k < ni; k += 3) this.i.push(this.i[k] + d, this.i[k + 2] + d, this.i[k + 1] + d); return this;
  }
  add(g, o = {}) { const base = this.nv; for (const k of ['p', 'n', 'c', 's', 'f', 't']) { const A = this[k], B = g[k]; for (let i = 0; i < B.length; i++) A.push(B[i]); } if (o.ph) for (let i = base; i < this.nv; i++) this.f[i * 4 + 2] += o.ph; for (let i = 0; i < g.i.length; i++) this.i.push(g.i[i] + base); return this._xf(base); }
  // ellipsoid with optional radial displacement disp(nx,ny,nz)->mult ; part: [v0,v1] of polar angle 0..1 (0 = +Z)
  ball(x, y, z, rx, ry, rz, M, nu = 12, nv = 18, disp, part = [0, 1]) {
    return this.do(g => g.tr(x, y, z).surf(nu, nv, (u, v, o) => { const a = lerp(part[0], part[1], u) * Math.PI, b = v * TAU, s = Math.sin(a), X = s * Math.cos(b), Y = s * Math.sin(b), Z = Math.cos(a), k = disp ? disp(X, Y, Z) : 1; o[0] = X * rx * k; o[1] = Y * ry * k; o[2] = Z * rz * k; }, M, { cv: 1, flip: 0 }));
  }
  // profile [[r,z],...] revolved about Z; edges sharper than ~35 deg are split. An entry [r,z,M] switches the surface from that point on.
  lathe(prof, nv, M, o = {}) {
    let run = [prof[0]], cur = prof[0][2] || M; const arc = o.arc || 1, a0 = o.a0 || 0, rf = o.rf, flush = m => { if (run.length < 2) return; const R = run, l = R.length - 1; const mids = R[Math.floor(l / 2)]; this.surf(l, nv, (u, v, q) => { const e = R[Math.round(u * l)], a = a0 + v * TAU * arc, r = rf ? rf(e[0], v, e[1]) : e[0]; q[0] = r * Math.cos(a); q[1] = r * Math.sin(a); q[2] = e[1]; }, m, { cv: arc === 1, up: [0, 0, 1], keep: 1, _lat: 1 }); this._fixLathe(l, nv); };
    for (let i = 1; i < prof.length; i++) {
      run.push(prof[i]); const n = prof[i + 1]; if (!n) break; const p = prof[i - 1], a = Math.atan2(prof[i][1] - p[1], prof[i][0] - p[0]), b = Math.atan2(n[1] - prof[i][1], n[0] - prof[i][0]); let d = Math.abs(a - b); if (d > Math.PI) d = TAU - d;
      if (d > .62 || prof[i][2]) { flush(cur); run = [prof[i]]; if (prof[i][2]) cur = prof[i][2]; }
    }
    flush(cur); return this;
  }
  _fixLathe(l, nv) { // orient by profile direction: outward = right-hand side of the profile travelling direction (r,z) -> (dz,-dr)
    const cnt = (l + 1) * (nv + 1), b = this.nv - cnt, W = nv + 1; // compare normals in local space: recompute from the positions of row 0..1
    let s = 0; const P = this.p, N = this.n; _v.set(0, 0, 0).applyMatrix4(this.M); const ax = V(0, 0, 1).transformDirection(this.M);
    for (let i = 0; i < l; i++) { const a = (b + i * W) * 3, c = (b + (i + 1) * W) * 3; const ex = P[a] - _v.x, ey = P[a + 1] - _v.y, ez = P[a + 2] - _v.z, fx = P[c] - _v.x, fy = P[c + 1] - _v.y, fz = P[c + 2] - _v.z, za = ex * ax.x + ey * ax.y + ez * ax.z, zc = fx * ax.x + fy * ax.y + fz * ax.z; let rx = ex - ax.x * za, ry = ey - ax.y * za, rz = ez - ax.z * za, l2 = Math.hypot(rx, ry, rz), qx = fx - ax.x * zc, qy = fy - ax.y * zc, qz = fz - ax.z * zc, l3 = Math.hypot(qx, qy, qz); if (l2 < 1e-6) { rx = qx; ry = qy; rz = qz; } const L = Math.max(l2, l3) || 1; const lr = Math.hypot(rx, ry, rz) || 1, dr = l3 - l2, dz = zc - za; const ox = rx / lr * dz - ax.x * dr, oy = ry / lr * dz - ax.y * dr, oz = rz / lr * dz - ax.z * dr; const k = l2 > l3 ? a : c; s += (N[k] * ox + N[k + 1] * oy + N[k + 2] * oz) * L; }
    if (s < 0) { for (let k = b * 3; k < P.length; k++) N[k] = -N[k]; let k = this.i.length; while (k >= 3 && this.i[k - 1] >= b) { k -= 3; const t = this.i[k + 1]; this.i[k + 1] = this.i[k + 2]; this.i[k + 2] = t; } }
  }
  // tube along f(s,out) with radius r(s) or number. shape(theta,s)->radius multiplier; flat = [a,b] cross-section scale along frame normal/binormal
  tube(f, r, nu, nv, M, o = {}) {
    const R = typeof r === 'function' ? r : () => r, pts = [], T = [], N = [], B = []; for (let i = 0; i <= nu; i++) pts.push(V(...f(i / nu, [])));
    for (let i = 0; i <= nu; i++) T.push(V().subVectors(pts[Math.min(nu, i + 1)], pts[Math.max(0, i - 1)]).normalize()); if (o.closed) { T[0].subVectors(pts[1], pts[nu - 1]).normalize(); T[nu].copy(T[0]); }
    const n0 = o.nrm ? V(...o.nrm) : Math.abs(T[0].z) < .9 ? V(0, 0, 1) : V(1, 0, 0); N[0] = n0.addScaledVector(T[0], -n0.dot(T[0])).normalize(); B[0] = V().crossVectors(T[0], N[0]);
    for (let i = 1; i <= nu; i++) { const n = o.fix ? V(...(o.nrm || [0, 0, 1])) : N[i - 1].clone(); n.addScaledVector(T[i], -n.dot(T[i])).normalize(); N[i] = n; B[i] = V().crossVectors(T[i], n); }
    const sh = o.shape, fa = o.flat ? o.flat[0] : 1, fb = o.flat ? o.flat[1] : 1;
    const cap0 = o.cap !== 0, rows = []; if (cap0) rows.push([0, 0, 0]); for (let i = 0; i <= nu; i++) rows.push([i, 1, i / nu]); if (cap0) rows.push([nu, 0, 1]);
    const L = rows.length - 1, MF = typeof M === 'function' ? (u, v, p, i, j) => M(rows[i][2], v, p) : M;
    const mk = this.nv; this.surf(L, nv, (u, v, q) => { const [i, k, s] = rows[Math.round(u * L)], a = v * TAU, rr = R(s) * k * (sh ? sh(a, s) : 1), c = Math.cos(a) * rr * fa, d = Math.sin(a) * rr * fb, p = pts[i], n = N[i], b = B[i]; q[0] = p.x + n.x * c + b.x * d; q[1] = p.y + n.y * c + b.y * d; q[2] = p.z + n.z * c + b.z * d; }, MF, { cv: 1, up: null, _tube: 1 });
    // orientation: compare a mid-ring normal with the radial direction
    const W = nv + 1, row = Math.floor(L / 2), k = (mk + row * W) * 3, pi = rows[row][0]; let s = 0; _u.copy(pts[pi]).applyMatrix4(this.M); for (let j = 0; j < nv; j++) { const q = k + j * 3; s += this.n[q] * (this.p[q] - _u.x) + this.n[q + 1] * (this.p[q + 1] - _u.y) + this.n[q + 2] * (this.p[q + 2] - _u.z); }
    if (s < 0) { for (let q = mk * 3; q < this.n.length; q++) this.n[q] = -this.n[q]; let e = this.i.length; while (e >= 3 && this.i[e - 1] >= mk) { e -= 3; const t = this.i[e + 1]; this.i[e + 1] = this.i[e + 2]; this.i[e + 2] = t; } }
    // s along the tube in uv.x
    for (let i = 0; i <= L; i++) for (let j = 0; j <= nv; j++) this.t[(mk + i * W + j) * 2] = rows[i][2];
    return this;
  }
  // tapered curved spike from p0 to p1, bent by bow (vector)
  spike(p0, p1, r, M, o = {}) { const b = o.bow || [0, 0, 0], n = o.n || 6; return this.tube((s, q) => { const k = 4 * s * (1 - s); for (let i = 0; i < 3; i++) q[i] = lerp(p0[i], p1[i], s) + b[i] * k; return q; }, s => r * Math.pow(1 - s, o.pow || .8) + (o.tip || .004), n, o.nv || 6, M, o); }
  // Raised plate over a parametric base surface: real panel lines. h thickness, b bevel in param units, k corner rounding 0..1, E edge surface
  patch(fn, u0, u1, v0, v1, o) {
    const nu = o.nu || 6, nv = o.nv || 6, h = o.h ?? .05, bu = (o.b ?? .08) , bv = (o.bv ?? o.b ?? .08), k = o.k || 0, a = [0, 0, 0], b = [0, 0, 0], c = [0, 0, 0]; let sgn = 1; { const s = (u0 + u1) / 2, t = (v0 + v1) / 2, es = (u1 - u0) * 1e-2, et = (v1 - v0) * 1e-2; fn(s, t, a); fn(s + es, t, b); fn(s, t + et, c); const x1 = (b[0] - a[0]) * Math.sign(es), y1 = (b[1] - a[1]) * Math.sign(es), z1 = (b[2] - a[2]) * Math.sign(es), x2 = c[0] - a[0], y2 = c[1] - a[1], z2 = c[2] - a[2], C = o.ctr, r = o.up || (C ? [a[0] - C[0], a[1] - C[1], a[2] - C[2]] : [a[0], 0, a[2]]); if (((y1 * z2 - z1 * y2) * r[0] + (z1 * x2 - x1 * z2) * r[1] + (x1 * y2 - y1 * x2) * r[2]) * Math.sign(et * es) * Math.sign(es) < 0) sgn = -1; if (o.neg) sgn = -sgn; }
    const lt = o.lite, ax = (n, b) => { const r = lt ? [[0, -.3], [b * .12, .72], [b, 1]] : [[0, -.35], [0, .55], [b * .35, .9], [b, 1]]; for (let i = 1; i < n; i++) r.push([lerp(b, 1 - b, i / n), 1]); lt ? r.push([1 - b, 1], [1 - b * .12, .72], [1, -.3]) : r.push([1 - b, 1], [1 - b * .35, .9], [1, .55], [1, -.35]); return r; };
    const U = ax(nu, bu), W = ax(nv, bv), M = o.M, E = o.E || M, w = o.warp; const F = typeof M === 'function';
    const mp = (x, y, q) => { let X = x * 2 - 1, Y = y * 2 - 1; if (k) { const X2 = X * lerp(1, Math.sqrt(1 - Y * Y / 2), k), Y2 = Y * lerp(1, Math.sqrt(1 - X * X / 2), k); X = X2; Y = Y2; } let s = lerp(u0, u1, X * .5 + .5), t = lerp(v0, v1, Y * .5 + .5); if (w) { const r = w(X * .5 + .5, Y * .5 + .5, s, t); s = r[0]; t = r[1]; } fn(s, t, q); return q; };
    const e = 1e-3, hf = typeof h === 'function' ? h : () => h;
    return this.surf(U.length - 1, W.length - 1, (x, y, q) => {
      const p = U[Math.round(x * (U.length - 1))], r = W[Math.round(y * (W.length - 1))], X = p[0], Y = r[0], H = Math.min(p[1], r[1]) * hf(X, Y); mp(X, Y, a); mp(X < .5 ? X + e : X - e, Y, b); mp(X, Y < .5 ? Y + e : Y - e, c); const si = (X < .5 ? 1 : -1) * (Y < .5 ? 1 : -1) * sgn;
      const x1 = b[0] - a[0], y1 = b[1] - a[1], z1 = b[2] - a[2], x2 = c[0] - a[0], y2 = c[1] - a[1], z2 = c[2] - a[2]; let nx = (y1 * z2 - z1 * y2) * si, ny = (z1 * x2 - x1 * z2) * si, nz = (x1 * y2 - y1 * x2) * si; const l = Math.hypot(nx, ny, nz) || 1; q[0] = a[0] + nx / l * H; q[1] = a[1] + ny / l * H; q[2] = a[2] + nz / l * H;
    }, (u, v, p, i, j) => { const d = Math.min(U[i][1], W[j][1]); return d < .95 ? E : F ? M(U[i][0], W[j][0], p) : M; }, { up: o.up || (() => { const s = (u0 + u1) / 2, t = (v0 + v1) / 2; fn(s, t, a); const C = o.ctr; return C ? [a[0] - C[0], a[1] - C[1], a[2] - C[2]] : [a[0], 0, a[2]]; })(), flip: o.flip });
  }
  // bevelled extrusion of a 2D outline [[x,y]..] (CCW) along +Z from 0 to d. holes: array of outlines
  ext(P, d, b, M, o = {}) {
    const fix = (q, ccw) => (THREE.ShapeUtils.area(q.map(a => new THREE.Vector2(a[0], a[1]))) > 0) === ccw ? q : q.slice().reverse(); P = fix(P, true); const H = (o.holes || []).map(h => fix(h, false)), E = o.E || M, base = this.nv;
    const inset = (q, k) => q.map((a, i) => { const p = q[(i + q.length - 1) % q.length], n = q[(i + 1) % q.length]; let ax = a[0] - p[0], ay = a[1] - p[1], bx = n[0] - a[0], by = n[1] - a[1], la = Math.hypot(ax, ay) || 1, lb = Math.hypot(bx, by) || 1; ax /= la; ay /= la; bx /= lb; by /= lb; let nx = -(ay + by), ny = ax + bx, l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; const cs = Math.max(.35, -ay * nx + ax * ny); return [a[0] + nx * k / cs, a[1] + ny * k / cs]; });
    const rings = [P, ...H], ins = rings.map(q => inset(q, b)); const all = [].concat(...ins), F = THREE.ShapeUtils.triangulateShape(ins[0].map(a => new THREE.Vector2(...a)), ins.slice(1).map(q => q.map(a => new THREE.Vector2(...a)))); const s = o.uv || 1;
    const face = (z, nz) => { const k = this.nv; for (const a of all) this._vert(a[0], a[1], z, 0, 0, nz, typeof M === 'function' ? M(a[0], a[1], z) : M, a[0] * s, a[1] * s); for (const t of F) nz > 0 ? this.i.push(k + t[0], k + t[1], k + t[2]) : this.i.push(k + t[0], k + t[2], k + t[1]); }; face(d, 1); if (o.back) face(0, -1);
    const lv = o.back ? [[0, 1], [b, 0], [d - b, 0], [d, 1]] : [[0, 0], [d - b, 0], [d, 1]];
    rings.forEach((q, ri) => { const I = ins[ri], n = q.length; for (let i = 0; i < n; i++) { const j = (i + 1) % n; let ex = q[j][0] - q[i][0], ey = q[j][1] - q[i][1]; const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l; const sm = (i0, i1, dir) => { let fx = q[i1][0] - q[i0][0], fy = q[i1][1] - q[i0][1]; const m = Math.hypot(fx, fy) || 1; fx /= m; fy /= m; if (fx * ex + fy * ey < .8) return [ey, -ex]; const x = ey + fy, y = -(ex + fx), r = Math.hypot(x, y); return [x / r, y / r]; }; const nA = sm((i + n - 1) % n, i), nB = sm(j, (j + 1) % n);
      for (let k = 0; k < lv.length - 1; k++) { const [z0, a0] = lv[k], [z1, a1] = lv[k + 1], bev = a0 !== a1, nz = bev ? (a1 ? .7 : -.7) : 0, f = bev ? .71 : 1, c = this.nv, g = (r, z, N) => this._vert(r[0], r[1], z, N[0] * f, N[1] * f, nz, E, 0, 0); g(a0 ? I[i] : q[i], z0, nA); g(a0 ? I[j] : q[j], z0, nB); g(a1 ? I[i] : q[i], z1, nA); g(a1 ? I[j] : q[j], z1, nB); this.i.push(c, c + 1, c + 2, c + 1, c + 3, c + 2); } } });
    return this._xf(base);
  }
  box(w, h, d, b, M, o = {}) { const x = w / 2, y = h / 2; return this.ext([[-x, -y], [x, -y], [x, y], [-x, y]], d, b, M, o); }
  // ring with a closed cross-section [[r,z]...] CCW in (r,z)
  ring(sec, nv, M, o = {}) { const s = [...sec, sec[0]]; return this.lathe(s, nv, M, o); }
  torus(R, r, nu, nv, M, o = {}) { const a = (o.arc || 1) * TAU, z = o.a0 || 0; return this.tube((s, q) => { q[0] = Math.cos(z + s * a) * R; q[1] = Math.sin(z + s * a) * R; q[2] = 0; return q; }, r, nu, nv, M, { closed: !o.arc, cap: o.arc ? 1 : 0, fix: 1, ...o }); }
  build() {
    const g = new THREE.BufferGeometry(), n = this.nv, A = (k, a, s) => g.setAttribute(k, new THREE.BufferAttribute(a instanceof Float32Array ? a : new Float32Array(a), s)); A('position', this.p, 3); A('normal', this.n, 3);
    const col = new Float32Array(n * 4); for (let i = 0; i < n; i++) { col[i * 4] = this.c[i * 3]; col[i * 4 + 1] = this.c[i * 3 + 1]; col[i * 4 + 2] = this.c[i * 3 + 2]; col[i * 4 + 3] = this.ao ? this.ao[i] : 1; } A('aCol', col, 4); A('aSurf', this.s, 4); A('aFx', this.f, 4); A('aUv', this.t, 2); A('aGlow', this.gl || new Float32Array(n * 3), 3);
    g.setIndex(n > 65535 ? new THREE.BufferAttribute(new Uint32Array(this.i), 1) : new THREE.BufferAttribute(new Uint16Array(this.i), 1)); g.computeBoundingSphere(); g.boundingSphere.radius *= 1.35; return g;
  }
}
const _nm = new THREE.Matrix3();

// ---------------------------------------------------------------- AO + local glow bake across several Geos: list of {g, m?:Matrix4, skip?}
export function bake(list, { res = 52, strength = 1, glow = 1, emitters = 90 } = {}) {
  const min = V(1e9, 1e9, 1e9), max = V(-1e9, -1e9, -1e9), I = new THREE.Matrix4(), WP = [];
  for (const L of list) { const m = L.m || I, n = L.g.nv, P = new Float32Array(n * 3), N = new Float32Array(n * 3), nm = new THREE.Matrix3().getNormalMatrix(m); for (let i = 0; i < n; i++) { _v.set(L.g.p[i * 3], L.g.p[i * 3 + 1], L.g.p[i * 3 + 2]).applyMatrix4(m); P[i * 3] = _v.x; P[i * 3 + 1] = _v.y; P[i * 3 + 2] = _v.z; min.min(_v); max.max(_v); _v.set(L.g.n[i * 3], L.g.n[i * 3 + 1], L.g.n[i * 3 + 2]).applyMatrix3(nm).normalize(); N[i * 3] = _v.x; N[i * 3 + 1] = _v.y; N[i * 3 + 2] = _v.z; } WP.push([P, N]); }
  const sz = V().subVectors(max, min), cs = Math.max(sz.x, sz.y, sz.z) / res; min.subScalar(cs * 2); const X = Math.ceil(sz.x / cs) + 5, Y = Math.ceil(sz.y / cs) + 5, Z = Math.ceil(sz.z / cs) + 5, D = new Float32Array(X * Y * Z), em = new Map(), inv = 1 / cs;
  list.forEach((L, li) => { if (L.skip) return; const P = WP[li][0], I = L.g.i, S = L.g.s, C = L.g.c; for (let k = 0; k < I.length; k += 3) { const a = I[k] * 3, b = I[k + 1] * 3, c = I[k + 2] * 3, abx = P[b] - P[a], aby = P[b + 1] - P[a + 1], abz = P[b + 2] - P[a + 2], acx = P[c] - P[a], acy = P[c + 1] - P[a + 1], acz = P[c + 2] - P[a + 2], ar = .5 * Math.hypot(aby * acz - abz * acy, abz * acx - abx * acz, abx * acy - aby * acx); if (!(ar > 0)) continue; const n = Math.min(24, Math.ceil(ar * inv * inv * 1.5)), w = ar / n * inv * inv; for (let s = 0; s < n; s++) { let r = (s * .618034 + .31) % 1, q = (s + .5) / n; if (r + q > 1) { r = 1 - r; q = 1 - q; } const x = (P[a] + abx * r + acx * q - min.x) * inv | 0, y = (P[a + 1] + aby * r + acy * q - min.y) * inv | 0, z = (P[a + 2] + abz * r + acz * q - min.z) * inv | 0; D[(z * Y + y) * X + x] += w; }
    const v = I[k], e = S[v * 4 + 2]; if (e > .05 && glow) { const cx = P[a] + (abx + acx) / 3, cy = P[a + 1] + (aby + acy) / 3, cz = P[a + 2] + (abz + acz) / 3, g = cs * 2.2, key = `${cx / g | 0},${cy / g | 0},${cz / g | 0}`; let E = em.get(key); if (!E) em.set(key, E = [0, 0, 0, 0, 0, 0, 0]); const f = ar * Math.min(e, 4); E[0] += cx * f; E[1] += cy * f; E[2] += cz * f; E[3] += f; E[4] += f * C[v * 3]; E[5] += f * C[v * 3 + 1]; E[6] += f * C[v * 3 + 2]; } } });
  for (let i = 0; i < D.length; i++) D[i] = Math.min(1, D[i] * .8);
  const smp = (x, y, z) => { x = (x - min.x) * inv - .5; y = (y - min.y) * inv - .5; z = (z - min.z) * inv - .5; if (x < 0 || y < 0 || z < 0 || x >= X - 1 || y >= Y - 1 || z >= Z - 1) return 0; const i = x | 0, j = y | 0, k = z | 0; x -= i; y -= j; z -= k; const o = (k * Y + j) * X + i, XY = X * Y; return ((D[o] * (1 - x) + D[o + 1] * x) * (1 - y) + (D[o + X] * (1 - x) + D[o + X + 1] * x) * y) * (1 - z) + ((D[o + XY] * (1 - x) + D[o + XY + 1] * x) * (1 - y) + (D[o + XY + X] * (1 - x) + D[o + XY + X + 1] * x) * y) * z; };
  let E = [...em.values()].map(e => [e[0] / e[3], e[1] / e[3], e[2] / e[3], e[4], e[5], e[6], e[3]]).sort((a, b) => b[6] - a[6]); E = E.slice(0, emitters);
  const dirs = [[0, 0, 1, 1], [.75, 0, .66, .7], [-.37, .65, .66, .7], [-.37, -.65, .66, .7]], dist = [1.7, 3.2, 6], wt = [.5, .32, .22];
  list.forEach((L, li) => { if (L.skip) return; const [P, N] = WP[li], n = L.g.nv, ao = L.g.ao = new Float32Array(n), gl = L.g.gl = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const k = i * 3, px = P[k], py = P[k + 1], pz = P[k + 2], nx = N[k], ny = N[k + 1], nz = N[k + 2]; let tx, ty, tz; if (Math.abs(nz) < .8) { const l = Math.hypot(nx, ny); tx = -ny / l; ty = nx / l; tz = 0; } else { const l = Math.hypot(ny, nz); tx = 0; ty = -nz / l; tz = ny / l; } const bx = ny * tz - nz * ty, by = nz * tx - nx * tz, bz = nx * ty - ny * tx; let o = 0, W = 0; for (const d of dirs) { const dx = nx * d[2] + tx * d[0] + bx * d[1], dy = ny * d[2] + ty * d[0] + by * d[1], dz = nz * d[2] + tz * d[0] + bz * d[1]; let s = 0; for (let q = 0; q < 3; q++) { const r = dist[q] * cs; s += wt[q] * smp(px + dx * r, py + dy * r, pz + dz * r); } o += Math.min(1, s * 1.5) * d[3]; W += d[3]; } ao[i] = clamp(1 - strength * o / W * .95, .06, 1); if (glow) { let r = 0, g = 0, b = 0; for (const e of E) { const lx = e[0] - px, ly = e[1] - py, lz = e[2] - pz, d2 = lx * lx + ly * ly + lz * lz, dt = (nx * lx + ny * ly + nz * lz) / Math.sqrt(d2 + 1e-6); if (dt < -.25) continue; const f = (dt * .8 + .2) / (d2 + cs * cs * 2.5); r += e[3] * f; g += e[4] * f; b += e[5] * f; } gl[k] = Math.min(4, r * glow * .32); gl[k + 1] = Math.min(4, g * glow * .32); gl[k + 2] = Math.min(4, b * glow * .32); } } });
}

// ---------------------------------------------------------------- tiling detail texture: R fbm, G crack distance, B pores, A fine grain
let _nt = null, _nr = 0;
export function noiseTexture(size = 512) {
  _nr++; if (_nt) return _nt; const S = size, d = new Uint8Array(S * S * 4), R = rng(77), cells = (n) => { const a = new Float32Array(n * n * 2); for (let i = 0; i < a.length; i++) a[i] = R(); return a; }, lat = n => { const a = new Float32Array(n * n); for (let i = 0; i < a.length; i++) a[i] = R(); return a; };
  const Ls = [4, 8, 16, 32, 64, 128].map(n => [n, lat(n)]), vn = (l, x, y) => { const n = l[0], a = l[1]; x *= n; y *= n; const X = Math.floor(x), Y = Math.floor(y); let u = x - X, v = y - Y; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const x0 = X % n, y0 = (Y % n) * n, x1 = (X + 1) % n, y1 = ((Y + 1) % n) * n; return lerp(lerp(a[y0 + x0], a[y0 + x1], u), lerp(a[y1 + x0], a[y1 + x1], u), v); };
  const c1 = cells(9), c2 = cells(36), vor = (n, c, x, y) => { x *= n; y *= n; const X = Math.floor(x), Y = Math.floor(y); let f1 = 9, f2 = 9; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const q = (((Y + j + n) % n) * n + (X + i + n) % n) * 2, dx = X + i + c[q] - x, dy = Y + j + c[q + 1] - y, e = Math.sqrt(dx * dx + dy * dy); if (e < f1) { f2 = f1; f1 = e; } else if (e < f2) f2 = e; } _f[0] = f1; _f[1] = f2; };
  for (let y = 0, k = 0; y < S; y++) for (let x = 0; x < S; x++, k += 4) { const u = x / S, v = y / S, a = vn(Ls[0], u, v), b = vn(Ls[1], u, v), c = vn(Ls[2], u, v), e = vn(Ls[3], u, v), f = vn(Ls[4], u, v), g = vn(Ls[5], u, v); d[k] = 255 * clamp((a * .42 + b * .28 + c * .17 + e * .13 - .5) * 1.7 + .5); vor(9, c1, (u + (c - .5) * .035 + (e - .5) * .02 + 1) % 1, (v + (b - .5) * .05 + (e - .5) * .02 + 1) % 1); d[k + 1] = 255 * clamp((_f[1] - _f[0]) * 1.6); vor(36, c2, u, v); d[k + 2] = 255 * clamp(_f[0] * 1.1); d[k + 3] = 255 * clamp((e * .3 + f * .35 + g * .35 - .5) * 1.5 + .5); }
  _nt = new THREE.DataTexture(d, S, S); _nt.wrapS = _nt.wrapT = THREE.RepeatWrapping; _nt.magFilter = THREE.LinearFilter; _nt.minFilter = THREE.LinearMipmapLinearFilter; _nt.generateMipmaps = true; _nt.anisotropy = 4; _nt.needsUpdate = true; return _nt;
}
const _f = [0, 0];
export function releaseNoise() { if (--_nr <= 0 && _nt) { _nt.dispose(); _nt = null; _nr = 0; } }

// ---------------------------------------------------------------- uniforms + uber material
const C = h => new THREE.Color().setHex(h);
export function makeUniforms(o = {}) {
  return { uTime: { value: 0 }, uFlash: { value: 0 }, uCharge: { value: 0 }, uDead: { value: 0 }, uDmg: { value: 0 }, uOpen: { value: 0 }, uGlow: { value: 1 }, uCapt: { value: 0 }, uFade: { value: 1 }, uSway: { value: new THREE.Vector2() }, uAnim: { value: new THREE.Vector4() },
    uGlowCol: { value: C(o.glow ?? 0x44ffe0) }, uCrack: { value: C(o.crack ?? 0xffb060) }, uRim: { value: C(o.rim ?? 0x3a90a8).multiplyScalar(o.rimK ?? .5) }, uIrA: { value: C(o.irA ?? 0x0a3a4a) }, uIrB: { value: C(o.irB ?? 0x1a6a8a) }, uIrC: { value: C(o.irC ?? 0x7a3aa0) }, uNoise: { value: noiseTexture(o.quality >= 2 ? 512 : 256) }, uDS: { value: o.detail ?? .22 } };
}
const VS_HEAD = `
attribute vec4 aCol,aSurf,aFx;attribute vec2 aUv;attribute vec3 aGlow;
varying vec4 vC,vS,vF;varying vec2 vU;varying vec3 vG,vO,vON;
uniform float uTime,uCharge,uDead,uOpen,uDmg;uniform vec2 uSway;uniform vec4 uAnim;
mat2 rot2(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
`;
const FS_HEAD = `
varying vec4 vC,vS,vF;varying vec2 vU;varying vec3 vG,vO,vON;
uniform float uTime,uFlash,uCharge,uDead,uDmg,uOpen,uGlow,uCapt,uFade,uDS;uniform vec3 uGlowCol,uCrack,uRim,uIrA,uIrB,uIrC;uniform vec4 uAnim;uniform sampler2D uNoise;
vec4 tri(vec3 p){
#if QL>0
 vec3 w=abs(vON)+1e-3;w*=w;w*=w;w/=(w.x+w.y+w.z);return texture2D(uNoise,p.yz)*w.x+texture2D(uNoise,p.xz+.37)*w.y+texture2D(uNoise,p.xy+.71)*w.z;
#else
 vec3 w=abs(vON);return w.z>max(w.x,w.y)?texture2D(uNoise,p.xy+.71):w.x>w.y?texture2D(uNoise,p.yz):texture2D(uNoise,p.xz+.37);
#endif
}
vec3 bumpN(vec3 n,float h,float k,vec3 vp,float fd){vec3 sx=dFdx(vp),sy=dFdy(vp);vec3 r1=cross(sy,n),r2=cross(n,sx);float det=dot(sx,r1)*fd;vec2 dh=vec2(dFdx(h),dFdy(h))*k;vec3 g=sign(det)*(dh.x*r1+dh.y*r2);return normalize(abs(det)*n-g+n*1e-9);}
float gCoat;float gA;
`;
const FS_BODY = `
{
 gCoat=1.;vec3 V=normalize(vViewPosition);float ndv=clamp(dot(normal,V),0.,1.);float ao=vC.a;float D=vF.x;
 vec4 N1=tri(vO*uDS);float px=length(fwidth(vO))*uDS*5.;float ff=clamp(1.5-px*50.,0.,1.);
 vec3 base=vC.rgb;float met=vS.x,rgh=vS.y,em=vS.z,ir=vS.w;float bump=0.,h=0.;vec3 ex=vec3(0.);
 if(D>.5&&D<1.5){ // enamel: soft grime in recesses, tiny gloss variation
  base*=mix(vec3(.62,.56,.5),vec3(1.),smoothstep(.12,.75,ao+(N1.a-.5)*.25));base*=.95+.1*N1.r;rgh+=(N1.a-.5)*.14;h=N1.r;bump=.004;gCoat=1.;}
 else if(D>1.5&&D<2.5){ // brass: patina in cavities, bright rubbed edges
  float p=smoothstep(.72,.12,ao+(N1.r-.5)*.35);base=mix(base,base*vec3(.34,.25,.2),p*.75);base*=.94+.12*N1.a;rgh=clamp(rgh+p*.22+(N1.a-.5)*.12,.12,1.);h=N1.a;bump=.0012;gCoat=.15;}
 else if(D>2.5&&D<3.5){ // skin: mottled, porous, wet
  vec4 N2=tri(vO*uDS*2.7+.13);float m=smoothstep(.25,.8,N1.r);base*=mix(.45,1.5,m);h=N1.r*1.5+(-N2.b*.22+N2.r*.5)*ff;bump=.10;rgh=clamp(rgh+(N2.a-.5)*.3,.12,1.);
  float fk=smoothstep(.24,.1,N1.b)*smoothstep(.60,.78,N1.r+(N2.r-.5)*.3);ex+=uGlowCol*fk*1.3*(.6+.4*sin(uTime*1.7+vO.y*1.3+vO.x));gCoat=.38;rgh=max(rgh,.3);}
 else if(D>3.5&&D<4.5){ // chitin / shell: growth ridges, deep gloss
  vec4 N2=tri(vO*uDS*2.1+.4);h=N1.r*.7+N2.r*.22*ff;bump=.045;base*=.7+.6*N1.r;rgh=clamp(rgh+(N2.a-.5)*.2,.2,1.);gCoat=.6;}
 else if(D>4.5&&D<5.5){ // crust with living light in the cracks
  vec4 N2=tri(vO*uDS*2.4+.2);float ck=min(N1.g,N2.g*1.6+.12);h=min(N1.g,.4)*1.6+N1.r*.6+(min(ck,.45)*.6+N2.a*.3)*ff;bump=.15;base*=.55+.8*N1.r;gCoat=0.;
  float hot=smoothstep(.16,.0,N1.g)*smoothstep(.35,.62,N1.r+.18*sin(uTime*.7+vO.x*.6+vO.y*.8));ex+=uGlowCol*(hot*3.2+smoothstep(.34,.0,N1.g)*.25*smoothstep(.3,.7,N1.r))*(1.+uCharge);}
 else if(D>5.5&&D<6.5){ // luminous organ
  vec4 N2=tri(vO*uDS*3.+vec3(0.,uTime*.03,0.));em*=mix(.35,1.5,smoothstep(.75,.1,N2.b))*mix(.65,1.35,ndv);h=-N2.b;bump=.05;gCoat=.8;}
 else if(D>6.5&&D<7.5){ // glass: light gathers inside, sky on the skin
  float q=pow(ndv,1.6);em*=.3+1.2*q;base*=.35+.65*q;gCoat=1.;}
 else if(D>7.5){ // varnished wood
  float g=texture2D(uNoise,vec2(vO.x*2.2,vO.y*.22)*uDS*6.).a;base*=.6+.75*g;rgh+=.15*g;gCoat=.7;}
 if(ir>0.){float x=clamp(1.-ndv+(N1.r-.5)*.55+(vU.x-.5)*.12,0.,1.);vec3 irc=x<.42?mix(uIrA,uIrB,smoothstep(0.,.42,x)):mix(uIrB,uIrC,smoothstep(.42,.9,x));base=mix(base,irc,ir);}
#if QL>0
 if(bump>0.){normal=bumpN(normal,h,bump/uDS*.22,-vViewPosition,faceDirection);vec3 fn=fwidth(normal);rgh=sqrt(rgh*rgh+min(.16,dot(fn,fn)*.35));}
#endif
 // glow channel: 0 steady, 1 breathing wave, 2 wakes with charge, 3 weak point (open)
 float gch=vF.w;float pulse=gch<.5?1.:gch<1.5?.55+.6*pow(.5+.5*sin(uTime*2.2-vU.x*7.+vF.z*6.283),2.):gch<2.5?.25+uCharge*2.2:.35+uOpen*1.3;
 float gl=uGlow*(1.+uCharge*.7);
 totalEmissiveRadiance+=base*em*pulse*gl+ex*gl;
 vec3 bounce=vG*(base*.9+.03)*gl*(gch>2.5?1.:.9+.1*sin(uTime*2.));totalEmissiveRadiance+=bounce*(1.-step(.3,em));
 float fr=pow(1.-ndv,3.2);totalEmissiveRadiance+=uRim*fr*(.25+.75*ao);
 // battle damage: soot, then glowing fractures
 if(uDmg+uDead>.004){float d=clamp(uDmg+uDead*1.4,0.,1.6);float patchy=smoothstep(.72-.5*d,.95-.4*d,N1.r+.15*N1.a);float ck=smoothstep(.13+.09*uDead,.0,N1.g)*patchy;float soot=patchy*min(d,1.)*.7;base=mix(base,base*vec3(.16,.14,.15),soot*(1.-step(.3,em)));rgh=mix(rgh,.75,soot*.6);
  totalEmissiveRadiance*=1.-soot*.35;totalEmissiveRadiance+=uCrack*ck*(1.6+1.2*sin(uTime*9.+N1.r*30.)*d+uDead*3.5);}
 if(uCapt>0.){float lum=dot(base,vec3(.3,.6,.1));base=mix(base,vec3(.28,.08,.42)*(lum*.9+.1),uCapt*.8);totalEmissiveRadiance=mix(totalEmissiveRadiance,totalEmissiveRadiance*vec3(.7,.25,1.2)+vec3(.35,.05,.6)*fr*1.6,uCapt);}
 diffuseColor.rgb=base;metalnessFactor=met;roughnessFactor=clamp(rgh,.05,1.);
 gA=1.;
#ifdef MEMB
 float fr2=pow(1.-ndv,1.7);gA=clamp(vS.w*mix(MEMB,1.,fr2)+em*pulse*.18,0.,1.);
 totalEmissiveRadiance+=uGlowCol*fr2*.22*uGlow;
#endif
 if(uDead>.0){float r=N1.r*.62+.38*clamp(length(vO)/DISR,0.,1.);float th=-.2+1.3*pow(clamp((uDead-.3)/.7,0.,1.),1.3);if(r<th)discard;totalEmissiveRadiance+=uCrack*4.*smoothstep(.07,.0,r-th)*step(.001,uDead);}
 if(uFade<1.){float n=texture2D(uNoise,gl_FragCoord.xy/173.).b;if(n>uFade*1.05)discard;}
}
`;
let _id = 0;
// opts: anim: GLSL body with inout vec3 p, inout vec3 n; memb: base opacity of a translucent membrane; own: per-part uniform overrides; coat
export function surface(U, o = {}) {
  const q = o.quality ?? 2, P = q >= 1 && o.coat !== 0, m = new (P ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial)({ color: 0xffffff, roughness: .5, metalness: 0, side: o.side ?? THREE.FrontSide });
  if (P) { m.clearcoat = o.coat ?? 1; m.clearcoatRoughness = o.coatR ?? .2; } m.envMapIntensity = o.env ?? 1;
  if (o.memb !== undefined) { m.transparent = true; m.depthWrite = false; m.side = o.side ?? THREE.DoubleSide; m.forceSinglePass = true; }
  const u = { ...U, ...(o.own || {}), ...(o.uniforms || {}) }; m.userData.u = u; const anim = o.anim || '', key = 'yk' + q + (P ? 1 : 0) + (o.memb ?? '') + '|' + anim + '|' + (o.head || '') + '|' + (o.frag || '') + (o.disR || 6);
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VS_HEAD + (o.head || '')).replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\nvec3 aP=position;vC=aCol;vS=aSurf;vF=aFx;vU=aUv;vG=aGlow;vO=position;vON=normal;
#ifdef USE_INSTANCING
vO+=vec3(7.3,3.1,5.7)*float(gl_InstanceID);
#endif
{vec3 p=aP;vec3 n=objectNormal;float w=aFx.y,ph=aFx.z;${anim}\n p+=n*uDead*uDead*.14;aP=p;objectNormal=n;}`).replace('#include <begin_vertex>', 'vec3 transformed=aP;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n#define QL ${q}\n#define DISR ${(o.disR || 6).toFixed(1)}\n${o.memb !== undefined ? '#define MEMB ' + o.memb.toFixed(3) : ''}\n` + FS_HEAD).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + FS_BODY + (o.frag || '')).replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat*=gCoat*(.35+.65*vC.a);\n#endif')
      .replace('#include <aomap_fragment>', 'float aoS=mix(vC.a,1.,.15);reflectedLight.indirectDiffuse*=aoS;reflectedLight.indirectSpecular*=aoS*aoS;reflectedLight.directDiffuse*=mix(aoS,1.,.45);reflectedLight.directSpecular*=mix(aoS,1.,.3);\n#ifdef USE_CLEARCOAT\nclearcoatSpecularIndirect*=aoS;\n#endif')
      .replace('#include <opaque_fragment>', 'outgoingLight=mix(max(outgoingLight,vec3(0.)),vec3(1.9,2.,2.1)*(.45+.55*max(0.,normalize(vNormal).z)),uFlash*.75);diffuseColor.a=gA;\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => key; return m;
}

// ---------------------------------------------------------------- energy core: layered plasma sphere (opaque, HDR)
export function coreMaterial(U, a = 0xffd890, b = 0xff7a20, o = {}) {
  return new THREE.ShaderMaterial({ uniforms: { ...U, uA: { value: C(a) }, uB: { value: C(b) }, uK: o.k || { value: 1 }, uF: { value: o.freq ?? 1 } },
    vertexShader: `varying vec3 vN,vP,vV;void main(){vN=normalize(normalMatrix*normal);vP=position;vec4 m=modelViewMatrix*vec4(position,1.);vV=normalize(-m.xyz);gl_Position=projectionMatrix*m;}`,
    fragmentShader: `varying vec3 vN,vP,vV;uniform float uTime,uCharge,uFlash,uOpen,uDead,uK,uF,uFade;uniform vec3 uA,uB;uniform sampler2D uNoise;
void main(){vec3 n=normalize(vN);float d=clamp(dot(n,normalize(vV)),0.,1.);vec3 p=normalize(vP);vec2 uv=vec2(atan(p.y,p.x)*.1592,p.z*.32)*uF;float t=uTime*.05;
float a=texture2D(uNoise,uv*2.+vec2(t,-t*.7)).r,b=texture2D(uNoise,uv*3.+vec2(-t*1.3,t)+a*.35).g,c=texture2D(uNoise,p.xy*.4+a*.15-t).r;float v=smoothstep(.55,.0,b)*.9+c*.6;
vec3 col=mix(uB*.35,uB,smoothstep(.2,.6,v));col=mix(col,uA*1.3,smoothstep(.5,1.1,v*(.5+.8*d)));col+=uA*pow(d,3.)*.9;col+=uB*pow(1.-d,2.5)*1.2;
gl_FragColor=vec4(col*(1.1+uOpen*1.4+uCharge*1.8+uDead*5.)*uK*(.92+.08*sin(uTime*5.))+uFlash*1.5,1.);}` });
}
// soft additive glow / light shaft. mode 'halo' billboards a unit quad
export function haloMaterial(U, color, k = 1, pow = 2.2) {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...U, uC: { value: C(color) }, uH: { value: k }, uP: { value: pow } },
    vertexShader: `varying vec2 q;void main(){q=position.xy;vec4 m=modelViewMatrix*vec4(0.,0.,0.,1.);vec2 s=vec2(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz));m.xy+=position.xy*s;m.z+=.6;gl_Position=projectionMatrix*m;}`,
    fragmentShader: `varying vec2 q;uniform vec3 uC;uniform float uH,uP,uTime,uFade,uDead;void main(){float r=length(q);float a=pow(max(0.,1.-r),uP);gl_FragColor=vec4(uC*a*uH*uFade*(1.-smoothstep(.82,1.,uDead)),1.);}` });
}
export const quad = () => { const g = new THREE.PlaneGeometry(2, 2); g.boundingSphere = new THREE.Sphere(V(), 2); return g; };

// core size over the death progress: swells, then implodes
export const coreDie = d => (1 + d * .7) * (d > .8 ? Math.sqrt(Math.max(0, 1 - (d - .8) / .2)) + 1e-3 : 1);
// ---------------------------------------------------------------- boss scaffolding
export class Rig {
  constructor(o) { this.o = o; this.quality = o.quality ?? 2; this.root = new THREE.Group(); this.U = makeUniforms({ ...o, quality: this.quality }); this.parts = []; this.muzzles = []; this.own = {}; this.geos = []; this.res = []; this.lod = this.quality >= 2 ? 1 : this.quality === 1 ? .78 : .52; this.st = { phase: 0, hp: 1, charge: 0, flash: 0, open: 0, dead: 0, vx: 0, vy: 0 }; }
  n(k) { return Math.max(3, Math.round(k * this.lod)); }
  node(parent, x = 0, y = 0, z = 0) { const n = new THREE.Object3D(); n.position.set(x, y, z); (parent || this.root).add(n); return n; }
  part(name, node, r) { this.parts.push({ name, node, r }); return node; }
  muzzle(name, parent, x, y, z) { const node = this.node(parent, x, y, z); this.muzzles.push({ name, node }); return node; }
  uni(name) { return this.own[name] ||= { uFlash: { value: 0 }, uDmg: { value: 0 }, uDead: { value: 0 }, uGlow: { value: 1 } }; }
  // queue a Geo as mesh under parent; geometry is built after bake()
  mesh(parent, g, material, o = {}) { const m = new THREE.Mesh(undefined, material); m.frustumCulled = false; m.renderOrder = o.order || 0; (parent || this.root).add(m); this.geos.push({ mesh: m, g, skip: o.skip }); return m; }
  finish(o = {}) { this.root.updateMatrixWorld(true); const L = this.geos.map(e => ({ g: e.g, m: e.mesh.matrixWorld.clone(), skip: e.skip, dup: 0 })), seen = new Set(); bake(L.filter(e => !seen.has(e.g) && seen.add(e.g)), { res: this.quality >= 2 ? 60 : 44, ...o }); const B = new Map(); let t = 0; for (const e of this.geos) { if (!B.has(e.g)) B.set(e.g, e.g.build()); const b = B.get(e.g); e.mesh.geometry = b; t += b.index.count / 3; } this.tris = t; this.geos = null; }
  common(t, dt, s) { const S = this.st, U = this.U; for (const k in S) if (s && s[k] !== undefined) S[k] = s[k]; U.uTime.value = t; U.uFlash.value = S.flash; U.uCharge.value = S.charge; U.uDead.value = S.dead; U.uDmg.value = clamp((.92 - S.hp) / .92) * .9; U.uOpen.value = S.open; const flick = S.dead > 0 ? .7 + .5 * Math.sin(t * 31) * Math.sin(t * 17) + S.dead * 1.5 : 1; U.uGlow.value = flick * (1 + S.phase * .18); for (const k in this.own) { const o = this.own[k]; o._f = Math.max(0, (o._f || 0)); o.uFlash.value = Math.max(S.flash, o._pf || 0); o.uDead.value = Math.max(S.dead, o._pd || 0); o.uDmg.value = Math.max(U.uDmg.value * .7, o._pdm || 0); o.uGlow.value = U.uGlow.value; } return S; }
  setPart(name, p = {}) { const o = this.own[name]; if (!o) return null; if (p.flash !== undefined) o._pf = p.flash; if (p.hp !== undefined) o._pdm = clamp(1 - p.hp); if (p.destroyed !== undefined) o._dest = !!p.destroyed; return o; }
  // progress of a destroyed part's own dissolve; call in update
  destroy(name, dt, sp = 1.1) { const o = this.own[name]; o._pd = clamp((o._pd || 0) + (o._dest ? dt * sp : -dt * 3)); return o._pd; }
  api(extra) { return { object3D: this.root, parts: this.parts, muzzles: this.muzzles, radius: this.o.radius || 5.5, tris: this.tris, setPartState: (n, p) => this.setPart(n, p), dispose: () => { this.root.traverse(m => { if (m.geometry) m.geometry.dispose(); if (m.material) (Array.isArray(m.material) ? m.material : [m.material]).forEach(x => x.dispose()); if (m.isInstancedMesh) m.dispose(); }); this.root.removeFromParent(); releaseNoise(); }, ...extra }; }
}
