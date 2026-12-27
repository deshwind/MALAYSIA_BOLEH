'use strict';
// Picture settings: presets for any computer, each part adjustable, and an automatic mode that steps down when the game runs slowly.
const Look = {
  names: ['potato', 'low', 'medium', 'smooth', 'cinematic'], mode: 'auto', step: 3, fps: false, t: 0, slow: 0,
  presets: { potato: { res: 50, view: 0, shadow: 0, plant: 0, crowd: 0, fx: 0, tex: 0, wet: 0 }, low: { res: 70, view: 1, shadow: 1, plant: 1, crowd: 1, fx: 1, tex: 0, wet: 0 }, medium: { res: 75, view: 2, shadow: 2, plant: 2, crowd: 2, fx: 2, tex: 1, wet: 0 }, smooth: { res: 90, view: 3, shadow: 3, plant: 3, crowd: 3, fx: 3, tex: 2, wet: 0 }, cinematic: { res: 100, view: 4, shadow: 4, plant: 3, crowd: 4, fx: 3, tex: 2, wet: 1 } },
  q: { res: 100, view: 3, shadow: 3, plant: 3, crowd: 3, fx: 3, tex: 1, wet: 0 }, gl: 1, bolts: true, blur: true, steady: true, sky: 'auto', weather(now) { Weather.mode = this.sky === 'auto' ? 'auto' : 'hold'; if (this.sky !== 'auto') Weather.set(this.sky, now); },
  max: { view: 4, shadow: 4, plant: 3, crowd: 4, fx: 3, tex: 2, wet: 1 },
  // Cinematic gives every frame more time: about 48 a second on a fast screen instead of 72, and every effect switched on.
  get film() { return this.q.wet > 0 && this.q.fx > 2; },
  parts: [['res', 'Resolution'], ['view', 'Detail distance', ['Shortest', 'Short', 'Medium', 'Far', 'Furthest']], ['shadow', 'Shadows', ['Off', 'Low', 'Medium', 'High', 'Ultra']], ['plant', 'Trees and grass', ['Fewest', 'Few', 'Medium', 'Full']], ['crowd', 'People and traffic', ['Quiet', 'Light', 'Medium', 'Busy', 'Packed']], ['fx', 'Light effects', ['Off', 'Glow only', 'Standard', 'Cinematic']], ['tex', 'Surface detail', ['Simple', 'Rich', 'Rich and sharp']], ['wet', 'Wet street mirrors', ['Off', 'On']]],
  t_: { kit: [20, 36, 60, 88, 108], prop: [.32, .5, .72, 1, 1], face: [2.5, 5, 9, 15, 22], map: [512, 1024, 2048, 2048, 3072], cas: [0, 1, 1, 3, 3], grass: [0, 1600, 6000, 14000], people: [8, 14, 24, 34, 44], fill: [6, 11, 18, 24, 32], cars: [7, 11, 15, 20, 26], idle: [3, 5, 12, 26, 42], rim: [16, 32, 60, 90, 150] },
  of(k, p) { return this.t_[k][this.q[p]]; },
  chip() { const g = Game.renderer.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); return e ? String(g.getParameter(e.UNMASKED_RENDERER_WEBGL)) : ''; },
  // Which preset a graphics chip can be expected to carry.
  guess() { const c = this.chip(); this.intel = /Intel|UHD|Iris/i.test(c) && !/Arc/i.test(c); if (/SwiftShader|Basic Render|llvmpipe/i.test(c)) return 0; if (/Mali|Adreno|PowerVR/i.test(c) || Input.touch) return 1; if (/Iris|Radeon\(TM\) Graphics|Vega/i.test(c)) return 2; return this.intel ? 1 : 3; },
  load() { this.step = this.guess(); try { const s = JSON.parse(localStorage.getItem('mboleh-look')); if (s) { this.fps = !!s.fps; this.blur = s.blur !== false; this.steady = s.steady !== false; this.bolts = s.bolts !== false; if (Weather.kinds[s.sky]) { this.sky = s.sky; this.weather(true); } if (this.presets[s.mode]) this.mode = s.mode; else if (s.mode === 'custom' && s.q) { this.mode = 'custom'; for (const k in this.max) this.q[k] = clamp(s.q[k] | 0, 0, this.max[k]); this.q.res = clamp(+s.q.res || 100, 30, 150); } } } catch (e) {} this.apply(); },
  save() { try { localStorage.setItem('mboleh-look', JSON.stringify({ mode: this.mode, q: this.q, fps: this.fps, blur: this.blur, steady: this.steady, sky: this.sky, bolts: this.bolts })); } catch (e) {} },
  set(mode) { this.mode = mode; if (mode === 'auto') this.step = this.guess(); this.apply(); this.save(); return this.ready(); },
  tweak(k, v) { this.mode = 'custom'; this.q[k] = v; this.apply(); this.save(); return this.ready(); },
  // Another setting can mean other shaders. They are built side by side while the picture stands still, with a count, instead of freezing the game.
  async ready() {
    if (!Warm.done) return; const n = this.turn = (this.turn || 0) + 1, say = t => { const e = $('gbusy'); if (e) { e.textContent = t; e.hidden = !t; } }; Game.hold = true; const slow = setTimeout(() => say('Getting the picture ready'), 250);
    try { updateSky(Game.renderer, Game.scene, Game.camera, Game.focus, 0); await Warm.ahead((a, b) => { if (n === this.turn && b > 3) say(`Getting the picture ready: ${a} of ${b}`); }, () => n !== this.turn); } finally { clearTimeout(slow); if (n === this.turn) { Game.hold = false; GFX.cut = W.cut = true; await Warm.frame(); await Warm.frame(); say(''); Warm.drop(); } }
  },
  apply() {
    if (this.mode !== 'custom') this.q = { ...this.presets[this.mode === 'auto' ? this.names[this.step] : this.mode] }; const q = this.q, n = this.of('map', 'shadow'); Kit.far = this.of('kit', 'view'); Props.range = this.of('prop', 'view'); for (const L of W.suns) { const s = L.shadow; L.castShadow = q.shadow > 0; if (s.mapSize.x !== n) { s.mapSize.set(n, n); if (s.map) { s.map.dispose(); s.map = null; } } } W.cut = true; Sky.sharp(q.tex > 1); Probe.live = q.fx > 1; GFX.rich(q.tex > 0); GFX.wantHD(q.tex > 1); Game.renderer.shadowMap.needsUpdate = true; this.t = performance.now(); this.slow = 0; Pace.tune(); const r = (q.fx > 2 ? Math.max(1, q.res / 100) : q.res / 100) * clamp(devicePixelRatio || 1, 1, 1.5); if (r !== Game.ratio || !GFX.w || GFX.lv !== q.fx) { Game.ratio = r; Game.resize(); } else if (GFX.in !== this.inner()) GFX.inner(this.inner());
  },
  // The size the scene is drawn at, next to the size of the screen. Only the fullest light setting can rebuild the missing sharpness, so only there do the two differ.
  inner() { return this.q.fx > 2 ? Math.min(1, this.q.res / 100) * (this.steady ? Pace.s : 1) : 1; },
  // Automatic mode: if the picture stays slow even at its smallest drawing size, go down one preset. The first seconds of play do not count.
  watch(raw) { if (Game.state !== 'play' || document.hidden) { this.t = performance.now(); this.slow = 0; return; } if (this.mode !== 'auto' || this.step === 0 || performance.now() - this.t < 9000) return; this.slow = Game.fps < 36 && (this.q.fx < 3 || !this.steady || Pace.s < .7) ? this.slow + raw : 0; if (this.slow > 5) { this.step--; this.apply(); UI.toast('Picture set to ' + cap(this.names[this.step]), 'This keeps the game smooth. Change it under Graphics.'); this.ready(); } }
};

// Even motion. A frame that arrives late now and then looks worse than a slightly lower rate that never misses, so frames are held to every
// screen refresh, or every second or third one on fast screens, and the scene is drawn a little smaller when the graphics card cannot keep up.
const Pace = {
  hz: 1000 / 60, n: 1, s: 1, i: 0, steps: [1, .94, .88, .82, .76, .7, .64], gaps: [], ms: [], q: [], t: 0, easy: 0, late: 0, hot: 0, wait: 1.8, age: 0, rose: false, seen: 0, prev: 0,
  // How long one refresh of this screen takes: the shortest usual gap between two callbacks.
  async meet() { const L = []; let p = 0; for (let k = 0; k < 24; k++) { const t = await new Promise(r => { const f = setTimeout(() => r(0), 200); requestAnimationFrame(x => { clearTimeout(f); r(x); }); }); if (t && p) L.push(t - p); p = t; } this.set(L); },
  // In play a slow card must not be taken for a slow screen, so a longer refresh is believed only while the card has time to spare.
  set(L, play) { if (L.length < 8) return; const a = L.slice().sort((x, y) => x - y), h = a[Math.floor(a.length * (play ? .1 : .25))]; if (h < 3.5 || h > 40 || play && !(h < this.hz * .8 || h > this.hz * 1.3 && this.gpu < h * .6)) return; this.hz = h; this.tune(); },
  tune() { this.n = Math.max(1, Look.film ? Math.floor(20.95 / this.hz) : Math.ceil(11.8 / this.hz - .02)); },
  get goal() { return this.hz * this.n; },
  early(now) {
    const d = now - this.prev; this.prev = now; if (d > 0 && d < 60) { this.gaps.push(d); if (this.gaps.length > 150) { this.set(this.gaps, true); this.gaps.length = 0; } }
    return Look.steady && this.n > 1 && Game.last && now - Game.last < this.goal - this.hz * .5;
  },
  begin() {
    const g = this.g || (this.g = Game.renderer.getContext()); if (this.x === undefined) this.x = g.getExtension('EXT_disjoint_timer_query_webgl2'); if (!this.x || ++this.i % 3 || this.q.length > 4) return;
    const q = g.createQuery(); g.beginQuery(this.x.TIME_ELAPSED_EXT, q); this.open = q;
  },
  end(raw) {
    const g = this.g, x = this.x; if (this.open) { g.endQuery(x.TIME_ELAPSED_EXT); this.q.push(this.open); this.open = null; }
    while (this.q.length && g.getQueryParameter(this.q[0], g.QUERY_RESULT_AVAILABLE)) { const q = this.q.shift(), v = g.getQueryParameter(q, g.QUERY_RESULT) / 1e6; g.deleteQuery(q); if (!g.getParameter(x.GPU_DISJOINT_EXT) && v < 200) this.ms.push(v); }
    if (Game.state !== 'play' || document.hidden || !Look.steady || Look.q.fx < 3) { this.ms.length = 0; this.t = this.seen = this.late = 0; return; }
    this.t += raw; this.seen++; if (raw * 1000 > this.goal * 1.4) this.late++; if (this.t < .6) return;
    const room = this.goal - .3, missed = this.late / this.seen > .06, a = this.ms.sort((p, q) => p - q), v = x ? a.length > 6 ? a[Math.floor(a.length * .85)] : 0 : missed ? room * 1.1 : room * .9; if (x && v) this.gpu = v;
    const k0 = this.steps.indexOf(this.s), up = this.steps[k0 - 1] / this.s; let k = k0; this.age += this.t; this.hot = v > room || missed ? this.hot + 1 : 0;
    // Down after two slow looks in a row. Up only when the larger picture should still fit, and less eagerly each time that turns out wrong.
    if (this.hot > 1) { k += v > room * 1.25 ? 2 : 1; this.hot = 0; if (this.rose && this.age < 4) this.wait = Math.min(30, this.wait * 2); this.rose = false; } else if (this.age > 60) this.wait = 1.8;
    this.easy = up && (x ? v && v * (.45 + .55 * up * up) < room * .98 : !this.late) ? this.easy + this.t : 0; if (this.easy > (x ? this.wait : 25)) { k--; this.easy = 0; this.rose = true; }
    k = clamp(k, 0, this.steps.length - 1); if (k !== k0) this.age = 0; this.ms.length = 0; this.t = this.seen = this.late = 0; if (this.steps[k] !== this.s) { this.s = this.steps[k]; GFX.inner(Look.inner()); }
  }
};
