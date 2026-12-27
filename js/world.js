'use strict';
// Kuala Lumpur: the real streets, parks, rivers and building plots, drawn together to about two kilometres across.
// Street data (c) OpenStreetMap contributors, ODbL. Made by brasshook-tools/kl-map.
const X0 = -1200, X1 = 1200, Z0 = -1120, Z1 = 1120, CELL = 5, NX = (X1 - X0) / CELL + 1, NZ = (Z1 - Z0) / CELL + 1;
const MX0 = -1010, MX1 = 1010, MZ0 = -930, MZ1 = 930, MW = MX1 - MX0, MH = MZ1 - MZ0, CITY_Y = 3, KERB = .15;
const PLACE = {}; for (const k of ['cannery', 'yard', 'police', 'clinic', 'respray', 'shop', 'pier', 'race', 'quay', 'summit', 'light', 'start', 'plaza']) PLACE[k] = { x: 0, z: 0 };
const heights = new Float32Array(NX * NZ), nodes = [], edges = [], platforms = [], ramps = [], mapRects = [];
const W = { group: new THREE.Group(), night: 0, hour: 16.4, lampPools: null, kerb: new Set() };
const HALF = [9.6, 7.6, 6, 4.6], PAVEW = [3.4, 5.2, 4.4, 3];
// What covers the ground at each metre of the map.
const KIND = { road: 0, yard: 1, grass: 2, lawn: 3, plaza: 4, track: 5, path: 6, forest: 7, bed: 8, pool: 9, pave: 10 };
const KL = {
  sd: null, kind: null, cls: null,
  begin() {
    const K = this.K = ASSETS.kl, px = im => { const c = document.createElement('canvas'); c.width = MW; c.height = MH; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); return g.getImageData(0, 0, MW, MH).data; }, a = px(IMG['kl.m1']), b = px(IMG['kl.m2']), n = MW * MH; delete ASSETS.kl;
    const sd = this.sd = new Uint8Array(n), kd = this.kind = new Uint8Array(n); for (let i = 0; i < n; i++) { sd[i] = a[i * 4]; kd[i] = a[i * 4 + 2] >> 4; }
    const h = unb64(K.h, Uint8Array); for (let i = 0; i < heights.length; i++) heights[i] = h[i] / 8;
    for (const [x, z, g] of K.nodes) nodes.push({ x, z, e: [], city: true, gate: !!g }); this.dis = K.dis;
    for (const [a, b, c, n, p] of K.edges) { const q = []; for (let i = 0; i < p.length; i += 2) q.push({ x: p[i], z: p[i + 1] }); this.edge(a, b, c, K.names[n], q); }
    this.ways(a);
    const S = K.sites, at = (k, s, dx, dz) => { if (S[s]) { PLACE[k].x = S[s][0] + dx; PLACE[k].z = S[s][1] + dz; } }; at('police', 'police', 0, 19); at('clinic', 'clinic', 0, 19); at('respray', 'respray', 0, 19); at('yard', 'yard', 0, 19); at('cannery', 'depot', 0, 19); at('shop', 'shop', .6, 3.4); this.nodesReady();
  },
  // For every metre of the map: how far to the kerb and to the middle of the nearest street, how far along it, its direction, width and kind of paving.
  ways(a) {
    const n = MW * MH, D = new Float32Array(n).fill(1e9), A = new Float32Array(n * 2), B = new Float32Array(n * 2); for (let i = 0; i < n; i++) B[i * 2 + 1] = 12288;
    for (const e of edges) { let r = 7; for (const q of e.name || '') r = (r * 31 + q.charCodeAt(0)) % 9973; const id = e.cls << 12 | r % 64 << 14, h = e.half, P = e.pts; for (let i = 0; i < P.length - 1; i++) { const p = P[i], q = P[i + 1], L = e.at[i + 1] - e.at[i] || 1e-3, fx = (q.x - p.x) / L, fz = (q.z - p.z) / L, w = id | Math.round(Math.atan2(fz, fx) / TAU * 4096 + 4096) & 4095, R = h + 9, x0 = Math.max(0, Math.floor(Math.min(p.x, q.x) - R - MX0)), x1 = Math.min(MW - 1, Math.ceil(Math.max(p.x, q.x) + R - MX0)), z0 = Math.max(0, Math.floor(Math.min(p.z, q.z) - R - MZ0)), z1 = Math.min(MH - 1, Math.ceil(Math.max(p.z, q.z) + R - MZ0));
      for (let j = z0; j <= z1; j++) for (let k = x0; k <= x1; k++) { const X = k + MX0 - p.x, Z = j + MZ0 - p.z, t = X * fx + Z * fz, c = t < 0 ? 0 : t > L ? L : t, u = X - fx * c, v = Z - fz * c, d = Math.sqrt(u * u + v * v), o = j * MW + k; if (d - h < D[o]) { D[o] = d - h; A[o * 2 + 1] = d; B[o * 2] = e.at[i] + (i && i < P.length - 2 ? c : t); B[o * 2 + 1] = w; } } } }
    // The kerb itself, to the centimetre: nearest stretch of kerb stone, and which side of it this is.
    const Q = new Float32Array(n).fill(81), G = new Float32Array(n); for (const r of this.K.walls.kerb) for (let i = 2; i < r.length; i += 2) { const ax = r[i - 2] / 16 - MX0, az = r[i - 1] / 16 - MZ0, bx = r[i] / 16 - MX0, bz = r[i + 1] / 16 - MZ0, L = Math.hypot(bx - ax, bz - az); if (L < .01) continue; const fx = (bx - ax) / L, fz = (bz - az) / L, R = 9, x0 = Math.max(0, Math.floor(Math.min(ax, bx) - R)), x1 = Math.min(MW - 1, Math.ceil(Math.max(ax, bx) + R)), z0 = Math.max(0, Math.floor(Math.min(az, bz) - R)), z1 = Math.min(MH - 1, Math.ceil(Math.max(az, bz) + R));
      for (let j = z0; j <= z1; j++) for (let k = x0; k <= x1; k++) { const X = k - ax, Z = j - az, t = X * fx + Z * fz, c = t < 0 ? 0 : t > L ? L : t, u = X - fx * c, v = Z - fz * c, d = u * u + v * v, o = j * MW + k; const w = X * fz - Z * fx; if (d < Q[o] - 1e-3) { Q[o] = d; G[o] = w; } else if (d < Q[o] + 1e-3 && Math.abs(w) > Math.abs(G[o])) G[o] = w; } }
    // Which side is the road is the same for every kerb; the drawn map tells which.
    let side = 0; for (let i = 0; i < n; i++) if (Q[i] < 9 && Q[i] > 1) side += (a[i * 4] > 128 ? 1 : -1) * Math.sign(G[i]); side = Math.sign(side);
    for (let i = 0; i < n; i++) { const b = (a[i * 4] - 128) / 8; let d = b; if (Q[i] < 81) { d = Math.sqrt(Q[i]); d *= G[i] * side < 0 ? -1 : 1; } A[i * 2] = d; if (D[i] > 1e8) A[i * 2 + 1] = a[i * 4 + 1] / 10; }
    const mk = (d, f, l) => { const t = new THREE.DataTexture(d, MW, MH, THREE.RGFormat, THREE.FloatType); t.internalFormat = f; t.magFilter = t.minFilter = l; t.needsUpdate = true; return { value: t }; }; GFX.U.kmap = mk(A, 'RG16F', THREE.LinearFilter); GFX.U.kway = mk(B, 'RG32F', THREE.NearestFilter);
  },
  // A street, resampled to even, smooth steps.
  edge(a, b, c, name, P) {
    const v = P.length > 2 ? new THREE.CatmullRomCurve3(P.map(p => new THREE.Vector3(p.x, 0, p.z)), false, 'centripetal') : null, L0 = P.reduce((s, p, i) => i ? s + dist2(p.x, p.z, P[i - 1].x, P[i - 1].z) : 0, 0), n = Math.max(4, Math.round(L0 / 6)), pts = v ? v.getSpacedPoints(n).map(q => ({ x: q.x, z: q.z })) : Array.from({ length: n + 1 }, (_, i) => ({ x: lerp(P[0].x, P[1].x, i / n), z: lerp(P[0].z, P[1].z, i / n) }));
    let len = 0; const at = [0]; for (let i = 1; i < pts.length; i++) at.push(len += dist2(pts[i].x, pts[i].z, pts[i - 1].x, pts[i - 1].z)); const e = { id: edges.length, a, b, pts, at, half: HALF[c], cls: c, name, city: true, len, lanes: [], n2: HALF[c] > 7 ? 2 : 1, trim: [0, 0] }; edges.push(e); nodes[a].e.push(e); nodes[b].e.push(e); return e;
  },
  // Point and direction at s metres along a street.
  along(e, s) { const A = e.at; s = clamp(s, 0, e.len); let i = Math.min(A.length - 2, Math.floor(s / e.len * (A.length - 1))); while (i > 0 && A[i] > s) i--; while (i < A.length - 2 && A[i + 1] < s) i++; const p = e.pts[i], q = e.pts[i + 1], l = A[i + 1] - A[i] || 1, t = (s - A[i]) / l; return { x: lerp(p.x, q.x, t), z: lerp(p.z, q.z, t), fx: (q.x - p.x) / l, fz: (q.z - p.z) / l }; },
  nodesReady() {
    // A street's own stretch begins where the crossing stops widening it.
    for (const e of edges) for (const k of [0, 1]) { const N = nodes[k ? e.b : e.a]; if (N.e.length < 2) continue; let s = 2, ok = 0; for (; s < Math.min(34, e.len * .42); s += 1) { const q = this.along(e, k ? e.len - s : s); if (-kerbAt(q.x, q.z) < e.half + .7) { if (++ok > 2) break; } else ok = 0; } e.trim[k] = Math.max(e.half * .4, s - 2); }
    // Two green phases per crossing: streets that carry on through each other share one.
    for (const n of nodes) { n.live = n.e.length > 2 && n.e.filter(e => e.cls < 3).length > 2; const D = n.e.map(e => { const q = this.along(e, e.a === nodes.indexOf(n) ? Math.min(14, e.len / 2) : e.len - Math.min(14, e.len / 2)); return Math.atan2(q.x - n.x, q.z - n.z); }); let best = -1, A = 0; for (let i = 0; i < D.length; i++) for (let j = i + 1; j < D.length; j++) { const w = Math.abs(angDiff(D[i], D[j])) - (n.e[i].cls + n.e[j].cls) * .15; if (w > best) { best = w; A = D[i]; } } n.ph = new Map(); n.e.forEach((e, i) => { const w = Math.abs(angDiff(A, D[i])); n.ph.set(e, w < .8 || w > Math.PI - .8 ? 1 : 2); }); }
    // Dead ends are left to the walkers: traffic only turns into streets that lead somewhere.
    for (const n of nodes) n.dead = n.e.length < 2; for (const e of edges) { e.makan = e.name === 'Jalan Alor'; e.dead = e.makan || nodes[e.a].dead || nodes[e.b].dead; }
    this.hash = new Map(); for (const e of edges) e.pts.forEach((p, i) => { const k = Math.floor(p.x / 40) * 4096 + Math.floor(p.z / 40); if (!this.hash.has(k)) this.hash.set(k, []); this.hash.get(k).push([e, i, p]); });
  }
};
const cellAt = (x, z) => { const i = Math.floor(x - MX0), j = Math.floor(z - MZ0); return i < 0 || j < 0 || i >= MW || j >= MH ? -1 : j * MW + i; };
const kindAt = (x, z) => { const k = cellAt(x, z); return k < 0 ? 1 : KL.kind[k]; };
// Metres to the nearest kerb, below zero on the road.
function kerbAt(x, z) { const u = x - MX0, v = z - MZ0, i = Math.floor(u), j = Math.floor(v); if (i < 0 || j < 0 || i >= MW - 1 || j >= MH - 1) return 16; const k = j * MW + i, a = u - i, b = v - j, S = KL.sd; return (((S[k] * (1 - a) + S[k + 1] * a) * (1 - b) + (S[k + MW] * (1 - a) + S[k + MW + 1] * a) * b) - 128) / 8; }
const inCity = (x, z) => x > MX0 && x < MX1 && z > MZ0 && z < MZ1, onRoad = (x, z) => kerbAt(x, z) < 0;
const hillAt = (x, z) => { const fx = (x - X0) / CELL, fz = (z - Z0) / CELL, i = Math.floor(fx), j = Math.floor(fz); if (i < 0 || j < 0 || i >= NX - 1 || j >= NZ - 1) return 0; const u = fx - i, v = fz - j, k = j * NX + i; return lerp(lerp(heights[k], heights[k + 1], u), lerp(heights[k + NX], heights[k + NX + 1], u), v); };
const BED = -2.8, POOLD = .5;
function terrainH(x, z) { const k = kindAt(x, z); return CITY_Y + (k === 8 ? BED : k === 9 ? -POOLD : hillAt(x, z)); }
const Decks = { n: -1, map: new Map(), sort() { this.n = platforms.length + ramps.length; this.map.clear(); const put = (k, o, x0, x1, z0, z1) => { for (let i = Math.floor(x0 / 20); i <= Math.floor(x1 / 20); i++) for (let j = Math.floor(z0 / 20); j <= Math.floor(z1 / 20); j++) { const q = Solid.key(i, j); if (!this.map.has(q)) this.map.set(q, { p: [], r: [] }); this.map.get(q)[k].push(o); } }; for (const p of platforms) put('p', p, p.x0, p.x1, p.z0, p.z1); for (const r of ramps) put('r', r, r.x - r.len, r.x + r.len, r.z - r.len, r.z + r.len); } };
// Walkable / drivable height below y, including roofs and ramps.
function groundAt(x, z, y = 1e9) {
  const k = kindAt(x, z); let g = k === 8 || k === 9 ? terrainH(x, z) : CITY_Y + hillAt(x, z) + (kerbAt(x, z) < 0 ? 0 : KERB);
  if (W.wells) for (const w of W.wells) if (x > w.x0 && x < w.x1 && z > w.z1 && z < w.z0 && (z > w.lid || y < w.y0 - .9)) return z > w.f ? lerp(w.y1, w.y0, (z - w.f) / (w.z0 - w.f)) : w.y1;
  if (Decks.n !== platforms.length + ramps.length) Decks.sort(); const D = Decks.map.get(Solid.key(Math.floor(x / 20), Math.floor(z / 20)));
  if (D) for (const p of D.p) if (x > p.x0 && x < p.x1 && z > p.z0 && z < p.z1 && y > p.y - 1 && p.y > g) g = p.y;
  for (const o of Solid.near(x, z)) if (!o.round && y >= o.y1 - 0.55 && o.y1 > g && Solid.in(o, x, z)) g = o.y1;
  if (D) for (const r of D.r) { const dx = x - r.x, dz = z - r.z, f = dx * Math.sin(r.yaw) + dz * Math.cos(r.yaw), s = dx * Math.cos(r.yaw) - dz * Math.sin(r.yaw); if (Math.abs(f) < r.len / 2 && Math.abs(s) < r.w / 2) { const h = r.y + r.h * (f / r.len + 0.5); if (h > g && y > h - 1.1) g = h; } }
  return y < 1e8 && Hall.list.length ? Hall.ground(x, z, y, g) : g;
}

/* ---------- roads ---------- */
// Left-hand lane points for a street, driven from node `from`. q = 0 kerb lane, 1 the lane by the middle line.
function lane(e, from, q = 0) {
  const k = e.a === from ? 0 : 1; if (e.n2 < 2) q = 0; const key = k * 2 + q; if (e.lanes[key]) return e.lanes[key];
  const out = [], off = e.n2 < 2 ? (e.cls > 2 ? 1.9 : 2.7) : (e.half - .5) * (q ? .27 : .74), a = e.trim[k] + 1.5, to = k ? e.a : e.b, N = nodes[to], b = e.len - e.trim[1 - k] - (N.live ? 5.6 : 1.5), n = Math.max(2, Math.ceil((b - a) / 7));
  for (let i = 0; i <= n; i++) { const s = Math.max(.5, lerp(a, Math.max(b, a + 1), i / n)), p = KL.along(e, k ? e.len - s : s), d = k ? -1 : 1; out.push({ x: p.x + p.fz * d * off, z: p.z - p.fx * d * off }); }
  const Z = out[out.length - 1]; if (N.live) Z.stop = N.ph.get(e); Z.node = to; return e.lanes[key] = out;
}
// The street under or beside a point, if one lies within about 40 m.
KL.near = (x, z) => { let b = null, bd = 1e9; const I = Math.floor(x / 40), J = Math.floor(z / 40); for (let i = I - 1; i <= I + 1; i++) for (let j = J - 1; j <= J + 1; j++) for (const [e, n, p] of KL.hash.get(i * 4096 + j) || []) { const d = dist2(p.x, p.z, x, z); if (d < bd) { bd = d; b = { e, i: n, d }; } } return b; };
// Streets around the player, refreshed as they move.
KL.around = (x, z, r = 220) => { const q = KL.ar; if (q && dist2(q.x, q.z, x, z) < 30 && q.r === r) return q.L; const S = new Set(), n = Math.ceil(r / 40), I = Math.floor(x / 40), J = Math.floor(z / 40); for (let i = I - n; i <= I + n; i++) for (let j = J - n; j <= J + n; j++) for (const [e] of KL.hash.get(i * 4096 + j) || []) S.add(e); const L = [...S]; KL.ar = { x, z, r, L }; return L; };
function nearestEdge(x, z) {
  let best = null, bd = 1e9; const I = Math.floor(x / 40), J = Math.floor(z / 40);
  for (let r = 0; r < 60; r++) { for (let i = I - r; i <= I + r; i++) for (let j = J - r; j <= J + r; j++) { if (Math.max(Math.abs(i - I), Math.abs(j - J)) !== r) continue; for (const [e, n, p] of KL.hash.get(i * 4096 + j) || []) { const d = dist2(p.x, p.z, x, z); if (d < bd) { bd = d; best = { e, i: n, d }; } } } if (best && bd < r * 40) break; }
  return best;
}
// Shortest route along roads. Returns centre-line points, plus the node list in .nodes.
function route(ax, az, bx, bz) {
  const s = nearestEdge(ax, az), t = nearestEdge(bx, bz);
  const seg = (e, i, j) => i <= j ? e.pts.slice(i, j + 1) : e.pts.slice(j, i + 1).reverse();
  if (s.e === t.e) { const r = seg(s.e, s.i, t.i); r.nodes = []; r.edges = [s.e]; return r; }
  const D = nodes.map(() => 1e9), prev = [], done = [], frac = (q, n) => (n === q.e.a ? q.i : q.e.pts.length - 1 - q.i) / (q.e.pts.length - 1) * q.e.len;
  D[s.e.a] = frac(s, s.e.a); D[s.e.b] = frac(s, s.e.b); const open = new Set([s.e.a, s.e.b]);
  while (open.size) {
    let u = -1; for (const i of open) if (u < 0 || D[i] < D[u]) u = i; open.delete(u); done[u] = true; if (done[t.e.a] && done[t.e.b]) break;
    for (const e of nodes[u].e) { const v = e.a === u ? e.b : e.a; if (!done[v] && D[u] + e.len < D[v]) { D[v] = D[u] + e.len; prev[v] = { u, e }; open.add(v); } }
  }
  let n = D[t.e.a] + frac(t, t.e.a) < D[t.e.b] + frac(t, t.e.b) ? t.e.a : t.e.b;
  let pts = seg(t.e, n === t.e.a ? 0 : t.e.pts.length - 1, t.i); const ns = [n], es = [t.e];
  while (prev[n]) { const { u, e } = prev[n]; es.unshift(e); pts = seg(e, e.a === u ? 0 : e.pts.length - 1, e.a === u ? e.pts.length - 1 : 0).concat(pts); n = u; ns.unshift(n); }
  pts = seg(s.e, s.i, n === s.e.a ? 0 : s.e.pts.length - 1).concat(pts); es.unshift(s.e); pts.nodes = ns; pts.edges = es; return pts;
}

/* ---------- textures ---------- */
function canvasTex(w, h, draw, repeat = true, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; if (srgb) t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return t;
}
const mats = {};
const word = (g, t, x, y, px, c, w, f = '"Big Shoulders Display",Impact,sans-serif', wt = 800) => { g.fillStyle = c; g.textAlign = 'center'; g.textBaseline = 'middle'; do { g.font = `${wt} ${px}px ${f}`; px -= 2; } while (px > 8 && g.measureText(t).width > w); g.fillText(t, x, y); };

/* ---------- ground ---------- */
const Ground = {
  // The flat ground, triangle by triangle from the map file, one mesh per square and surface.
  build(scene) {
    const K = KL.K, V = unb64(K.v, Int16Array), I = unb64(K.i, Uint16Array), C = { road: ['#ffffff', 'asphalt', 0], kerb: ['#ffffff', 'paving', KERB], pave: ['#ffffff', 'paving', KERB], lawn: ['#5d7a4c', 'grass', KERB], grass: ['#68795a', 'grass', KERB], forest: ['#7d8a66', 'forest', KERB], plaza: ['#a9a49a', 'paving', KERB], path: ['#b9ad98', 'paving', KERB], track: ['#ffffff', 'track', KERB], yard: ['#8b867c', 'concrete', KERB], bed: ['#8d8878', 'concrete', BED], pool: ['#3f5f5c', 'concrete', -POOLD] };
    const M = this.mat = GFX.surface({ roughness: .92 }, false, true), soft = this.soft = GFX.surface({ roughness: 1 }, false, false, true), G = new Map(); this.green = []; this.pools = []; this.flat = [];
    for (const [name, v0, nv, i0, ni] of K.recs) {
      const [h, lay, up] = C[name], c = col(h), p = new Float32Array(nv * 3), q = new Int8Array(nv * 4), k = new Uint8Array(nv * 4), l = new Uint8Array(nv).fill(LAY[lay]); let hi = false;
      for (let i = 0; i < nv; i++) { const x = V[(v0 + i) * 2] / 16, z = V[(v0 + i) * 2 + 1] / 16, H = name === 'bed' || name === 'pool' ? 0 : hillAt(x, z); if (H) hi = true; p[i * 3] = x; p[i * 3 + 1] = CITY_Y + up + H; p[i * 3 + 2] = z; q[i * 4 + 1] = 127; k[i * 4] = c.r * 255 + .5; k[i * 4 + 1] = c.g * 255 + .5; k[i * 4 + 2] = c.b * 255 + .5; k[i * 4 + 3] = 255; }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(q, 4, true)); g.setAttribute('color', new THREE.BufferAttribute(k, 4, true)); g.setAttribute('layer', new THREE.BufferAttribute(l, 1)); g.setIndex(new THREE.BufferAttribute(I.slice(i0, i0 + ni), 1)); if (hi) { g.deleteAttribute('normal'); g.computeVertexNormals(); const N = g.attributes.normal.array, o = new Int8Array(nv * 4); for (let i = 0; i < nv; i++) { const f = N[i * 3 + 1] < 0 ? -127 : 127; for (let e = 0; e < 3; e++) o[i * 4 + e] = N[i * 3 + e] * f; } g.setAttribute('normal', new THREE.BufferAttribute(o, 4, true)); } g.computeBoundingSphere(); if (name === 'bed' || name === 'pool') this.pools.push([name, g]); if (name === 'lawn' || name === 'grass' || name === 'forest') this.green.push([p, g.index.array]);
      const hard = ['road', 'kerb', 'pave'].includes(name), s = g.boundingSphere.center, key = [hard, hi, Math.floor((s.x + 1010) / 213), Math.floor((s.z + 930) / 213)].join(); let e = G.get(key); if (!e) G.set(key, e = { hard, hi, n: 0, ni: 0, L: [] }); e.L.push(g); e.n += nv; e.ni += ni;
    }
    // Squares and surfaces that lie together become one mesh: far fewer things to draw, in the picture and in every reflection.
    for (const { hard, hi, n, ni, L } of G.values()) { const g = new THREE.BufferGeometry(), A = { position: new Float32Array(n * 3), normal: new Int8Array(n * 4), color: new Uint8Array(n * 4), layer: new Uint8Array(n) }, J = n > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let v = 0, w = 0; for (const q of L) { for (const k in A) A[k].set(q.attributes[k].array, v * q.attributes[k].itemSize); const X = q.index.array; for (let k = 0; k < X.length; k++) J[w + k] = X[k] + v; v += q.attributes.position.count; w += X.length; } for (const k in A) g.setAttribute(k, new THREE.BufferAttribute(A[k], { position: 3, normal: 4, color: 4, layer: 1 }[k], k === 'normal' || k === 'color')); g.setIndex(new THREE.BufferAttribute(J, 1)); g.computeBoundingSphere(); const m = new THREE.Mesh(g, hard ? M : soft); m.receiveShadow = true; m.castShadow = false; m.matrixAutoUpdate = false; m.renderOrder = 1; m.name = 'ground'; scene.add(m); if (!hi) this.flat.push(m); }
    // Standing edges: kerb faces, river walls, pool rims.
    const F = new Fat(200), kerb = col('#ffffff', 'paving'), wall = col('#b3aea2', 'mossy'), under = col('#1b1c1b', 'concrete'), rim = col('#8d8a84', 'concrete'), E = new Fat(200), rail = col('#5d666b', 'steel');
    const strip = (R, y0, y1, cc, into, bridge) => { for (const r of R) for (let i = 2; i < r.length; i += 2) { const ax = r[i - 2] / 16, az = r[i - 1] / 16, bx = r[i] / 16, bz = r[i + 1] / 16, L = dist2(ax, az, bx, bz); if (L < .01) continue; const n = Math.max(1, Math.ceil(L / 12)), hx = (bz - az) / L, hz = -(bx - ax) / L, br = bridge && [0, 10].includes(kindAt((ax + bx) / 2 - hx * .8, (az + bz) / 2 - hz * .8)); for (let k = 0; k < n; k++) { const px = lerp(ax, bx, k / n), pz = lerp(az, bz, k / n), qx = lerp(ax, bx, (k + 1) / n), qz = lerp(az, bz, (k + 1) / n), a = bridge ? 0 : hillAt(px, pz), b = bridge ? 0 : hillAt(qx, qz); into.quad([qx, y0 + b, qz], [px, y0 + a, pz], [px, y1 + a, pz], [qx, y1 + b, qz], br ? under : cc); if (br) into.quad([qx, y1 - .9, qz], [px, y1 - .9, pz], [px, y1, pz], [qx, y1, qz], wall); if (bridge === 2) this.fence(E, px - hx * .28, pz - hz * .28, qx - hx * .28, qz - hz * .28, y1, rail); } } };
    strip(K.walls.kerb, CITY_Y - .02, CITY_Y + KERB, kerb, F); const g = F.build(M, 0, false); scene.add(g); strip(K.walls.river, CITY_Y + BED, CITY_Y + KERB, wall, F, 2); strip(K.walls.pool, CITY_Y - POOLD, CITY_Y + KERB, rim, F, 1); this.coping(K.walls.pool, F); scene.add(F.build(soft, 0, false)); this.fences = E;
    // The land beyond the last street.
    const far = new THREE.RingGeometry(1050, 9000, 48, 6); far.rotateX(-Math.PI / 2); const n = far.attributes.position.count; far.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1).map((_, i) => [.115, .14, .1][i % 3]), 3)); far.setAttribute('layer', new THREE.BufferAttribute(new Float32Array(n), 1)); const fm = new THREE.Mesh(far, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 })); fm.position.y = CITY_Y - .5; fm.receiveShadow = false; scene.add(fm);
  },
  // A rim of granite blocks around the water.
  coping(P, F) { const c = col('#8f8d8a', 'granw'), y0 = CITY_Y + KERB, y = y0 + .07, W0 = .46; for (const r of P) { const n = r.length / 2, p = []; for (let i = 0; i < n; i++) p.push([r[i * 2] / 16, r[i * 2 + 1] / 16]); const loop = dist2(...p[0], ...p[n - 1]) < .05; if (loop) p.pop(); const m = p.length; let k = 0; for (let i = 0; i < m && !k; i++) { const a = p[i], b = p[(i + 1) % m], L = dist2(...a, ...b); if (L < .3) continue; const h = [(b[1] - a[1]) / L, -(b[0] - a[0]) / L], q = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], u = kindAt(q[0] + h[0] * 1.5, q[1] + h[1] * 1.5) === 9, v = kindAt(q[0] - h[0] * 1.5, q[1] - h[1] * 1.5) === 9; if (u !== v) k = u ? -1 : 1; } if (!k) continue;
    const o = p.map((b, i) => { const a = p[loop ? (i + m - 1) % m : Math.max(0, i - 1)], d = p[loop ? (i + 1) % m : Math.min(m - 1, i + 1)], L = dist2(...a, ...d) || 1; return [b[0] + (d[1] - a[1]) / L * W0 * k, b[1] - (d[0] - a[0]) / L * W0 * k]; }); for (let i = 0; i < (loop ? m : m - 1); i++) { const j = (i + 1) % m, A = [p[i][0], y, p[i][1]], B = [p[j][0], y, p[j][1]], C = [o[j][0], y, o[j][1]], D = [o[i][0], y, o[i][1]], dn = q => [q[0], y0 - .02, q[2]]; k > 0 ? F.quad(A, B, C, D, c) : F.quad(B, A, D, C, c); k > 0 ? F.quad(dn(C), dn(D), D, C, c) : F.quad(dn(D), dn(C), C, D, c); k > 0 ? F.quad(dn(A), dn(B), B, A, c) : F.quad(dn(B), dn(A), A, B, c); } } },
  fence(E, ax, az, bx, bz, y, c) { const L = dist2(ax, az, bx, bz), ry = Math.atan2(-(bz - az), bx - ax), n = Math.max(1, Math.round(L / 2.2)); for (const h of [.42, .74, 1.08]) E.box(L, .05, .05, c, (ax + bx) / 2, y + h, (az + bz) / 2, ry, true); for (let i = 0; i < n; i++) { const t = (i + .5) / n; E.box(.07, 1.1, .07, c, lerp(ax, bx, t), y, lerp(az, bz, t), ry, true); } if (L > 1) At.in((ax + bx) / 2, (az + bz) / 2, ry, () => Solid.box(0, 0, L, .12, y, y + 1.1)); },
  // Lane lines, stop lines, zebra crossings and yellow boxes.
  marks(scene) {
    const E = new Fat(240), white = col('#d8d5cb', 'asphalt'), yellow = col('#c89a2e', 'asphalt'), y = CITY_Y + .022, H = (x, z) => y + hillAt(x, z);
    const line = (e, s0, s1, o, w, c, dash = 0, gap = 0) => { for (let s = s0; s < s1 - .2;) { const L = dash ? Math.min(dash, s1 - s) : s1 - s, n = Math.max(1, Math.ceil(L / 6)); let pv = null; for (let i = 0; i <= n; i++) { const p = KL.along(e, s + L * i / n), a = [p.x + p.fz * (o - w / 2), 0, p.z - p.fx * (o - w / 2)], b = [p.x + p.fz * (o + w / 2), 0, p.z - p.fx * (o + w / 2)]; a[1] = H(a[0], a[2]); b[1] = H(b[0], b[2]); if (pv) E.quad(pv[0], pv[1], b, a, c); pv = [a, b]; } s += L + (dash ? gap : 1); } };
    const X = [414.8, 461.7]; for (const e of edges) {
      if (e.makan) continue; const N = [nodes[e.a], nodes[e.b]], s0 = e.trim[0] + (N[0].live ? 5.2 : N[0].e.length > 2 ? 1 : 0), s1 = e.len - e.trim[1] - (N[1].live ? 5.2 : N[1].e.length > 2 ? 1 : 0); if (s1 - s0 < 5) continue;
      if (e.cls < 2) { line(e, s0, s1, .13, .11, white); line(e, s0, s1, -.13, .11, white); const lw = (e.half - .5) / 2; for (const d of [-1, 1]) { line(e, s0 + 2, s1 - 1, d * (lw + .25), .11, white, 2.4, 4.2); line(e, s0, s1, d * (e.half - .34), .1, yellow); } }
      else { line(e, s0, s1, 0, .11, white, e.cls === 2 ? 0 : 2.2, 3.4); if (e.cls === 2) for (const d of [-1, 1]) line(e, s0, s1, d * (e.half - .34), .1, yellow); }
      for (const k of [0, 1]) { const n = N[k]; if (!n.live || e.len < 26 || N.every(q => dist2(q.x, q.z, ...X) < 24)) continue; const s = d => { const q = KL.along(e, k ? e.len - d : d); return k ? { ...q, fx: -q.fx, fz: -q.fz } : q; }, t = e.trim[k]; for (let o = -e.half + .7; o < e.half - .5; o += 1.1) { const a = s(t + .5), b = s(t + 3.3), P = (q, u) => { const X = q.x + q.fz * u, Z = q.z - q.fx * u; return [X, H(X, Z), Z]; }; E.quad(P(a, o), P(a, o + .55), P(b, o + .55), P(b, o), white); } const a = s(t + 4.3), b = s(t + 4.68), P = (q, u) => { const X = q.x + q.fz * u, Z = q.z - q.fx * u; return [X, H(X, Z), Z]; }; E.quad(P(a, -e.half + .4), P(a, -.25), P(b, -.25), P(b, -e.half + .4), white); }
    }
    // The diagonal crossing of Bukit Bintang: two broad bands of stripes from corner to corner, and no yellow box there.
    for (const [ax, az, bx, bz] of [[405.5, 446.5, 423.6, 477], [421, 451.5, 408.5, 472.5]]) { const L = dist2(ax, az, bx, bz), fx = (bx - ax) / L, fz = (bz - az) / L; for (let s = 0; s < L; s += 1.15) { const w = 2.3, P = (d, o) => { const x = ax + fx * d - fz * o, z = az + fz * d + fx * o; return [x, y + .006, z]; }, q = [P(s, -w), P(s, w), P(s + .58, w), P(s + .58, -w)]; if (bx < ax && Math.abs(s - L / 2) < 3.6 || !q.every(p => kindAt(p[0], p[2]) === 0)) continue; E.quad(...q, white); } }
    // Yellow boxes on the big crossings.
    for (const n of nodes) if (n.live && dist2(n.x, n.z, ...X) > 24 && n.e.filter(e => e.cls < 2).length > 2) { const r = Math.min(...n.e.map(e => e.trim[e.a === nodes.indexOf(n) ? 0 : 1])) - .6; if (r < 6 || hillAt(n.x, n.z)) continue; const e = n.e[0], q = KL.along(e, e.a === nodes.indexOf(n) ? 6 : e.len - 6), a0 = Math.atan2(q.x - n.x, q.z - n.z), R = Math.min(r, 11), bar = (x0, z0, x1, z1, w) => { const L = dist2(x0, z0, x1, z1), hx = (z1 - z0) / L * w / 2, hz = -(x1 - x0) / L * w / 2, T = (u, v) => [n.x + u * Math.cos(a0) + v * Math.sin(a0), y + .004, n.z - u * Math.sin(a0) + v * Math.cos(a0)]; E.quad(T(x0 - hx, z0 - hz), T(x0 + hx, z0 + hz), T(x1 + hx, z1 + hz), T(x1 - hx, z1 - hz), yellow); E.quad(T(x0 + hx, z0 + hz), T(x0 - hx, z0 - hz), T(x1 - hx, z1 - hz), T(x1 + hx, z1 + hz), yellow); }; for (const [a, b, c, d] of [[-R, -R, R, -R], [R, -R, R, R], [R, R, -R, R], [-R, R, -R, -R]]) bar(a, b, c, d, .16); for (let k = -R * 2 + 2.4; k < R * 2; k += 2.4) { const u0 = Math.max(-R, k - R), u1 = Math.min(R, k + R); if (u1 - u0 < .5) continue; bar(u0, u0 - k, u1, u1 - k, .13); bar(u0, k - u0, u1, k - u1, .13); } }
    for (const b of E.all) for (let i = 0; i < b.n; i++) { b.q[i * 4] = 0; b.q[i * 4 + 1] = 127; b.q[i * 4 + 2] = 0; } scene.add(this.lines = E.build(GFX.surface({ userUp: true, roughness: .8, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }, false, true), 420, false));
  }
};

/* ---------- builder ---------- */
function buildWorld(scene) {
  Hall.mark(); KL.begin(); const K = KL.K, R = RNG(20240), B = new Fat(), T = new Fat(), glow = [], pools = new Batch(), props = [], trees = { palm: [], round: [], pine: [], rain: [], wild: [] }; scene.add(W.group);
  const S = K.sites, y = CITY_Y + KERB, G1 = hx4('#cccccc'), G2 = hx4('#888888'), dark = col('#26292c'), steel = col('#868d91', 'steel'), white = col('#d6d3c9', 'plaster'), concrete = col('#b9b5ab', 'concrete'), yellow = col('#a98435', 'asphalt');
  Ground.build(W.group); Ground.marks(W.group);
  Build.B = B; Build.T = T; Build.dark = col('#1c1e20'); Build.tar = col('#5a5752', 'asphalt'); Kit.load(); City.swap();
  const c = { scene, B, T, R, props, glow, pools, trees, steel, dark, white, concrete, yellow, y, G1, G2 };
  c.board = (w, h, x, y, z, ry, W2, H2, draw, lit = 1) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), null), t = canvasTex(W2, H2, draw, false); m.material = new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: .1, roughness: .5 }); m.material.userData.lit = lit; m.position.set(At.X(x, z), y, At.Z(x, z)); m.rotation.y = ry + (At.on ? At.ry : 0); W.group.add(m); (W.signs = W.signs || []).push(m.material); return m; };
  c.sign = (text, x, y, z, w, h, ry, bg, fg) => { c.board(w, h, x, y, z, ry, 1024, Math.round(1024 * h / w), (g, a, b) => { g.fillStyle = bg; g.fillRect(0, 0, a, b); g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(12, 12, a - 24, b - 24); word(g, text, a / 2, b / 2 + 4, b * .62, fg, a - 70); }); B.box(w + .3, h + .3, .2, dark, x - Math.sin(ry) * .14, y - h / 2 - .15, z - Math.cos(ry) * .14, ry); };
  c.tree = (k, x, z, s = 1) => { if (!Hall.clear([k, x, z])) return; if (dist2(x, z, 414.8, 461.7) < 31 || dist2(x, z, 463, 480) < 44) { R(); R(); return; } if (kindAt(x, z) === 10) City.pit(c, x, z); trees[k].push([x, groundAt(x, z, terrainH(x, z) + 1.2), z, s * R.r(.85, 1.2), R() * TAU]); Solid.post(x, z, .28 * Math.min(s, 1.4), terrainH(x, z) - 1, terrainH(x, z) + 4); };
  City.build(c, K); City.places(c, S); City.streets(c, K); City.green(c, K); Square.build(c); Landmarks.build(c, K); Square.crystal(c); Square.mrt(c); City.dress(c);
  mats.plain = GFX.surface({}); W.group.add(B.build(mats.plain)); W.group.add(W.fine = T.build(mats.plain, 330)); W.group.add(W.rails = Ground.fences.build(mats.plain, 240, false)); W.signs = W.signs || []; Build.hang(W.group);
  Probe.show(W.group); buildTrees(trees); buildProps(props.filter(p => Home.clear(p) && Hall.clear(p)), pools, glow); Occ.init(); Grass.init(scene); Turf.map(Ground.green, Flora.spots); Ground.green = null; Turf.init(scene); buildMap(); buildSky(scene); buildSea(scene); Probe.show(W.sky, ...W.suns, ...W.lamps, W.hemi, W.lampPools); KL.K = null;
}
// Fine trim, rails and painted lines are only drawn where they can be seen.
W.near = cam => { for (const G of [W.fine, W.rails, Ground.lines]) if (G) for (const m of G.children) { const s = m.geometry.boundingSphere; m.visible = dist2(s.center.x, s.center.z, cam.position.x, cam.position.z) - s.radius < G.userData.far; } };

// Street furniture that can be knocked flying.
const Props = { items: [], spin: [], live: [], hash: new Map(), meshes: {} };
function buildProps(list, pools, glow) {
  // Four chairs to every hawker table.
  list = list.flatMap(p => City.CHAIRS[p[0]] ? [p, ...City.CHAIRS[p[0]].map(([a, r, c], i) => { const q = p[3] + a + Math.sin(p[1] * 7 + i * 3) * .07; return ['mono', p[1] + Math.sin(q) * r, p[2] + Math.cos(q) * r, q + Math.PI + Math.sin(p[2] * 5 + i * 2) * .22, { t: c }]; })] : [p]);
  const n = {}; for (const p of list) n[p[0]] = (n[p[0]] || 0) + 1; const FIX = { planter: [1.8, .7, 0, 1], shelter: [4.1, .25, -.58, 2.5], ubox: [.52, .43, 0, 1.1], ubox2: [.92, .43, 0, 1.1], plantb: [1.25, .47, 0, .5], barrier: [1.54, .6, 0, .83], ccar: [1.7, 4.3, 0, 1.35], vend: [1, .78, 0, 1.86], moss: [1.5, 1.5, 0, .8], stump: [1, 1, 0, .5], dbra: null, cfan: null, bana: null, cboard: null, pump: [.95, .62, 0, 1.92], manhole: null }; const RAD = { bench: .9, cafe: .8, umb: .3, news: .8, fence: 1, planter: .9, shelter: 2, rtab: .85, mamak: .65, mgb: .4, mono: .28, lpg: .2, bask: .22, pota: .3 }, rr = RNG(5);
  for (const k in n) { const sc = Scan.G[k], g0 = sc ? sc[0] : Kit.G['P_' + k], hh = sc ? Scan.I[k].h : Kit.info['P_' + k].h, g = new THREE.BufferGeometry(), A = new Uint8Array(n[k] * 4), T = new Uint8Array(n[k] * 4); g.index = g0.index; for (const a in g0.attributes) g.setAttribute(a, g0.attributes[a]); for (let i = 0; i < n[k]; i++) { A.set([200, 200, 200, Math.floor(rr() * 256)], i * 4); T.set(hx4(Build.trim[i % 8]), i * 4); } g.setAttribute('iA', new THREE.InstancedBufferAttribute(A, 4, true)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(T, 4, true)); const I = new THREE.InstancedMesh(g, sc ? Scan.solid : Kit.propMat, n[k]); if (sc) { const J = I.lite = new THREE.InstancedMesh(sc[1], Scan.solid, n[k]); J.castShadow = J.receiveShadow = true; J.frustumCulled = false; J.count = 0; W.group.add(J); Probe.show(J); for (const m of [I, J]) { m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n[k] * 3).fill(1), 3); m.instanceColor.setUsage(THREE.DynamicDrawUsage); } } else g.setAttribute('uSize', new THREE.BufferAttribute(new Float32Array(g0.attributes.position.count).fill(hh), 1)); I.receiveShadow = true; I.castShadow = true; I.frustumCulled = false; I.userData = { n: 0, M: new Float32Array(n[k] * 16), A: A.slice(), T: T.slice(), C: new Float32Array(n[k] * 3).fill(1), far: hh >= 4 ? 260 : k === 'ccar' ? 190 : k === 'manhole' ? 60 : 95 }; Props.meshes[k] = I; W.group.add(I); }
  const warm = col('#ffb95e');
  for (const [k, x, z, ry, o] of list) {
    const y = o && o.y !== undefined ? o.y : groundAt(x, z, Math.max(4, terrainH(x, z) + 1.4)), I = Props.meshes[k], it = { k, i: I.userData.n++, x, y, z, rx: 0, ry, rz: 0, r: RAD[k] || .35, fixed: k in FIX }; if (FIX[k]) { const c = Math.abs(Math.cos(ry)), s = Math.abs(Math.sin(ry)), [w, d, o, H] = FIX[k]; it.solid = Solid.box(x + Math.sin(ry) * o, z + Math.cos(ry) * o, w * c + d * s, w * s + d * c, y, y + H); } if (o && o.t) { const q = col(o.t); I.userData.C.set([q.r, q.g, q.b], it.i * 3); } if (o && o.spin) Props.spin.push(it); Props.items.push(it); Props.set(it);
    const key = Solid.key(Math.floor(x / 20), Math.floor(z / 20)); if (!Props.hash.has(key)) Props.hash.set(key, []); Props.hash.get(key).push(it);
    if (k === 'lamp') { const X = x + Math.sin(ry) * 1.5, Z = z + Math.cos(ry) * 1.5; it.pool = pools.p.length; pools.quad([X - 7, y + .05, Z + 7], [X + 7, y + .05, Z + 7], [X + 7, y + .05, Z - 7], [X - 7, y + .05, Z - 7], warm); it.glow = glow.length; glow.push([X, y + 6.1, Z, 0]); }
  }
  const spot = canvasTex(128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); for (let k = 0; k <= 16; k++) { const q = k / 16; r.addColorStop(q, `rgba(255,255,255,${((Math.exp(-q * 4.6) - Math.exp(-4.6)) / (1 - Math.exp(-4.6))).toFixed(4)})`); } g.fillStyle = r; g.fillRect(0, 0, 128, 128); }, false); W.spot = spot;
  const pm = new THREE.MeshBasicMaterial({ map: spot, vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }); W.lampPools = pools.mesh(pm, false, false); W.lampPools.renderOrder = 2; W.group.add(W.lampPools);
  const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(glow.flatMap(g => g.slice(0, 3))), 3)); gg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(glow.flatMap(g => g[3] ? [1, .08, .04] : [1, .66, .3])), 3));
  W.lampGlow = new THREE.Points(gg, new THREE.PointsMaterial({ map: spot, size: 5, vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); W.lampGlow.frustumCulled = false; W.group.add(W.lampGlow);
}
Props.set = it => { const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(it.rx, it.ry, it.rz, 'YXZ')).setPosition(it.x, it.y, it.z); const u = Props.meshes[it.k].userData; m.toArray(u.M, it.i * 16); u.dirty = true; };
// Street furniture: only what stands near enough to be seen goes to the graphics chip.
Props.range = 1; Props.at = new THREE.Vector3(1e6, 0, 0);
Props.cull = cam => {
  const c = cam.position, all = Props.at.distanceToSquared(c) > 9 || Props.was !== Props.range; if (all) { Props.at.copy(c); Props.was = Props.range; }
  for (const k in Props.meshes) { const I = Props.meshes[k], u = I.userData; if (!all && !u.dirty) continue; u.dirty = false; const R = (u.far * Props.range + 3) ** 2, a = I.geometry.attributes, o = I.instanceMatrix.array, M = u.M, J = I.lite, near = J ? (24 * Props.range) ** 2 : 0; let n = 0, m = 0; for (let i = 0; i < u.n; i++) { const j = i * 16, x = M[j + 12] - c.x, y = M[j + 13] - c.y, z = M[j + 14] - c.z; const dd = x * x + y * y + z * z; if (dd > R) continue; if (J && dd > near) { const t = J.instanceMatrix.array; for (let q = 0; q < 16; q++) t[m * 16 + q] = M[j + q]; for (let q = 0; q < 3; q++) J.instanceColor.array[m * 3 + q] = u.C[i * 3 + q]; m++; continue; } if (J) for (let q = 0; q < 3; q++) I.instanceColor.array[n * 3 + q] = u.C[i * 3 + q]; for (let q = 0; q < 16; q++) o[n * 16 + q] = M[j + q]; for (let q = 0; q < 4; q++) { a.iA.array[n * 4 + q] = u.A[i * 4 + q]; a.iB.array[n * 4 + q] = u.T[i * 4 + q]; } n++; } if (J) { J.count = m; J.visible = m > 0; J.instanceMatrix.needsUpdate = J.instanceColor.needsUpdate = I.instanceColor.needsUpdate = true; } I.count = n; I.visible = n > 0; I.instanceMatrix.needsUpdate = a.iA.needsUpdate = a.iB.needsUpdate = true; }
};
Props.hit = (x, z, r, vx, vz) => {
  const sp = Math.hypot(vx, vz); if (sp < 3.5) return 0; let n = 0;
  for (let i = Math.floor((x - r) / 20); i <= Math.floor((x + r) / 20); i++) for (let j = Math.floor((z - r) / 20); j <= Math.floor((z + r) / 20); j++) for (const it of Props.hash.get(Solid.key(i, j)) || []) {
    if (it.k === 'pump' && !it.down && sp > 9 && dist2(it.x, it.z, x, z) < r + .95) { Heist.blow(it, true); continue; } if (it.down || it.fixed || dist2(it.x, it.z, x, z) > r + it.r) continue; it.down = true; n++;
    it.v = [vx * rand(.6, .95), 3 + sp * .16, vz * rand(.6, .95)]; it.w = [rand(-5, 5), rand(-3, 3), rand(-5, 5)]; it.t = 0; it.base = it.y; Props.live.push(it);
    if (it.k === 'lamp') Street.dark(it); Street.burst(it, vx, vz); Sound.crash(.35, x, z);
  }
  return n;
};
Props.update = dt => { for (const p of Props.spin) if (dist2(p.x, p.z, Game.focus.x, Game.focus.z) < 40) { p.ry += dt * 5.5; Props.set(p); } for (let i = Props.live.length - 1; i >= 0; i--) { const p = Props.live[i]; p.t += dt; p.v[1] -= 16 * dt; p.x += p.v[0] * dt; p.y += p.v[1] * dt; p.z += p.v[2] * dt; p.rx += p.w[0] * dt; p.ry += p.w[1] * dt; p.rz += p.w[2] * dt; const g = terrainH(p.x, p.z) + .2; if (p.y < g) { p.y = g; p.v[1] *= -.35; p.v[0] *= .6; p.v[2] *= .6; p.w = p.w.map(v => v * .5); if (p.t > 1.2) { p.rx = Math.round(p.rx / Math.PI - .5) * Math.PI + Math.PI / 2; p.rz = 0; p.down = 'lying'; Props.live.splice(i, 1); } } Props.set(p); } };

/* ---------- map image ---------- */
const MAP_S = 1;
function buildMap() {
  const c = document.createElement('canvas'); c.width = X1 - X0; c.height = Z1 - Z0; const g = c.getContext('2d'), im = g.createImageData(MW, MH), C = [[251, 248, 238], [206, 201, 188], [187, 199, 160], [143, 184, 108], [222, 211, 190], [196, 120, 92], [226, 214, 188], [112, 158, 92], [112, 168, 196], [92, 164, 204], [190, 185, 172]];
  for (let i = 0; i < MW * MH; i++) { const q = C[KL.kind[i]]; im.data[i * 4] = q[0]; im.data[i * 4 + 1] = q[1]; im.data[i * 4 + 2] = q[2]; im.data[i * 4 + 3] = 255; }
  g.fillStyle = '#c3bfae'; g.fillRect(0, 0, c.width, c.height); g.putImageData(im, MX0 - X0, MZ0 - Z0); g.translate(-X0, -Z0); for (const [x, z, ry, w, d, h] of City.list) { g.save(); g.translate(x, z); g.rotate(-ry); g.fillStyle = h > 60 ? '#8f8b86' : h > 25 ? '#a39e95' : '#b3ab9d'; g.fillRect(-w / 2, -d / 2, w, d); g.restore(); }
  g.fillStyle = '#7d6f86'; for (const k in City.land) { const P = City.land[k]; g.beginPath(); for (let i = 0; i < P.length; i += 2) g.lineTo(P[i], P[i + 1]); g.closePath(); g.fill(); } W.map = c;
}
const districtAt = (x, z) => { let b = 'Kuala Lumpur', bd = 1e9; for (const [n, a, c, r] of KL.dis) { const d = dist2(x, z, a, c) / r; if (d < bd) { bd = d; b = n; } } return b; };

/* ---------- sky, sea, light ---------- */
const NOISE = `float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}`;
const U = { sun: { value: new THREE.Vector3(0, 1, 0) }, top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunC: { value: new THREE.Color() }, cloud: { value: new THREE.Color() }, night: { value: 0 }, time: { value: 0 }, eye: { value: new THREE.Vector3() }, hmap: { value: null }, fogD: { value: .0011 } };
function buildSea(scene) {
  const t = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1, THREE.RGBAFormat); t.needsUpdate = true; U.hmap.value = t;
  // Fountains: still pools with rings on them, and thin curtains of falling water between the bowls.
  const vs = 'varying vec3 w;varying vec2 q;varying vec3 o;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;q=uv;o=position;gl_Position=projectionMatrix*viewMatrix*p;}', end = '\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}', hd = NOISE + 'varying vec3 w,o;varying vec2 q;uniform vec3 sun,top,hor,sunC,eye;uniform float time,night;';
  const pool = new THREE.ShaderMaterial({ uniforms: U, transparent: true, vertexShader: vs, fragmentShader: hd + 'float hh(vec2 p){float r=length(p);return sin(r*17.-time*9.)*.35*exp(-r*.35)+ns(p*4.+time*1.3)*.5+ns(p*9.-time*1.7)*.3;}void main(){vec2 p=o.xz;float a=hh(p);vec3 n=normalize(vec3(a-hh(p+vec2(.03,0.)),.32,a-hh(p+vec2(0.,.03)))),v=normalize(eye-w);float f=.04+.96*pow(1.-max(dot(n,v),0.),4.);vec3 r=reflect(-v,n);r.y=abs(r.y);float d=1.-night*.93;vec3 c=mix(vec3(.05,.16,.16),vec3(.11,.24,.22),a*.5+.3)*d;c=mix(c,mix(hor,top,pow(r.y,.55)),f*.8)+sunC*pow(max(dot(r,sun),0.),180.)*2.5;gl_FragColor=vec4(c,mix(.72,.96,f));' + end });
  const fall = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: vs, fragmentShader: hd + 'void main(){float u=q.x*150.,t=1.-q.y,s=ns(vec2(u,t*3.5-time*4.2))*.6+ns(vec2(u*2.7,t*9.-time*7.))*.4;float a=smoothstep(.38+t*.16,.78,s)*(.75-.25*t)+.06;gl_FragColor=vec4((hor*.75+.28)*(1.-night*.88)+sunC*.06,a);' + end });
  const G = new Map(), geo = (k, f) => G.get(k) || (G.set(k, f()), G.get(k)); for (const [x, y, z] of W.founts || []) for (const [k, h, f, M] of [['a', .6, () => new THREE.CircleGeometry(4.78, 64).rotateX(-Math.PI / 2), pool], ['b', 2.07, () => new THREE.CircleGeometry(1.6, 40).rotateX(-Math.PI / 2), pool], ['c', 3.07, () => new THREE.CircleGeometry(.75, 32).rotateX(-Math.PI / 2), pool], ['d', 1.36, () => new THREE.CylinderGeometry(1.8, 1.98, 1.53, 72, 1, true), fall], ['e', 2.6, () => new THREE.CylinderGeometry(.92, 1.06, 1.04, 48, 1, true), fall]]) { const e = new THREE.Mesh(geo(k, f), M); e.position.set(x, y + h, z); e.renderOrder = M === fall ? 3 : 2; scene.add(e); }
  const sea = Water.init(); sea.visible = false; W.sea.visible = false; scene.add(sea); Lake.init();
}
