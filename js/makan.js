'use strict';
// Supper: the food street of Jalan Alor, closed to cars, and the mamak that never shuts. Kitchens on the pavement, tables on the road, lanterns overhead.
Object.assign(TRADE, {
  wok: { t: 'cook on Jalan Alor', who: 'the cook', at: 'none', look: ['chef', 'm3', 'f6', 'm2'], h: [], n: 0, gripe: ['Everybody wants extra chilli. Then everybody wants extra water.', 'Thirty years at this wok. My right arm is ten years younger than my left.'] },
  sate: { t: 'satay seller on Jalan Alor', who: 'the satay seller', at: 'none', look: ['m2', 'm3', 'm6'], h: [], n: 0, gripe: ['The smoke follows me home, lah. My cat loves me for it.', 'Ten sticks, they say. Then they count my ten sticks. Twice.'] },
  durian: { t: 'durian seller on Jalan Alor', who: 'the durian seller', at: 'none', look: ['m2', 'm9'], h: [], n: 0, gripe: ['Hotel ban durian, bus ban durian, train ban durian. My stall never ban anybody.', 'You knock, you listen, you smell. Same as choosing a husband.'] },
  mamak: { t: 'teh tarik man at the mamak', who: 'the teh tarik man', at: 'none', look: ['m5', 'm8', 'm1'], h: [], n: 0, gripe: ['One metre pull, not a drop on the floor. Okay, one drop.', 'We are open twenty-four hours. Even we do not know when we sleep.'] },
  eater: { t: 'here for supper', at: 'none', h: [], n: 0, gripe: ['I said I only want to look. That was four plates ago.', 'Diet starts tomorrow. Tomorrow also got satay.', 'Parking took longer than eating, I tell you.'] }
});
// Name, price in ringgit, health, what it looks like in the hand.
const FOOD = {
  sate: [['ten sticks of satay ayam', 12, 40, 'satay'], ['ten sticks of satay daging', 14, 46, 'satay'], ['ketupat and peanut sauce', 5, 18, 'tray']],
  durian: [['a box of Musang King', 45, 90, 'tray'], ['a box of D24', 25, 60, 'tray'], ['a fresh coconut', 7, 24, 'cup']],
  wok: [
    ['Char Kuey Teow Ah Huat', '#a3161a', [['a plate of char kuey teow', 10, 45, 'tray'], ['a plate of Hokkien mee', 12, 48, 'tray'], ['a glass of lime juice', 4, 14, 'cup']]],
    ['Ikan Bakar Mak Teh', '#1f5f8a', [['grilled stingray in banana leaf', 18, 60, 'tray'], ['sambal squid', 16, 50, 'tray'], ['a glass of sirap bandung', 4, 14, 'cup']]],
    ['Chicken Wing Uncle Wong', '#c9431a', [['four grilled chicken wings', 14, 50, 'satay'], ['a bowl of cendol', 6, 22, 'tray'], ['a glass of barley water', 3, 12, 'cup']]],
    ['Nasi Lemak Kak Yah', '#1f7a4c', [['nasi lemak with fried chicken', 11, 50, 'tray'], ['otak-otak, five sticks', 8, 28, 'satay'], ['a glass of teh O ais limau', 3, 12, 'cup']]],
    ['Tom Yam Seafood Selera', '#d4531f', [['a bowl of tom yam', 13, 48, 'tray'], ['kerabu mangga', 8, 26, 'tray'], ['a glass of watermelon juice', 5, 18, 'cup']]],
    ['Dim Sum & Pau Hoi Tin', '#b3221a', [['a basket of siu mai', 9, 32, 'tray'], ['a big pau', 5, 22, 'tray'], ['a glass of chrysanthemum tea', 3, 12, 'cup']]],
    ['Lok Lok Station', '#f2c230', [['six sticks of lok-lok', 9, 34, 'satay'], ['fried bean curd', 6, 22, 'tray'], ['a glass of soya bean milk', 3, 12, 'cup']]]
  ],
  mamak: [['a teh tarik', 2, 14, 'cup'], ['a roti canai with dhal', 2, 20, 'tray'], ['nasi lemak ayam', 9, 46, 'tray'], ['a mee goreng mamak', 8, 40, 'tray'], ['a teh O ais limau', 3, 14, 'cup'], ['a roti tisu, as tall as you', 6, 26, 'tray']]
};
const Makan = {
  get sights() { const e = edges.filter(e => e.makan).sort((a, b) => b.len - a.len)[0], p = KL.along(e, e.len / 2), m = Hall.mamak; return [{ k: 'alor', n: 'Jalan Alor', i: 'A', c: '#b0481a', x: p.x, z: p.z }, { k: 'mamak', n: 'Mamak', i: 'N', c: '#1a7f86', x: m[0], z: m[1] + m[3] / 2 - 3 }]; },
  spots: [], stalls: [], bulbs: [], seats: [], tubes: null, t: 0, st: 0, lanes: [],
  on(x, z) { if (!this.lanes.length || !onRoad(x, z)) return false; const q = nearestEdge(x, z); return !!q.e.makan; },
  /* ---------- building the food street ---------- */
  street(c, e) {
    const { R, props, pools, glow, B, y } = c, H = e.half, a = e.trim[0] + 3, b = e.len - e.trim[1] - 3, dark = c.dark, red = col('#68402a'), warm = col('#6b5234'), side = (s, o) => { const p = KL.along(e, s), q = o < 0 ? -1 : 1; return [p.x + p.fz * o, p.z - p.fx * o, Math.atan2(-p.fz * q, p.fx * q), p]; }, far = [204, 204, 204, 1], G2 = hx4('#888888'), pool = (x, z, r, q, h) => pools.quad([x - r, h, z + r], [x + r, h, z + r], [x + r, h, z - r], [x - r, h, z - r], q);
    this.lanes.push([e, a, b]); let wk = this.wk || 0;
    // Kitchens stand on the pavement and face the road; the cook works behind the counter.
    for (const q of [-1, 1]) for (let s = a + 2 + R() * 2; s < b - 3;) {
      const r = R(), k = r < .62 ? 'wok' : r < .86 ? 'sate' : 'durian', w = { wok: 4, sate: 3, durian: 2.3 }[k], o = H + { wok: 1.5, sate: 1.15, durian: .95 }[k], [x, z, ry] = side(s + w / 2, q * o), S = Math.sin(ry), C = Math.cos(ry), at = (u, v) => [x + C * u + S * v, z - S * u + C * v], ok = [[0, 0], [-w / 2 + .4, -.6], [w / 2 - .4, -.6]].every(([u, v]) => { const [X, Z] = at(u, v); return kerbAt(X, Z) > .15 && Solid.free(X, Z, .35); });
      if (!ok) { s += 1.2; continue; } const Y = y + hillAt(x, z), ch = Kit.chunk(260), st = { k, x, z, y: Y, yaw: ry, i: 0 }; Kit.add(ch, { wok: 'P_stall', sate: 'P_gerai', durian: 'P_durian' }[k], x, Y, z, ry, 1, 1, 1, hx4('#cccccc'), G2);
      At.in(x, z, ry, () => { if (k === 'wok') { Solid.box(0, .74, 3.6, .72, Y, Y + 1); Solid.box(0, -.78, 3.2, .6, Y, Y + 1); Solid.box(0, -1.12, 3.6, .1, Y, Y + 2.5); } else if (k === 'sate') Solid.box(0, 0, 2.1, .9, Y, Y + 1.5); else Solid.box(0, 0, 1.8, .8, Y, Y + 1.1); });
      if (k === 'wok') { const F = FOOD.wok[wk++ % FOOD.wok.length], [X, Z] = at(0, 1.235); st.name = F[0]; st.menu = F[2]; Build.signs.push([F[0], X, Y + 2.24, Z, ry, 3.3, .36, F[1]]); } else st.menu = FOOD[k]; const [fx, fz] = at(0, 1.9); this.stalls.push(st); pool(fx, fz, 3.6, warm, Y + .05); pool(fx, fz, 3.6, warm, Y - KERB + .05); this.bulbs.push({ x: at(0, .9)[0], y: Y + 2.4, z: at(0, .9)[1], c: 0xffdfb0 }); s += w + (R() < .45 ? R.r(1.6, 3.4) : .5);
    }
    this.wk = wk;
    // Red tables along both edges of the road, four metres left open in the middle.
    for (const q of [-1, 1]) for (let s = a + 1.5 + R() * 2; s < b - 1; s += R.r(2.95, 3.5)) { if (R() < .1) continue; const [x, z, ry] = side(s, q * (H - 1.38 + R.r(-.12, .12))), k = R() < .8 ? 'rtab' : 'mamak'; if (Solid.free(x, z, 1)) props.push([k, x, z, ry + R.r(-.5, .5)]); }
    // Lanterns: strings across the road and along both sides, on thin poles.
    let pv = null; for (let s = a, n = Math.max(2, Math.round((b - a) / 8.6)), i = 0; i <= n; i++, s = a + (b - a) * i / n) {
      const [x0, z0, , p] = side(s, H + .22), [x1, z1] = side(s, -H - .22), Y = CITY_Y + hillAt(p.x, p.z), ch = Kit.chunk(260), W2 = H * 2 + .44; for (const [x, z] of [[x0, z0], [x1, z1]]) { B.cyl(.045, .04, 4.85, 8, dark, x, Y, z); Solid.post(x, z, .07, Y, Y + 4); } Kit.add(ch, 'P_lant', p.x, Y + .15, p.z, Math.atan2(p.fx, p.fz), W2 / 8, 1, 1, far, G2);
      this.bulbs.push({ x: p.x, y: Y + 4.1, z: p.z, c: 0xb8623a }); pool(p.x, p.z, 7, red, CITY_Y + .055); glow.push([p.x, Y + 4.1, p.z, 1]); if (pv) for (const [A, D] of [[pv[0], [x0, z0]], [pv[1], [x1, z1]]]) Kit.add(ch, 'P_lant', (A[0] + D[0]) / 2, Y + .15, (A[1] + D[1]) / 2, Math.atan2(-(D[1] - A[1]), D[0] - A[0]), dist2(A[0], A[1], D[0], D[1]) / 8, 1, 1, far, G2); pv = [[x0, z0], [x1, z1]];
    }
    // Bins and boxes behind the kitchens.
    for (let s = a + 4; s < b - 4; s += R.r(9, 16)) { const [x, z, ry] = side(s, (R() < .5 ? -1 : 1) * (H + 3.1)); if (kerbAt(x, z) > 1 && Solid.free(x, z, .4)) props.push([R.pick(['mgb', 'mgb', 'crate', 'can', 'box']), x, z, ry]); }
    if (e.len > 60) { this.gate(c, e, a - 1.5, 1); this.gate(c, e, b + 1.5, -1); }
  },
  // The red gateway with the name of the street.
  gate(c, e, s, d) {
    const p = KL.along(e, s), H = e.half + .5, yaw = Math.atan2(-p.fx * d, -p.fz * d), Y = CITY_Y + hillAt(p.x, p.z), red = col('#a11d18', 'plaster'), gold = col('#c99a3a', 'steel'), tile = col('#2f6b4a', 'roof'); At.in(p.x, p.z, yaw, () => {
      const { B } = c; for (const u of [-H, H]) { B.box(.9, .7, .9, col('#a8a297', 'concrete'), u, Y, 0); B.cyl(.27, .25, 5.6, 20, red, u, Y + .6, 0); B.cyl(.31, .31, .16, 20, gold, u, Y + 1, 0); B.cyl(.31, .31, .16, 20, gold, u, Y + 5.6, 0); Solid.box(u, 0, .9, .9, Y, Y + 6); }
      B.box(H * 2 + 1.6, .34, .4, red, 0, Y + 6.05, 0); B.box(H * 2 + 1, .26, .34, red, 0, Y + 4.55, 0); for (let u = -H + .8; u < H - .4; u += 1.05) B.box(.12, 1.25, .16, gold, u, Y + 4.8, -.02);
      for (const k of [-1, 1]) B.quad([-H - 1.5, Y + 6.35, k * 1], [H + 1.5, Y + 6.35, k * 1], [H + .9, Y + 7.15, 0], [-H - .9, Y + 7.15, 0], tile), B.quad([H + 1.5, Y + 6.33, k * 1], [-H - 1.5, Y + 6.33, k * 1], [-H - .9, Y + 7.12, 0], [H + .9, Y + 7.12, 0], tile); B.cyl(.13, .13, .01, 6, gold, 0, Y + 7.15, 0); B.geo(new THREE.CylinderGeometry(.13, .13, H * 2 + 1.9, 14), gold, 0, Y + 7.18, 0, 0, 0, Math.PI / 2);
      for (const k of [0, Math.PI]) c.board(6.4, 1.2, 0, Y + 5.42, k ? -.24 : .24, k, 1280, 240, (g, a, b) => { const q = g.createLinearGradient(0, 0, 0, b); q.addColorStop(0, '#8d1410'); q.addColorStop(1, '#b82418'); g.fillStyle = q; g.fillRect(0, 0, a, b); g.strokeStyle = '#f0c24a'; g.lineWidth = 9; g.strokeRect(14, 14, a - 28, b - 28); word(g, 'JALAN ALOR', a / 2, 104, 128, '#ffe08a', a - 120); word(g, 'SYURGA MAKANAN  ·  FOOD STREET  ·  美食街', a / 2, 194, 44, '#fff3d6', a - 160); });
      B.box(6.7, 1.44, .3, gold, 0, Y + 4.7, 0);
    });
  },
  /* ---------- the mamak ---------- */
  mamak(c, s) {
    const { B, T, props, y, sign, pools, G1, G2, glow } = c, X = s[0], Z = s[1], w = 25, z0 = Z - 12, zf = Z + 4.5, d = zf - z0, G = col('#b4beba', 'zinc'), pil = col('#2f7a56', 'plaster'), wall = col('#e6dfcc', 'plaster'), ch = Kit.chunk(240), tubes = this.tubes = new Batch(), wh = col('#ffffff');
    City.list.push([X, (z0 + zf) / 2, 0, w, d, 5]); B.flat(X - 14.6, Z - 12.4, X + 14.6, Z + 12.4, y + .012, col('#8a857b', 'concrete')); B.flat(X - w / 2, z0 + 3.4, X + w / 2, zf, y + .024, col('#b9ac94', 'paving')); this.hall = { x: X, z: Z, z0, zf, w };
    B.box(w, 3.9, 3.4, wall, X, y, z0 + 1.7); Solid.box(X, z0 + 1.7, w, 3.4, y - 1, y + 4.6); B.box(w - .4, 1.5, .08, col('#d9d4c8', 'paving'), X, y, z0 + 3.43); B.box(2, 2.3, .1, col('#2b2f30', 'steel'), X - 9.6, y, z0 + 3.45);
    // Tin roof on green pillars, open on three sides.
    const h0 = 4.7, h1 = 3.95; B.quad([X - w / 2 - .7, y + h1, zf + 1.2], [X + w / 2 + .7, y + h1, zf + 1.2], [X + w / 2 + .7, y + h0, z0 - .3], [X - w / 2 - .7, y + h0, z0 - .3], G); B.quad([X + w / 2 + .7, y + h1 - .1, zf + 1.2], [X - w / 2 - .7, y + h1 - .1, zf + 1.2], [X - w / 2 - .7, y + h0 - .1, z0 - .3], [X + w / 2 + .7, y + h0 - .1, z0 - .3], col('#b9bdb8', 'plaster')); Solid.box(X, (z0 + zf) / 2 + .4, w + 1.4, d + 1.6, y + 4, y + 4.8); for (let u = -w / 2 - .7; u <= w / 2 + .7; u += .9) T.box(.05, .05, d + 1.5, G, X + u, y + (h0 + h1) / 2 - .02, (z0 + zf) / 2 + .45, 0, true);
    for (const e of [-1, 1]) B.box(.12, .2, d + 1.5, col('#1c1e20'), X + e * (w / 2 + .7), y + h1 + .2, (z0 + zf) / 2 + .45); for (let i = 0; i < 5; i++) for (const q of [zf - .2, z0 + 8.6]) { const x = X - w / 2 + .2 + i * (w - .4) / 4; B.box(.3, 4, .3, pil, x, y, q); B.box(.36, .9, .36, col('#1d4f38', 'paving'), x, y, q); Solid.box(x, q, .32, .32, y, y + 4); }
    sign('RESTORAN NASI KANDAR BINTANG TIMUR', X, y + 5.1, zf + 1.35, 19, 1.5, 0, '#0f5c3a', '#ffe27a'); c.board(15, .5, X, y + 3.62, zf + 1.3, 0, 1800, 60, (g, a, b) => { g.fillStyle = '#f3efe2'; g.fillRect(0, 0, a, b); word(g, 'BUKA 24 JAM   ·   ROTI CANAI   ·   TEH TARIK   ·   NASI LEMAK', a / 2, b / 2 + 2, 48, '#a3161a', a - 60); }); B.box(15.2, .62, .08, col('#26292c'), X, y + 3.31, zf + 1.22); Game.fixed.push(['bike', X - 12.6, Z + 10.4, 2.8, '#1f5fa8'], ['bike', X - 11.3, Z + 10.5, 2.9, '#b3271e'], ['bike', X - 10, Z + 10.4, 2.75, '#26343f'], ['compact', X + 11.6, Z + 9.6, Math.PI, '#e9e6dc']);
    // Kitchen counters, and the price list on the wall above them.
    for (const [x, k] of [[X - 3.4, 'P_stall'], [X + 1.4, 'P_stall']]) { Kit.add(ch, k, x, y, z0 + 5.05, 0, 1, 1, 1, G1, G2); Solid.box(x, z0 + 5.8, 3.6, .75, y, y + 1); Solid.box(x, z0 + 4.25, 3.2, .6, y, y + 1); } Build.signs.push(['Nasi Kandar  ·  Lauk Pilihan', X - 3.4, y + 2.24, z0 + 6.285, 0, 3.3, .36, '#0f5c3a'], ['Roti Canai  ·  Teh Tarik', X + 1.4, y + 2.24, z0 + 6.285, 0, 3.3, .36, '#a3161a']);
    c.board(4.6, 1.7, X - 8.6, y + 2.95, z0 + 3.5, 0, 1150, 425, (g, a, b) => { g.fillStyle = '#fbf6e6'; g.fillRect(0, 0, a, b); g.fillStyle = '#0f5c3a'; g.fillRect(0, 0, a, 76); word(g, 'MENU', a / 2, 41, 60, '#ffe27a', a); [['Teh tarik', 2], ['Roti canai', 2], ['Roti telur', 3], ['Roti tisu', 6], ['Mee goreng', 8], ['Nasi goreng', 8], ['Nasi lemak', 9], ['Nasi briyani', 12], ['Tandoori', 10], ['Teh O ais', 3]].forEach(([n, p], i) => { const x = i % 2 ? a / 2 + 24 : 30, Y = 122 + Math.floor(i / 2) * 62; g.font = '700 44px "Trebuchet MS",sans-serif'; g.textBaseline = 'middle'; g.fillStyle = '#23302a'; g.textAlign = 'left'; g.fillText(n, x, Y); g.fillStyle = '#a3161a'; g.textAlign = 'right'; g.fillText('RM' + p, x + a / 2 - 60, Y); }); });
    this.stalls.push({ k: 'mamak', x: X + 1.4, z: z0 + 5.05, y, yaw: 0, i: 0, menu: FOOD.mamak }, { k: 'mamak', x: X - 3.4, z: z0 + 5.05, y, yaw: 0, i: 2, menu: FOOD.mamak }); this.tv = [X + 8, y + 3.05, z0 + 3.5]; B.box(3.5, 2.05, .12, col('#121416', 'steel'), X + 8, y + 2.03, z0 + 3.44);
    // Tables inside and out, strip lights and ceiling fans.
    for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const x = X - 10 + i * 4 + (j === 0 && i > 0 && i < 4 ? 99 : 0), z = z0 + 6.6 + j * 3.3; if (x < X + 14) props.push(['mamak', x, z, (i * 7 + j * 3) % 5 * .3 - .6]); } for (let i = 0; i < 7; i++) props.push(['mamak', X - 11.4 + i * 3.8, zf + 3.7 + (i % 2) * .5, i * .7]); for (const a of [-1, 1]) props.push(['plantb', X + a * 13.4, zf + 2.4, 0], ['mgb', X + a * 13.6, z0 + 5, a]);
    for (let i = 0; i < 5; i++) for (const q of [z0 + 6.4, z0 + 11.2]) { const x = X - 10 + i * 5; tubes.box(1.25, .045, .12, wh, x, y + h0 - .52 - (q - z0) * .042, q); if (i % 2 === 0) this.bulbs.push({ x, y: y + 3.7, z: q, c: 0xf3f2ff }); } for (let i = 0; i < 4; i++) for (const q of [z0 + 8.6, z0 + 13.6]) props.push(['cfan', X - 7.5 + i * 5, q, i, { y: y + h0 - .12 - (q - z0 + .3) * .0417, spin: true }]);
    for (const a of [-8, 0, 8]) for (const q of [z0 + 9, zf + 3]) pools.quad([X + a - 6, y + .05, q + 6], [X + a + 6, y + .05, q + 6], [X + a + 6, y + .05, q - 6], [X + a - 6, y + .05, q - 6], col('#e8ecff'));
  },
  /* ---------- people ---------- */
  init() {
    const R = RNG(818), L = this.spots, add = (kind, x, z, yaw, o = {}) => { const s = { kind, x, z, y: groundAt(x, z, 6), yaw, prio: 5, ...o }; L.push(s); return s; };
    for (const s of this.stalls) { const S = Math.sin(s.yaw), C = Math.cos(s.yaw), at = (u, v) => [s.x + C * u + S * v, s.z - S * u + C * v], v = s.k === 'wok' || s.k === 'mamak' ? -.05 : -.85, [x, z] = at(R.r(-.5, .5), v); s.cook = add(s.k, x, z, s.yaw, { prio: 0, force: true, acts: ['Look', 'Relaxed', 'Nod', 'Talk1'], look: R.pick(TRADE[s.k].look), stall: s }); const [a, b] = at(R.r(-.7, .7), s.k === 'wok' || s.k === 'mamak' ? 1.9 : 1.35); if (R() < .6) add('eater', a, b, s.yaw + Math.PI, { prio: 3, acts: ['Relaxed', 'Talk2', 'Text', 'Look'] }); }
    // Every chair can be sat on; about half of them are taken on a busy night.
    const T = { rtab: [[.1, .98], [1.671, .98], [3.242, .98], [4.812, .98]], mamak: [[-1.571, .8], [1.5, .8], [3.07, .82], [-.07, .8]] }; let n = 0; for (const [pi, p] of Props.items.entries()) { const Q = T[p.k]; if (!Q) continue; const busy = R(); Q.forEach(([a, r], k) => { const q = p.ry + a, s = { x: p.x + Math.sin(q) * r, z: p.z + Math.cos(q) * r, y: p.y, yaw: q + Math.PI, sit: true, cafe: true, prop: Props.items[pi + 1 + k], food: this.hall && Math.abs(p.x - this.hall.x) < 16 && Math.abs(p.z - this.hall.z) < 14 ? 'mamak' : 'wok' }; this.seats.push(s); if (busy < .8 && R() < .72) L.push(Object.assign(s, { kind: 'eater', prio: 2 + Math.floor(busy * 6), acts: R.pick([['Table'], ['Sit4'], ['Sit2'], ['Sit3', 'Sit1'], ['Table']]) })); }); n++; }
    Town.tables.push(...this.seats);
    // Friends in front of the stalls, and people strolling up and down looking for a table.
    for (const [e, a, b] of this.lanes) for (let k = 0, m = Math.round((b - a) / 11); k < m; k++) L.push({ kind: 'eater', roam: true, prio: 1 + k % 6, y: CITY_Y, yaw: 0, ...this.pick(e, a, b), next: m2 => this.ahead(m2, e, a, b) });
    // What is held while eating.
    const B = new Batch(), bam = col('#d8b878'), meat = col('#8a4218'), char = col('#54250d'), box = col('#ecebe4'), rice = col('#c98a3a'), leaf = col('#3f7a35'), red = col('#b5281a'); for (let k = 0; k < 4; k++) { const a = (k - 1.5) * .16; B.geo(new THREE.CylinderGeometry(.0018, .0018, .24, 6).rotateX(Math.PI / 2).rotateY(a), bam, Math.sin(a) * .06, .004 * k, .05); for (let j = 0; j < 4; j++) B.geo(new THREE.SphereGeometry(.0105, 8, 6), j % 2 ? meat : char, Math.sin(a) * (.09 + j * .021), .004 * k, .08 + j * .021); } HAND.satay = B.mesh(null, false, false).geometry;
    const D = new Batch(); D.box(.17, .012, .12, box, 0, 0, .04); for (const e of [-1, 1]) { D.box(.17, .03, .004, box, 0, .008, .04 + e * .06); D.box(.004, .03, .12, box, e * .085, .008, .04); } for (let k = 0; k < 26; k++) D.geo(new THREE.SphereGeometry(.014, 8, 6), [rice, rice, meat, leaf, red][k % 5], Math.sin(k * 2.4) * .06, .022 + (k % 3) * .006, .04 + Math.cos(k * 2.4) * .036); HAND.tray = D.mesh(null, false, false).geometry; HAND.satayM = HAND.trayM = HAND.dogM;
    if (this.tubes) { W.group.add(this.tubeM = this.tubes.mesh(new THREE.MeshBasicMaterial({ color: 0xffffff }), false, false)); this.tubes = null; } if (this.tv && Square.liveT) { const m = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 1.86), this.tvM = new THREE.MeshBasicMaterial({ map: Square.liveT })); m.position.set(...this.tv); m.position.z += .02; W.group.add(m); }
  },
  pick(e, a, b) { const p = KL.along(e, lerp(a, b, Math.random())), o = rand(-1.5, 1.5); return { x: p.x + p.fz * o, z: p.z - p.fx * o }; },
  // The next bit of the way for somebody strolling: some metres further on, turning round at the ends or now and then.
  ahead(m, e, a, b) { const q = Town.proj(m.ped.pos.x, m.ped.pos.z), s0 = q.e === e ? q.s : a; let d = m.dir = m.dir || pick([-1, 1]); if (Math.random() < .08) d = m.dir = -d; let s = s0 + d * rand(9, 20); if (s < a || s > b) { m.dir = -d; s = clamp(s, a, b); } const p = KL.along(e, s), o = d * rand(.3, 1.5); return { x: p.x + p.fz * o, z: p.z - p.fx * o }; },
  want() { const h = W.hour; return Math.round(Look.of('people', 'crowd') * (has(h, 18, 2) ? 1.15 : has(h, 11, 18) ? .7 : .35) * (Weather.rain > .4 ? .55 : 1) - (Bustle.n || 0) * .5); },
  broken: s => s.prop && (s.prop.rx || s.prop.rz || s.prop.down),
  update(dt) {
    const F = Game.focus, P = Game.player; if (this.tubeM) { this.tubeM.material.color.setScalar(lerp(1.1, 2.4, W.night)); if (this.tvM) this.tvM.color.setScalar(lerp(.8, 1.3, W.night)); } this.smoke(dt); this.fry(dt); if ((this.t -= dt) > 0) return; this.t = Game.warm ? .14 : .03; let n = 0, best = null, bs = 1e9;
    for (const s of this.spots) {
      const m = s.who; if (m === Street) continue; const p = m && m.ped, d = Math.hypot((p ? p.pos.x : s.x) - F.x, (p ? p.pos.z : s.z) - F.z); if (m && (!p || p.gone || p.down || m.spot !== s)) { s.who = null; s.rest = Game.time + (Game.warm ? rand(35, 80) : 0); if (m.spot === s) m.spot = null; continue; }
      if (p) { if (d > 112) { p.remove(); continue; } n++; p.linger = true; if (m.plan.k === 'linger' && m.arr && Game.time > (m.next || 0) && p.state === 'walk') Bustle.pose(m); } else if (!m && d < 92 && !(s.rest > Game.time) && !this.broken(s)) { const q = d + s.prio * 7; if (q < bs && Bustle.hid(s.x, s.z, d)) { bs = q; best = s; } }
    }
    if (best && !P.dead && (n < this.want() || best.prio === 0)) { Bustle.put(best); if (best.sit) { best.who.arr = true; Bustle.pose(best.who); } }
  },
  // Smoke from the satay grills, steam and now and then a flame from the woks.
  smoke(dt) {
    if ((this.st -= dt) > 0) return; this.st = .1; const c = Game.camera.position; if (!this.near_ || (this.nt = (this.nt || 0) - 1) < 0) { this.nt = 12; this.near_ = this.stalls.filter(s => s.k !== 'durian' && Math.abs(s.y - c.y) < 4 && dist2(s.x, s.z, c.x, c.z) < 55).sort((a, b) => dist2(a.x, a.z, c.x, c.z) - dist2(b.x, b.z, c.x, c.z)).slice(0, 5); }
    const g = lerp(.66, .3, W.night); for (const s of this.near_) { if (!(s.cook && s.cook.who)) continue; const S = Math.sin(s.yaw), C = Math.cos(s.yaw), at = (u, v) => [s.x + C * u + S * v, s.z - S * u + C * v]; if (s.k === 'sate') { if (Math.random() < .6) { const [x, z] = at(rand(-.9, 0), .15); FX.add(x, s.y + 1.15, z, rand(-.1, .3), rand(.5, 1.1), rand(-.2, .2), rand(1.4, 2.4), .16, 1.3, [g, g, g * 1.03], .2); } } else { const u = pick([-.95, -.15, .65]), [x, z] = at(u, -.7); if (Math.random() < .35) FX.add(x, s.y + 1.05, z, 0, rand(.6, 1), 0, rand(.7, 1.2), .14, .7, [g, g, g], .2); if (Math.random() < .012) for (let k = 0; k < 5; k++) FX.fire(x + rand(-.1, .1), s.y + 1.05 + k * .05, z + rand(-.1, .1), .35); } }
  },
  // The sound of frying, from the nearest stall.
  fry(dt) {
    const c = Sound.ctx; if (!c || !Sound.sfx) return; if (!this.sz) { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = this.sz = c.createGain(); s.buffer = Sound.noise; s.loop = true; f.type = 'highpass'; f.frequency.value = 4200; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(Sound.sfx); s.start(); } if ((this.ft = (this.ft || 0) - dt) > 0) return; this.ft = .12; const q = this.near_ && this.near_[0], d = q ? dist2(q.x, q.z, Game.focus.x, Game.focus.z) : 99; this.sz.gain.setTargetAtTime(Game.state === 'play' && d < 30 && q.cook && q.cook.who ? .05 * (1 - d / 30) ** 2 * rand(.5, 1.2) : 0, c.currentTime, .06);
  },
  /* ---------- buying food ---------- */
  near(p, cand) {
    for (const s of this.stalls) { if (Math.abs(s.x - p.x) > 4 || Math.abs(s.z - p.z) > 4 || Math.abs(s.y - p.y) > 1.5) continue; const S = Math.sin(s.yaw), C = Math.cos(s.yaw), v = s.k === 'wok' || s.k === 'mamak' ? 1.75 : 1.1, x = s.x + S * v, z = s.z + C * v; if ((p.x - s.x) * S + (p.z - s.z) * C < v - .7) continue; const m = s.cook && s.cook.who; if (!m || !m.ped || m.ped.state !== 'walk' || m.plan.k !== 'linger') continue; cand(x, z, .8, this.card(s, m)); }
  },
  // The offer for one stall or table: order this, or look at the next dish.
  card(s, m) { const it = s.menu[s.i % s.menu.length]; return { text: `Order ${it[0]}  RM${it[1]}`, use: () => this.order(it, m), alt: { text: 'Something else', use: () => { s.i = (s.i + 1) % s.menu.length; Sound.ui(700); } } }; },
  // Sitting at a table, somebody comes and takes the order.
  table(s) { if (!s || !s.food) return null; if (this.wait) return { text: 'Stand up', use: () => Street.stand() }; if (!this.tab || this.tab.s !== s) { const st = s.food === 'mamak' ? null : s.food === 'mall' ? Hall.kitchen(s) : this.stalls.filter(q => q.k !== 'mamak' && q.k !== 'mall').sort((a, b) => dist2(a.x, a.z, s.x, s.z) - dist2(b.x, b.z, s.x, s.z))[0]; this.tab = { s, i: 0, menu: st ? st.menu : FOOD.mamak, cook: st }; } const c = this.tab.cook || this.stalls.find(q => q.k === 'mamak'); return this.card(this.tab, c && c.cook && c.cook.who); },
  order(it, m) {
    const P = Game.player, p = P.ped, [name, cost, hp, kind] = it; if (P.cash < cost) return UI.hint(`That is RM${cost}. You are short, lah.`); if (Bustle.bite || this.wait) return UI.hint('One at a time.'); Game.pay(-cost); Sound.ui(520); const up = m && m.ped && !m.ped.down; if (up) { m.next = Game.time + 3; m.ped.act('Nod'); }
    if (p.sit) { if (up) m.bark(pick(['Okay boss, coming, coming!', 'Can, can. Two minutes.', 'Table there, one order!'])); this.wait = { t: rand(2.2, 3.4), it, s: p.sit }; return; } if (up) { p.yaw = Math.atan2(m.ped.pos.x - p.pos.x, m.ped.pos.z - p.pos.z); m.bark(pick(['Hot, hot! Careful ah.', 'Extra sambal for you, free one.', 'Eat first, talk later.', 'Tapau or eat here? Same price, lah.', 'Thank you boss. Come again!'])); } this.eat(it);
  },
  eat([name, , hp, kind]) { const P = Game.player, p = P.ped; if (P.weapon) Game.select(0); if (!p.sit) p.act('Drink'); p.prop(kind); if (!p.sit) p.yaw += .25; if (kind !== 'cup') Sound.hiss(4200, .5, .06, 'highpass'); Bustle.bite = { t: 5.5, k: kind, r: hp / 5.5 }; UI.hint(`${cap(name)}. ${P.hp < 100 ? pick(['Better already.', 'Shiok.', 'That helps.']) : pick(['Sedap!', 'Worth it.', 'Best in town, lah.'])}`); },
  after(dt) { const w = this.wait, P = Game.player; if (!w) return; if (P.ped.sit !== w.s || P.dead) { this.wait = null; if (!P.dead) UI.hint('You left before the food came.'); return; } if ((w.t -= dt) < 0) { this.wait = null; Sound.thud(P.ped.pos.x, P.ped.pos.z); this.eat(w.it); } }
};
