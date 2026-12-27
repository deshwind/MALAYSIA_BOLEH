'use strict';
// Leaves out what stands behind buildings. Looks all the way round from the camera and notes, for every direction and for a set of distances,
// how high the nearer buildings reach; anything further away that stays below that line cannot be seen and is never sent to the graphics chip.
const Occ = {
  N: 1024, S: [14, 22, 32, 46, 64, 88, 120, 165, 230, 320, 450, 640], L: [], on: true, n: 0,
  init() {
    // Buildings only: what is low or open underneath, such as canopies and houses on stilts, hides nothing.
    for (const [x, z, ry, w, d, h, st, H] of City.list) { const t = H || h, in_ = st === 'M' ? 2.9 : 1.3; if (t < 8 || w < 7 || d < 7 || st === 'H') continue; this.L.push({ x, z, c: Math.cos(ry), s: Math.sin(ry), a: w / 2 - in_, b: d / 2 - in_, t: CITY_Y + KERB + hillAt(x, z) + t - 1.2, r: Math.hypot(w, d) / 2 }); }
    this.L = this.L.filter(o => o.a > 1.5 && o.b > 1.5); this.H = new Float32Array(this.N * this.S.length); this.at = new THREE.Vector3(1e9, 0, 0);
  },
  // The skyline is drawn again whenever the camera has moved a step.
  look(eye) {
    this.live = this.on && !(Venue.cam > .5); if (!this.live || eye.distanceToSquared(this.at) < .16) return; this.at.copy(eye); const { N, S, H } = this, K = N / TAU, ex = eye.x, ey = eye.y, ez = eye.z; H.fill(-99);
    for (const o of this.L) {
      const dx = o.x - ex, dz = o.z - ez, D = Math.hypot(dx, dz); if (D - o.r > S[S.length - 1] - 20) continue; const lx = -dx * o.c + dz * o.s, lz = -dx * o.s - dz * o.c; if (Math.abs(lx) < o.a + .3 && Math.abs(lz) < o.b + .3) continue;
      const mid = Math.atan2(dx, dz); let a0 = 9, a1 = -9, far = 0; for (let i = 0; i < 4; i++) { const u = i & 1 ? o.a : -o.a, v = i & 2 ? o.b : -o.b, px = dx + u * o.c + v * o.s, pz = dz - u * o.s + v * o.c; let q = Math.atan2(px, pz) - mid; if (q > Math.PI) q -= TAU; else if (q < -Math.PI) q += TAU; if (q < a0) a0 = q; if (q > a1) a1 = q; far = Math.max(far, px * px + pz * pz); }
      far = Math.sqrt(far); let k = 0; while (k < S.length && S[k] < far) k++; if (k === S.length) continue; const b0 = Math.ceil((mid + a0) * K), b1 = Math.floor((mid + a1) * K), up = o.t > ey; let last = 0;
      for (let b = b0; b <= b1; b++) {
        const A = b / K, sx = Math.sin(A), sz = Math.cos(A), ux = sx * o.c - sz * o.s, uz = sx * o.s + sz * o.c; let t0 = -1e9, t1 = 1e9; if (Math.abs(ux) > 1e-6) { const p = (-o.a - lx) / ux, q = (o.a - lx) / ux; t0 = Math.max(t0, Math.min(p, q)); t1 = Math.min(t1, Math.max(p, q)); } if (Math.abs(uz) > 1e-6) { const p = (-o.b - lz) / uz, q = (o.b - lz) / uz; t0 = Math.max(t0, Math.min(p, q)); t1 = Math.min(t1, Math.max(p, q)); }
        const v = t1 <= t0 || t0 <= 0 ? -99 : (o.t - ey) / (up ? t0 : t1); if (b > b0) { const i = k * N + ((b - 1) % N + N) % N, m = Math.min(v, last); if (m > H[i]) H[i] = m; } last = v;
      }
    }
    for (let k = 1; k < S.length; k++) for (let i = 0, p = (k - 1) * N, q = k * N; i < N; i++) if (H[p + i] > H[q + i]) H[q + i] = H[p + i];
  },
  // Is a thing of radius r, reaching up to height top, out of sight?
  hidden(x, z, r, top) {
    if (!this.live) return false; const e = this.at, dx = x - e.x, dz = z - e.z, d = Math.hypot(dx, dz), n = d - r - .5, S = this.S; if (n < S[0]) return false; let k = S.length - 1; while (S[k] > n) k--; const N = this.N, K = N / TAU, a = Math.atan2(dx, dz), w = Math.asin(Math.min(1, (r + .5) / d)), h = top + .3 - e.y, s = h > 0 ? h / n : h / (d + r), o = k * N, H = this.H; for (let b = Math.floor((a - w) * K), q = Math.floor((a + w) * K); b <= q; b++) if (H[o + ((b % N) + N) % N] <= s) return false; this.n++; return true;
  }
};
