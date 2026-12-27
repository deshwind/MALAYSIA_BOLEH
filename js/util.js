'use strict';
// Shared maths, seeded randomness, geometry batching and static collision.
const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const rand = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const dist2 = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
{ const c = THREE.Color.prototype.clone; THREE.Color.prototype.clone = function () { const q = c.call(this); q.lay = this.lay; return q; }; }
// lay names the photo surface (see gfx.js) used wherever this colour is painted.
const col = (h, lay) => { const c = new THREE.Color(h).convertSRGBToLinear(); if (lay) c.lay = LAY[lay]; return c; };

function RNG(seed) {
  let s = seed >>> 0;
  const f = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.r = (a, b) => a + f() * (b - a);
  f.pick = a => a[Math.floor(f() * a.length)];
  return f;
}
function vnoise(x, z) {
  const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi;
  const h = (a, b) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); };
  const u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
  return lerp(lerp(h(xi, zi), h(xi + 1, zi), u), lerp(h(xi, zi + 1), h(xi + 1, zi + 1), u), v);
}

// Local frame: whatever is built inside At.in() is moved to x, z and turned by ry, so a building can face its own street.
const At = { on: false, x: 0, z: 0, c: 1, s: 0, ry: 0,
  in(x, z, ry, fn) { const o = [this.on, this.x, this.z, this.c, this.s, this.ry]; this.on = true; this.x = x; this.z = z; this.ry = ry; this.c = Math.cos(ry); this.s = Math.sin(ry); try { fn(); } finally { [this.on, this.x, this.z, this.c, this.s, this.ry] = o; } },
  X(a, b) { return this.on ? this.x + this.c * a + this.s * b : a; }, Z(a, b) { return this.on ? this.z - this.s * a + this.c * b : b; } };
// Collects shapes for the city straight into tight indexed arrays, one small mesh per map square.
class Fat {
  constructor(cell = 150) { this.cell = cell; this.M = new Map(); this.all = []; }
  // Far outside the streets the cells are large: there is little in each, and it is only ever seen from a distance.
  at(x, z) { const o = Math.abs(x) > 1080 || Math.abs(z) > 1000, e = o ? 1100 : this.cell, k = (o ? 1e8 : 0) + Math.floor(x / e) * 4096 + Math.floor(z / e); let b = this.M.get(k); if (!b || b.n > 58000) { b = { n: 0, ni: 0, p: new Float32Array(3000), q: new Int8Array(4000), c: new Uint8Array(4000), l: new Uint8Array(1000), ix: new Uint16Array(3000) }; this.all.push(b); this.M.set(k, b); } return b; }
  room(b, v, i) { const g = (k, n) => { if (b[k].length < n) { const o = b[k]; b[k] = new o.constructor(Math.max(n, o.length * 2)); b[k].set(o); } }; g('p', (b.n + v) * 3); g('q', (b.n + v) * 4); g('c', (b.n + v) * 4); g('l', b.n + v); g('ix', b.ni + i); }
  vert(b, x, y, z, nx, ny, nz, color) { const i = b.n++; b.p[i * 3] = x; b.p[i * 3 + 1] = y; b.p[i * 3 + 2] = z; b.q[i * 4] = nx * 127; b.q[i * 4 + 1] = ny * 127; b.q[i * 4 + 2] = nz * 127; b.c[i * 4] = clamp(color.r, 0, 1) * 255 + .5; b.c[i * 4 + 1] = clamp(color.g, 0, 1) * 255 + .5; b.c[i * 4 + 2] = clamp(color.b, 0, 1) * 255 + .5; b.c[i * 4 + 3] = 255; b.l[i] = color.lay || 0; return i; }
  quad(a, b, c, d, color) {
    const T = At.on, P = [a, b, c, d].map(v => T ? [At.X(v[0], v[2]), v[1], At.Z(v[0], v[2])] : v), [A, B, C] = P, e1x = B[0] - A[0], e1y = B[1] - A[1], e1z = B[2] - A[2], e2x = C[0] - A[0], e2y = C[1] - A[1], e2z = C[2] - A[2]; let nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x; const l = Math.hypot(nx, ny, nz); if (l < 1e-9) return this; nx /= l; ny /= l; nz /= l;
    const g = this.at((A[0] + C[0]) / 2, (A[2] + C[2]) / 2); this.room(g, 4, 6); const i = g.n; for (const v of P) this.vert(g, v[0], v[1], v[2], nx, ny, nz, color); g.ix.set([i, i + 1, i + 2, i, i + 2, i + 3], g.ni); g.ni += 6; return this;
  }
  flat(x0, z0, x1, z1, y, color) { return this.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], color); }
  box(w, h, d, color, x, y, z, ry = 0, open) {
    const c = Math.cos(ry), s = Math.sin(ry), a = w / 2, b = d / 2, P = (u, v, t) => [x + c * u + s * v, y + t, z - s * u + c * v], K = [P(-a, b, 0), P(a, b, 0), P(a, -b, 0), P(-a, -b, 0), P(-a, b, h), P(a, b, h), P(a, -b, h), P(-a, -b, h)];
    this.quad(K[0], K[1], K[5], K[4], color).quad(K[1], K[2], K[6], K[5], color).quad(K[2], K[3], K[7], K[6], color).quad(K[3], K[0], K[4], K[7], color).quad(K[4], K[5], K[6], K[7], color); if (!open) this.quad(K[3], K[2], K[1], K[0], color); return this;
  }
  geo(g, color, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) {
    const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')).setPosition(x, y, z), v = new THREE.Vector3(), n = new THREE.Vector3(), nm = new THREE.Matrix3().getNormalMatrix(m), P = g.attributes.position, N = g.attributes.normal, I = g.index, k = I ? I.count : P.count, b = this.at(At.X(x, z), At.Z(x, z)); this.room(b, P.count, k); const o = b.n;
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m); n.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); const X = At.X(v.x, v.z), Z = At.Z(v.x, v.z); this.vert(b, X, v.y, Z, At.on ? At.c * n.x + At.s * n.z : n.x, n.y, At.on ? At.c * n.z - At.s * n.x : n.z, color); }
    for (let i = 0; i < k; i++) b.ix[b.ni++] = o + (I ? I.array[i] : i); return this;
  }
  cyl(r0, r1, h, seg, color, x, y, z) { return this.geo(new THREE.CylinderGeometry(r1, r0, h, seg), color, x, y + h / 2, z); }
  // far = metres after which this layer is no longer drawn.
  build(mat, far = 0, cast = true) {
    const G = new THREE.Group(); G.userData.far = far; for (const b of this.all) { if (!b.ni) continue; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(b.p.slice(0, b.n * 3), 3)); const q = new THREE.BufferAttribute(b.q.slice(0, b.n * 4), 4, true); g.setAttribute('normal', q); g.setAttribute('color', new THREE.BufferAttribute(b.c.slice(0, b.n * 4), 4, true)); g.setAttribute('layer', new THREE.BufferAttribute(b.l.slice(0, b.n), 1)); g.setIndex(new THREE.BufferAttribute(b.ix.slice(0, b.ni), 1)); g.computeBoundingSphere(); const m = new THREE.Mesh(g, mat); m.castShadow = cast; m.receiveShadow = true; m.matrixAutoUpdate = false; G.add(m); } this.M.clear(); this.all = []; return G;
  }
}

// Collects many shapes into one vertex-coloured mesh, so the whole city is a handful of draw calls.
class Batch {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.l = []; }
  geo(g, color, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) {
    g = g.index ? g.toNonIndexed() : g.clone();
    const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')).setPosition(x, y, z);
    g.applyMatrix4(m);
    const P = g.attributes.position.array, N = g.attributes.normal.array;
    for (let i = 0; i < P.length; i++) { this.p.push(P[i]); this.n.push(N[i]); }
    for (let i = 0; i < P.length / 3; i++) { this.c.push(color.r, color.g, color.b); this.u.push(0, 0); this.l.push(color.lay || 0); }
    return this;
  }
  box(w, h, d, color, x, y, z, ry = 0) { return this.geo(new THREE.BoxGeometry(w, h, d), color, x, y + h / 2, z, ry); }
  cyl(r0, r1, h, seg, color, x, y, z) { return this.geo(new THREE.CylinderGeometry(r1, r0, h, seg), color, x, y + h / 2, z); }
  // a,b,c,d counter-clockwise from outside
  quad(a, b, c, d, color, uv = [0, 0, 1, 0, 1, 1, 0, 1]) {
    const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
    const l = Math.hypot(...n) || 1; n = n.map(v => v / l);
    for (const [v, k] of [[a, 0], [b, 1], [c, 2], [a, 0], [c, 2], [d, 3]]) {
      this.p.push(v[0], v[1], v[2]); this.n.push(n[0], n[1], n[2]);
      this.u.push(uv[k * 2], uv[k * 2 + 1]); this.c.push(color.r, color.g, color.b); this.l.push(color.lay || 0);
    }
    return this;
  }
  flat(x0, z0, x1, z1, y, color) { return this.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], color); }
  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.p), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(this.n), 3));
    g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(this.u), 2));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(this.c), 3));
    g.setAttribute('layer', new THREE.BufferAttribute(new Float32Array(this.l), 1)); return g;
  }
  // Same triangles as several meshes, one per map cell, so whatever is off screen is skipped.
  chunks(mat, cast = true, receive = true, cell = 118) {
    const M = new Map(), g = new THREE.Group(); for (let i = 0; i < this.p.length; i += 9) { const k = Math.floor((this.p[i] + this.p[i + 3] + this.p[i + 6]) / 3 / cell) + ',' + Math.floor((this.p[i + 2] + this.p[i + 5] + this.p[i + 8]) / 3 / cell); let b = M.get(k); if (!b) M.set(k, b = new Batch()); const v = i / 3; for (let j = 0; j < 9; j++) { b.p.push(this.p[i + j]); b.n.push(this.n[i + j]); b.c.push(this.c[i + j]); } for (let j = 0; j < 6; j++) b.u.push(this.u[v * 2 + j]); for (let j = 0; j < 3; j++) b.l.push(this.l[v + j]); }
    for (const b of M.values()) g.add(b.mesh(mat, cast, receive)); return g;
  }
  mesh(mat, cast = true, receive = true) {
    const m = new THREE.Mesh(this.geometry(), mat); m.castShadow = cast; m.receiveShadow = receive; m.matrixAutoUpdate = false; return m;
  }
}

// Static colliders: axis-aligned boxes and vertical cylinders in a spatial hash.
const Solid = {
  cell: 20, map: new Map(), all: [],
  key(i, j) { return i * 4096 + j; },
  insert(o, x0, x1, z0, z1) {
    const c = this.cell; this.all.push(o);
    for (let i = Math.floor(x0 / c); i <= Math.floor(x1 / c); i++) for (let j = Math.floor(z0 / c); j <= Math.floor(z1 / c); j++) {
      const k = this.key(i, j); if (!this.map.has(k)) this.map.set(k, []); this.map.get(k).push(o);
    }
  },
  // A box turned with the current frame keeps its own axes in q; its outer square is what the grid sees.
  box(x, z, w, d, y0, y1) { if (At.on) { const X = At.X(x, z), Z = At.Z(x, z), c = Math.abs(At.c), s = Math.abs(At.s), a = (c * w + s * d) / 2, b = (s * w + c * d) / 2, o = { x0: X - a, x1: X + a, z0: Z - b, z1: Z + b, y0, y1 }; if (s > .004 && c > .004) o.q = { x: X, z: Z, c: At.c, s: At.s, w: w / 2, d: d / 2 }; this.insert(o, o.x0, o.x1, o.z0, o.z1); return o; } const o = { x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, y0, y1 }; this.insert(o, o.x0, o.x1, o.z0, o.z1); return o; },
  // Does this solid cover the point, with r to spare?
  in(o, x, z, r = 0) { if (o.round) return Math.hypot(x - o.x, z - o.z) < o.r + r; if (x < o.x0 - r || x > o.x1 + r || z < o.z0 - r || z > o.z1 + r) return false; const q = o.q; if (!q) return true; const X = x - q.x, Z = z - q.z; return Math.abs(X * q.c - Z * q.s) < q.w + r && Math.abs(X * q.s + Z * q.c) < q.d + r; },
  free(x, z, r) { for (let i = Math.floor((x - r) / 20); i <= Math.floor((x + r) / 20); i++) for (let j = Math.floor((z - r) / 20); j <= Math.floor((z + r) / 20); j++) for (const o of this.map.get(this.key(i, j)) || []) if (this.in(o, x, z, r)) return false; return true; },
  post(x, z, r, y0, y1) { if (At.on) { const X = At.X(x, z); z = At.Z(x, z); x = X; } const o = { round: true, x, z, r, y0, y1 }; this.insert(o, x - r, x + r, z - r, z + r); return o; },
  near(x, z) { return this.map.get(this.key(Math.floor(x / this.cell), Math.floor(z / this.cell))) || []; },
  // Pushes a circle out of anything solid. hit(nx,nz,depth) is called for every contact.
  push(pos, r, y, h, hit) {
    const seen = new Set(), c = this.cell;
    for (let i = Math.floor((pos.x - r) / c); i <= Math.floor((pos.x + r) / c); i++) for (let j = Math.floor((pos.z - r) / c); j <= Math.floor((pos.z + r) / c); j++) {
      const L = this.map.get(this.key(i, j)); if (!L) continue;
      for (const o of L) {
        if (seen.has(o)) continue; seen.add(o);
        if (y > o.y1 - 0.55 || y + h < o.y0) continue;
        let nx, nz, pen;
        if (o.round) {
          const dx = pos.x - o.x, dz = pos.z - o.z, d = Math.hypot(dx, dz) || 1e-4;
          if (d >= r + o.r) continue; nx = dx / d; nz = dz / d; pen = r + o.r - d;
        } else if (o.q) {
          const q = o.q, X = pos.x - q.x, Z = pos.z - q.z, u = X * q.c - Z * q.s, v = X * q.s + Z * q.c, du = u - clamp(u, -q.w, q.w), dv = v - clamp(v, -q.d, q.d), d = Math.hypot(du, dv); let a, b;
          if (d > r) continue;
          if (d > 1e-4) { a = du / d; b = dv / d; pen = r - d; } else { const e = q.w - Math.abs(u), f = q.d - Math.abs(v); if (e < f) { a = u < 0 ? -1 : 1; b = 0; pen = e + r; } else { a = 0; b = v < 0 ? -1 : 1; pen = f + r; } }
          nx = q.c * a + q.s * b; nz = q.c * b - q.s * a;
        } else {
          const cx = clamp(pos.x, o.x0, o.x1), cz = clamp(pos.z, o.z0, o.z1), dx = pos.x - cx, dz = pos.z - cz, d = Math.hypot(dx, dz);
          if (d > r) continue;
          if (d > 1e-4) { nx = dx / d; nz = dz / d; pen = r - d; }
          else {
            const a = [pos.x - o.x0, o.x1 - pos.x, pos.z - o.z0, o.z1 - pos.z], m = Math.min(...a), k = a.indexOf(m);
            nx = k === 0 ? -1 : k === 1 ? 1 : 0; nz = k === 2 ? -1 : k === 3 ? 1 : 0; pen = m + r;
          }
        }
        pos.x += nx * pen; pos.z += nz * pen; if (hit) hit(nx, nz, pen);
      }
    }
  },
  // Distance along a ray to the first solid or the ground, or max.
  ray(o, d, max, ground = true) {
    const c = this.cell, seen = new Set(); let best = max;
    let i = Math.floor(o.x / c), j = Math.floor(o.z / c);
    const si = d.x > 0 ? 1 : -1, sj = d.z > 0 ? 1 : -1, ix = 1 / (d.x || 1e-9), iy = 1 / (d.y || 1e-9), iz = 1 / (d.z || 1e-9);
    let tx = ((i + (si > 0 ? 1 : 0)) * c - o.x) * ix, tz = ((j + (sj > 0 ? 1 : 0)) * c - o.z) * iz, t = 0;
    while (t < best) {
      const L = this.map.get(this.key(i, j));
      if (L) for (const b of L) {
        if (seen.has(b)) continue; seen.add(b);
        const x0 = b.round ? b.x - b.r : b.x0, x1 = b.round ? b.x + b.r : b.x1, z0 = b.round ? b.z - b.r : b.z0, z1 = b.round ? b.z + b.r : b.z1;
        let a = (x0 - o.x) * ix, e = (x1 - o.x) * ix, lo = Math.min(a, e), hi = Math.max(a, e);
        a = (b.y0 - o.y) * iy; e = (b.y1 - o.y) * iy; lo = Math.max(lo, Math.min(a, e)); hi = Math.min(hi, Math.max(a, e));
        a = (z0 - o.z) * iz; e = (z1 - o.z) * iz; lo = Math.max(lo, Math.min(a, e)); hi = Math.min(hi, Math.max(a, e));
        if (hi >= Math.max(lo, 0) && lo < best && hi > 0) {
          if (b.q) { const q = b.q, X = o.x - q.x, Z = o.z - q.z, ou = X * q.c - Z * q.s, ov = X * q.s + Z * q.c, iu = 1 / (d.x * q.c - d.z * q.s || 1e-9), iv = 1 / (d.x * q.s + d.z * q.c || 1e-9); a = (-q.w - ou) * iu; e = (q.w - ou) * iu; lo = Math.max(lo, Math.min(a, e)); hi = Math.min(hi, Math.max(a, e)); a = (-q.d - ov) * iv; e = (q.d - ov) * iv; lo = Math.max(lo, Math.min(a, e)); hi = Math.min(hi, Math.max(a, e)); if (hi < Math.max(lo, 0) || lo >= best) continue; }
          best = Math.max(lo, 0);
        }
      }
      if (tx < tz) { t = tx; tx += c * Math.abs(ix); i += si; } else { t = tz; tz += c * Math.abs(iz); j += sj; }
    }
    if (ground) for (let s = 1; s < best; s += Math.max(1, s * 0.04)) if (o.y + d.y * s < terrainH(o.x + d.x * s, o.z + d.z * s) - 0.05) { best = Math.max(0, s - 1); break; }
    return best;
  }
};
