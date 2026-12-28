// Procedural sculpting kit: parametric surfaces with analytic-quality normals and per-vertex paint.
import * as THREE from 'three';

const _c = new THREE.Color();
/** hex -> linear rgb array, optional HDR gain */
export function C(hex, k = 1) { _c.set(hex); return [_c.r * k, _c.g * k, _c.b * k]; }
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const bump = (x, c, w) => Math.exp(-((x - c) * (x - c)) / (w * w));
export const mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const TAU = Math.PI * 2;
export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/** Catmull-Rom through rows of numbers, component k, u in 0..1 (uniform parameterisation) */
export function cr(P, u, k) {
  const n = P.length - 1, x = clamp(u) * n, i = Math.min(n - 1, Math.floor(x)), t = x - i;
  const g = j => { const r = P[clamp(j, 0, n)]; return r[k] === undefined ? 0 : r[k]; };
  const b = g(i), c = g(i + 1), a = i > 0 ? g(i - 1) : 2 * b - c, d = i < n - 1 ? g(i + 2) : 2 * c - b;
  return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
}
/** piecewise-linear lookup in a list of numbers */
export function ln(R, u) { if (typeof R === 'number') return R; const n = R.length - 1, x = clamp(u) * n, i = Math.min(n - 1, Math.floor(x)); return lerp(R[i], R[i + 1], x - i); }

export class Sculpt {
  constructor(detail = 1) {
    this.d = detail;
    this.pos = []; this.nor = []; this.col = []; this.emi = []; this.mat = []; this.pat = []; this.ani = []; this.idx = [];
  }
  get tris() { return this.idx.length / 3; }
  n(x, min = 3) { return Math.max(min, Math.round(x * this.d)); }

  /** f(u,v,p) writes p.x,p.y,p.z. o: col,emi,rough,metal,irid,ao,pat,amt,us,vs,anim,paint(c,u,v,p,n),mirror,facet,exact,wu(warp u) */
  surf(nu, nv, f, o = {}) {
    if (!o.exact) { nu = this.n(nu, o.minU || 3); nv = this.n(nv, o.minV || 4); }
    const P = { x: 0, y: 0, z: 0 }, A = { x: 0, y: 0, z: 0 }, B = { x: 0, y: 0, z: 0 }, N = { x: 0, y: 0, z: 0 };
    const verts = [], e = 0.0015;
    const nrm = (u, v) => {
      for (let k = 0; k < 4; k++) {
        const uu = lerp(u, 0.5, k * 0.012), vv = lerp(v, 0.5, k * 0.012);
        f(uu + e, vv, A); f(uu - e, vv, B); const ax = A.x - B.x, ay = A.y - B.y, az = A.z - B.z;
        f(uu, vv + e, A); f(uu, vv - e, B); const bx = A.x - B.x, by = A.y - B.y, bz = A.z - B.z;
        N.x = ay * bz - az * by; N.y = az * bx - ax * bz; N.z = ax * by - ay * bx;
        const l = Math.hypot(N.x, N.y, N.z), s = (Math.hypot(ax, ay, az) + 1e-9) * (Math.hypot(bx, by, bz) + 1e-9);
        if (l > s * 0.02 && s > 1e-10) { N.x /= l; N.y /= l; N.z /= l; return; }
      }
      const l = Math.hypot(N.x, N.y, N.z) || 1; N.x /= l; N.y /= l; N.z /= l; if (l === 1) N.z = 1;
    };
    const st = {}, col = o.col || [.1, .1, .12], emi = o.emi || [0, 0, 0], an = o.anim || [0, 0, 0, 0];
    let cx = 0, cy = 0, cz = 0;
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
      const u = o.wu ? o.wu(i / nu) : i / nu, v = o.wv ? o.wv(j / nv) : j / nv;
      f(u, v, P); nrm(u, v);
      st.r = col[0]; st.g = col[1]; st.b = col[2]; st.er = emi[0]; st.eg = emi[1]; st.eb = emi[2];
      st.rough = o.rough ?? .3; st.metal = o.metal ?? 0; st.irid = o.irid ?? .5; st.ao = o.ao ?? 1;
      st.pat = o.pat || 0; st.amt = o.amt ?? 1; st.pu = u * (o.us || 1); st.pv = v * (o.vs || 1);
      st.a0 = an[0]; st.a1 = an[1]; st.a2 = an[2]; st.a3 = an[3];
      if (o.paint) o.paint(st, u, v, P, N);
      cx += P.x; cy += P.y; cz += P.z;
      verts.push([P.x, P.y, P.z, N.x, N.y, N.z, st.r, st.g, st.b, st.er, st.eg, st.eb, st.rough, st.metal, st.irid, st.ao, o.pat || 0, st.amt, st.pu, st.pv, st.a0, st.a1, st.a2, st.a3]);
    }
    const nn = verts.length; cx /= nn; cy /= nn; cz /= nn;
    let T = []; const w = nv + 1;
    const area = (a, b, c) => { const p = verts[a], q = verts[b], r = verts[c], ax = q[0] - p[0], ay = q[1] - p[1], az = q[2] - p[2], bx = r[0] - p[0], by = r[1] - p[1], bz = r[2] - p[2]; return Math.hypot(ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx); };
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const a = i * w + j, b = a + w, c = b + 1, d = a + 1;
      if (area(a, b, c) > 1e-8) T.push(a, b, c);
      if (area(a, c, d) > 1e-8) T.push(a, c, d);
    }
    // outward orientation from the signed volume about the centroid
    let vol = 0;
    for (let i = 0; i < T.length; i += 3) {
      const p = verts[T[i]], q = verts[T[i + 1]], r = verts[T[i + 2]];
      const ax = p[0] - cx, ay = p[1] - cy, az = p[2] - cz, bx = q[0] - cx, by = q[1] - cy, bz = q[2] - cz, dx = r[0] - cx, dy = r[1] - cy, dz = r[2] - cz;
      vol += ax * (by * dz - bz * dy) + ay * (bz * dx - bx * dz) + az * (bx * dy - by * dx);
    }
    let flip = vol < 0; if (o.flip) flip = !flip;
    if (flip) { for (let i = 0; i < T.length; i += 3) { const t = T[i + 1]; T[i + 1] = T[i + 2]; T[i + 2] = t; } for (const q of verts) { q[3] = -q[3]; q[4] = -q[4]; q[5] = -q[5]; } }
    if (o.facet) {
      const nv2 = [], T2 = [];
      for (let i = 0; i < T.length; i += 3) {
        const p = verts[T[i]], q = verts[T[i + 1]], r = verts[T[i + 2]];
        const ax = q[0] - p[0], ay = q[1] - p[1], az = q[2] - p[2], bx = r[0] - p[0], by = r[1] - p[1], bz = r[2] - p[2];
        let x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx; const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
        for (const s of [p, q, r]) { const c = s.slice(); c[3] = x; c[4] = y; c[5] = z; T2.push(nv2.length); nv2.push(c); }
      }
      this._emit(nv2, T2, false); if (o.mirror) this._emit(nv2, T2, true); return this;
    }
    this._emit(verts, T, false);
    if (o.mirror) this._emit(verts, T, true);
    return this;
  }
  _emit(V, T, mir) {
    const b = this.pos.length / 3, s = mir ? -1 : 1;
    for (const q of V) {
      this.pos.push(q[0] * s, q[1], q[2]); this.nor.push(q[3] * s, q[4], q[5]);
      this.col.push(q[6], q[7], q[8]); this.emi.push(q[9], q[10], q[11]);
      this.mat.push(q[12], q[13], q[14], q[15]); this.pat.push(q[16], q[17], q[18], q[19]);
      this.ani.push(q[20], q[21], q[22], q[23]);
    }
    for (let i = 0; i < T.length; i += 3) mir ? this.idx.push(b + T[i], b + T[i + 2], b + T[i + 1]) : this.idx.push(b + T[i], b + T[i + 1], b + T[i + 2]);
  }

  /** animal body along Y: rows [y, halfWidth, top, bottom, zc, xc]; u nose->tail, v around (0=+x, .25=top). o.ex superellipse exponent (<1 boxy) */
  loft(R, nu, nv, o = {}) {
    const ex = o.ex || 1, def = o.def, pw = (x, e) => e === 1 ? x : Math.sign(x) * Math.pow(Math.abs(x), e);
    return this.surf(nu, nv, (u, v, p) => {
      const a = v * TAU, c = pw(Math.cos(a), ex), s = pw(Math.sin(a), ex), w = Math.max(0, cr(R, u, 1));
      p.x = cr(R, u, 5) + w * c; p.y = cr(R, u, 0); p.z = cr(R, u, 4) + Math.max(0, cr(R, u, s > 0 ? 2 : 3)) * s;
      if (def) def(p, u, a);
    }, o);
  }
  /** tube along a Catmull-Rom path. r: number | list | fn(u). o.ref frame reference, o.flat thickness ratio along ref, o.def(p,u,a) */
  tube(P, r, nu, nv, o = {}) {
    const ref = o.ref || [0, 0, 1], fl = o.flat || 1, R = typeof r === 'function' ? r : u => ln(r, u), cap = o.cap ?? .06, cap0 = o.cap0 || 0;
    return this.surf(nu, nv, (u, v, p) => {
      const h = .004, a = clamp(u - h), b = clamp(u + h);
      let tx = cr(P, b, 0) - cr(P, a, 0), ty = cr(P, b, 1) - cr(P, a, 1), tz = cr(P, b, 2) - cr(P, a, 2); let l = Math.hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l;
      let sx = ty * ref[2] - tz * ref[1], sy = tz * ref[0] - tx * ref[2], sz = tx * ref[1] - ty * ref[0]; l = Math.hypot(sx, sy, sz) || 1; sx /= l; sy /= l; sz /= l;
      const ux = sy * tz - sz * ty, uy = sz * tx - sx * tz, uz = sx * ty - sy * tx;
      let q = R(clamp(u)); if (cap && u > 1 - cap) { const k = clamp((u - 1 + cap) / cap); q *= Math.sqrt(1 - k * k); }
      if (cap0 && u < cap0) { const k = clamp(1 - u / cap0); q *= Math.sqrt(1 - k * k); }
      const an = v * TAU, c = Math.cos(an) * q, s = Math.sin(an) * q * fl;
      p.x = cr(P, u, 0) + sx * c + ux * s; p.y = cr(P, u, 1) + sy * c + uy * s; p.z = cr(P, u, 2) + sz * c + uz * s;
      if (o.def) o.def(p, u, an);
    }, o);
  }
  /** ellipsoid; c centre, r radii (u around Y, v pole +Y -> -Y), optional o.rot euler XYZ and o.def(p,u,v) in local unit space */
  ell(c, r, nu, nv, o = {}) {
    const m = new THREE.Matrix4(); if (o.rot) m.makeRotationFromEuler(new THREE.Euler(o.rot[0], o.rot[1], o.rot[2])); const q = m.elements;
    return this.surf(nv, nu, (v, u, p) => {
      const a = u * TAU, b = clamp(v, -.01, 1.01) * Math.PI, s = Math.sin(b);
      p.x = Math.cos(a) * s; p.y = Math.cos(b); p.z = Math.sin(a) * s; if (o.def) o.def(p, u, v);
      const x = p.x * r[0], y = p.y * r[1], z = p.z * r[2];
      p.x = c[0] + q[0] * x + q[4] * y + q[8] * z; p.y = c[1] + q[1] * x + q[5] * y + q[9] * z; p.z = c[2] + q[2] * x + q[6] * y + q[10] * z;
    }, o);
  }
  /** glossy eye: pattern 4 draws iris/pupil from a radial coordinate. emi = iris glow, amt = pupil size (negative = slit) */
  eye(c, d, r, o = {}) {
    let [dx, dy, dz] = d; const l = Math.hypot(dx, dy, dz); dx /= l; dy /= l; dz /= l;
    let sx = dy * 1 - 0, sy = -dx, sz = 0; let k = Math.hypot(sx, sy, sz); if (k < .01) { sx = 1; sy = 0; k = 1; } sx /= k; sy /= k;
    const ux = sy * dz - sz * dy, uy = sz * dx - sx * dz, uz = sx * dy - sy * dx, ext = o.ext || .62;
    return this.surf(o.nr || 7, o.na || 16, (v, u, p) => {
      const b = clamp(v, -.01, 1.01) * Math.PI * ext, a = u * TAU, s = Math.sin(b) * r, C1 = Math.cos(a) * s, S1 = Math.sin(a) * s, g = Math.cos(b) * r;
      p.x = c[0] + sx * C1 + ux * S1 + dx * g; p.y = c[1] + sy * C1 + uy * S1 + dy * g; p.z = c[2] + sz * C1 + uz * S1 + dz * g;
    }, {
      col: [.02, .02, .03], rough: .06, irid: .35, minU: 5, minV: 10, ...o, pat: 4, amt: o.pupil ?? .34,
      paint: (s, v, u) => { s.pu = v * ext * 1.62; s.pv = u; if (o.paint) o.paint(s, v, u); }
    });
  }
  /** curved spike/tooth */
  spike(b, d, len, r, o = {}) {
    const bend = o.bend || [0, 0, 0];
    const p1 = [b[0] + d[0] * len * .5 + bend[0] * .3, b[1] + d[1] * len * .5 + bend[1] * .3, b[2] + d[2] * len * .5 + bend[2] * .3];
    const p2 = [b[0] + d[0] * len + bend[0], b[1] + d[1] * len + bend[1], b[2] + d[2] * len + bend[2]];
    return this.tube([b, p1, p2], o.prof || (u => r * Math.pow(1 - u, .8)), o.rows || 3, o.sides || 6, { exact: true, cap: 0, ref: Math.abs(d[2]) > .8 ? [0, 1, .01] : [0, 0, 1], ...o });
  }
  /** membrane between a base curve and a tip curve */
  fin(B, T, nu, nv, o = {}) {
    const ribs = o.ribs || 6, sc = o.scallop ?? .12, bul = o.bulge || 0, rip = o.ripple || 0;
    return this.surf(nu, nv, (u, v, p) => {
      const k = v * (1 - sc * (1 - Math.abs(Math.cos(Math.PI * u * ribs))) * v);
      p.x = lerp(cr(B, u, 0), cr(T, u, 0), k); p.y = lerp(cr(B, u, 1), cr(T, u, 1), k);
      p.z = lerp(cr(B, u, 2), cr(T, u, 2), k) + bul * Math.sin(Math.PI * clamp(v)) + rip * Math.cos(TAU * u * ribs) * v;
    }, { pat: 8, us: ribs, ...o });
  }
  /** camera-facing glow card (membrane pass only) */
  halo(c, size, col, anim = [0, 0, 0, 0]) {
    const b = this.pos.length / 3;
    for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      this.pos.push(c[0], c[1], c[2]); this.nor.push(x * size, y * size, 0); this.col.push(0, 0, 0); this.emi.push(col[0], col[1], col[2]);
      this.mat.push(0, 0, 0, 1); this.pat.push(20, 1, x, y); this.ani.push(anim[0], anim[1], anim[2], anim[3]);
    }
    this.idx.push(b, b + 1, b + 2, b, b + 2, b + 3); return this;
  }
  build() {
    const g = new THREE.InstancedBufferGeometry(), a = (n, d, s) => g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(d), s));
    a('position', this.pos, 3); a('normal', this.nor, 3); a('aCol', this.col, 3); a('aEmi', this.emi, 3); a('aMat', this.mat, 4); a('aPat', this.pat, 4); a('aAnim', this.ani, 4);
    const n = this.pos.length / 3; g.setIndex(new THREE.BufferAttribute(n > 65535 ? new Uint32Array(this.idx) : new Uint16Array(this.idx), 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
    return g;
  }
}
