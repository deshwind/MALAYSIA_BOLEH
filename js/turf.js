'use strict';
// Lawns. Real blades of grass stand round the camera, thousands to a patch, and thin out into the photographed ground with distance.
// A map of the whole city, half a metre to the dot, says where turf ends and where leaves have fallen, so grass and paving grow into each other.
const Turf = {
  PX: 2, cells: new Map(), near: 12.5, far: 36,
  // recs = the green areas as triangles, noted while the ground was built; trees = [x, z, radius].
  map(tris, trees) {
    const s = this.PX, w = MW * s, h = MH * s, c = document.createElement('canvas'), n = w * h, T = new Uint8Array(n * 2); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }), soft = 'filter' in g;
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = g.strokeStyle = '#f00'; g.lineWidth = .35; g.beginPath(); const X = v => (v - MX0) * s, Z = v => (v - MZ0) * s; for (const [P, I] of tris) for (let i = 0; i < I.length; i += 3) { g.moveTo(X(P[I[i] * 3]), Z(P[I[i] * 3 + 2])); g.lineTo(X(P[I[i + 1] * 3]), Z(P[I[i + 1] * 3 + 2])); g.lineTo(X(P[I[i + 2] * 3]), Z(P[I[i + 2] * 3 + 2])); g.closePath(); } g.fill(); g.stroke();
    if (soft) { g.filter = 'blur(1.5px)'; g.globalCompositeOperation = 'copy'; g.drawImage(c, 0, 0); g.filter = 'none'; } g.globalCompositeOperation = 'lighter';
    for (const [x, z, r] of trees) { const R = r * s, q = g.createRadialGradient(X(x), Z(z), 0, X(x), Z(z), R); q.addColorStop(0, 'rgb(0,235,0)'); q.addColorStop(.35, 'rgb(0,150,0)'); q.addColorStop(1, 'rgb(0,0,0)'); g.fillStyle = q; g.fillRect(X(x) - R, Z(z) - R, R * 2, R * 2); }
    for (let y = 0; y < h; y += 620) { const m = Math.min(620, h - y), d = g.getImageData(0, y, w, m).data; for (let i = 0, o = y * w * 2; i < d.length; i += 4, o += 2) { T[o] = d[i]; T[o + 1] = d[i + 1]; } } this.d = T; this.w = w; this.h = h; c.width = c.height = 1;
    const t = new THREE.DataTexture(T, w, h, THREE.RGFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.internalFormat = 'RG8'; t.needsUpdate = true; GFX.U.gmap.value = t; return t;
  },
  at(x, z) { const i = Math.floor((x - MX0) * this.PX), j = Math.floor((z - MZ0) * this.PX); return i < 0 || j < 0 || i >= this.w || j >= this.h ? 0 : this.d[(j * this.w + i) * 2]; },
  init(scene) {
    this.L = [[1, 300, 2, 420, 0], [2, 330, 1, 760, 1]].map(([size, blades, seg, cap, far]) => { const g = this.patch(size, blades, seg, far), M = new THREE.InstancedMesh(g, this.mat(far), cap); g.setAttribute('ih', new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4)); g.attributes.ih.setUsage(THREE.DynamicDrawUsage); g.setAttribute('ic', new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4)); g.attributes.ic.setUsage(THREE.DynamicDrawUsage); for (let i = 0; i < cap; i++) M.instanceMatrix.array[i * 16] = M.instanceMatrix.array[i * 16 + 5] = M.instanceMatrix.array[i * 16 + 10] = M.instanceMatrix.array[i * 16 + 15] = 1; M.count = 0; M.frustumCulled = false; M.receiveShadow = true; M.renderOrder = .6; scene.add(M); return { M, size, cap, seg }; });
    this.f = new THREE.Vector3(); this.p = new THREE.Vector3(1e9, 0, 0); this.q = new THREE.Vector3();
  },
  // One square of turf: tufts of a few blades, each blade a narrow bent triangle strip.
  patch(size, n, seg, far) {
    const R = RNG(far ? 77 : 31), P = [], A = [], I = [], g = new THREE.BufferGeometry(); let v = 0; for (let k = 0; k < n;) { const cx = R() * size, cz = R() * size, m = 3 + Math.floor(R() * 5); for (let j = 0; j < m && k < n; j++, k++) { const x = clamp(cx + (R() - .5) * .07, 0, size), z = clamp(cz + (R() - .5) * .07, 0, size), a = R() * TAU, h = R.r(.55, 1.15), lean = R.r(.15, .75); for (let s = 0; s <= seg; s++) { const t = s / seg; for (const e of s === seg ? [0] : [-1, 1]) { P.push(x, t, z); A.push(a, e * (1 - t * .55), h, lean); v++; } } const b = v - (seg * 2 + 1); for (let s = 0; s < seg - 1; s++) I.push(b + s * 2, b + s * 2 + 1, b + s * 2 + 3, b + s * 2, b + s * 2 + 3, b + s * 2 + 2); I.push(b + seg * 2 - 2, b + seg * 2 - 1, b + seg * 2); } }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(P.length).map((_, i) => i % 3 === 1 ? 127 : 0), 3, true)); g.setAttribute('ba', new THREE.BufferAttribute(new Float32Array(A), 4)); g.setIndex(I); return g;
  },
  mat(far) {
    const m = GFX.own(new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 1, metalness: 0 })); m.defines.LEAF = ''; m.defines.NO_WET = '';
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, { time: U.time, gmap: GFX.U.gmap, reach: { value: new THREE.Vector4(far ? this.near * .62 : -2, far ? this.near : -1, far ? this.far * .6 : this.near * .7, far ? this.far : this.near) } });
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
        uniform float time;uniform sampler2D gmap;uniform vec4 reach;attribute vec4 ba,ih,ic;varying vec4 vG;
        float tH(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
        float tN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(tH(i),tH(i+vec2(1,0)),f.x),mix(tH(i+vec2(0,1)),tH(i+vec2(1,1)),f.x),f.y);}`)
        .replace('#include <beginnormal_vertex>', `float Z=ic.z,qr=ic.w;vec2 lp=position.xz-Z*.5;lp=qr<.5?lp:qr<1.5?vec2(lp.y,-lp.x):qr<2.5?-lp:vec2(-lp.y,lp.x);vec2 wq=ic.xy+lp+Z*.5;vec2 uq=(lp+Z*.5)/Z;float gy=mix(mix(ih.x,ih.y,uq.x),mix(ih.z,ih.w,uq.x),uq.y);
        float D=distance(vec3(wq.x,gy,wq.y),cameraPosition);vec2 tg=texture2D(gmap,(wq+vec2(1010.,930.))/vec2(2020.,1860.)).rg;float mac=tN(wq*.11)*.6+tN(wq*.43)*.4,rag=tN(wq*3.1);
        float tall=ba.z*mix(.036,.075,mac)*(1.+1.4*smoothstep(.7,.95,tN(wq*.9+31.)))*smoothstep(.5,.68,tg.r+(rag-.5)*.16)*(1.-smoothstep(.3,.72,tg.g+(rag-.5)*.5))*smoothstep(reach.x,reach.y,D)*(1.-smoothstep(reach.z,reach.w,D));
        float an=ba.x+qr*1.7;vec2 bd=vec2(cos(an),sin(an));vec3 objectNormal=normalize(vec3(bd.x*.42,1.,bd.y*.42));`)
        .replace('#include <begin_vertex>', `float t2=position.y;vec2 gust=vec2(sin(time*1.7+wq.x*.6+wq.y*.35),cos(time*1.3+wq.y*.5))*.16*(.5+tN(wq*.12-time*.35));vec2 bend=(bd*ba.w+gust)*tall*t2*t2;
        vec3 vw=normalize(vec3(wq.x,gy,wq.y)-cameraPosition);vec2 sd=normalize(mix(vec2(-bd.y,bd.x),vec2(-vw.z,vw.x),.55)+1e-4);float wd=${far ? '.0042+D*.00042' : '.0026+D*.00038'};
        vec3 transformed=vec3(wq.x+bend.x+sd.x*ba.y*wd,gy+tall*t2*(1.-.25*ba.w*t2),wq.y+bend.y+sd.y*ba.y*wd);if(tall<.006)transformed=vec3(0.,-90.,0.);vG=vec4(t2,mac,tH(wq*37.),smoothstep(6.,30.,D));`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vG;')
        .replace('#include <color_fragment>', `vec3 gc=mix(vec3(.036,.059,.021),vec3(.06,.083,.03),vG.y);gc=mix(gc,vec3(.12,.104,.05),smoothstep(.86,.97,vG.z)*.8);diffuseColor.rgb=gc*mix(.42,1.28,mix(vG.x,.62,vG.w*.6))*mix(.82,1.2,fract(vG.z*7.3));`)
        .replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;float faceDirection=1.;')
        .replace('#include <aomap_fragment>', `reflectedLight.indirectDiffuse*=mix(1.9,3.6,vG.x);reflectedLight.indirectSpecular*=.1;reflectedLight.directSpecular*=.3;
        #if NUM_DIR_LIGHTS > 0
        reflectedLight.directDiffuse+=gSun*diffuseColor.rgb*vec3(.9,.95,.4)*vG.x*(.05+.42*pow(max(0.,dot(normalize(vViewPosition),-directionalLights[0].direction)),3.));
        #endif`);
    }; m.customProgramCacheKey = () => 'turf' + far; return m;
  },
  // What a square of turf stands on: the height of its corners, or nothing when no lawn is there. Worked out once for each square.
  cell(i, j, size) {
    const key = (i + 2048) * 8192 + (j + 2048) * 2 + (size > 1 ? 1 : 0); let e = this.cells.get(key); if (e !== undefined) return e; const x = i * size, z = j * size; e = null; let on = 0; for (let a = 0; a <= 2; a++) for (let b = 0; b <= 2; b++) { const X = x + a * size / 2, Z = z + b * size / 2; if (this.at(X, Z) > 120 && kindAt(X, Z) !== 7) on++; }
    if (on) { const X = x + size / 2, Z = z + size / 2; let bad = false; for (const b of Solid.near(X, Z)) if (!b.round && Solid.in(b, X, Z, .1) && (b.y0 || 0) < CITY_Y + 2) { bad = true; break; } if (!bad) { const y = (a, b) => CITY_Y + KERB + hillAt(a, b); e = [y(x, z), y(x + size, z), y(x, z + size), y(x + size, z + size)]; } } if (this.cells.size > 60000) this.cells.clear(); this.cells.set(key, e); return e;
  },
  update(cam) {
    const v = Look.q.plant, f = cam.getWorldDirection(this.f), c = cam.position, k = [0, 0, .6, 1][v]; if (!k || Venue.cam > .9 || c.y > CITY_Y + 60 + terrainH(c.x, c.z)) { for (const q of this.L) q.M.visible = false; this.p.x = 1e9; return; }
    if (c.distanceToSquared(this.p) < .06 && f.dot(this.q) > .9995 && this.v === v) return; this.p.copy(c); this.q.copy(f); this.v = v; const fl = Math.hypot(f.x, f.z) || 1, fx = f.x / fl, fz = f.z / fl, steep = Math.abs(f.y) > .8;
    for (const L of this.L) { const S = L.size, R = (S > 1 ? this.far : this.near) * (S > 1 ? k : 1), r2 = (R + S) ** 2, H = L.M.geometry.attributes.ih.array, C = L.M.geometry.attributes.ic.array, i0 = Math.floor((c.x - R) / S), i1 = Math.floor((c.x + R) / S), j0 = Math.floor((c.z - R) / S), j1 = Math.floor((c.z + R) / S), hole = S > 1 ? (this.near * .5) ** 2 : 0; let n = 0;
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const x = (i + .5) * S - c.x, z = (j + .5) * S - c.z, d = x * x + z * z; if (d > r2 || d < hole || n >= L.cap) continue; const a = x * fx + z * fz; if (!steep && d > 6 && a < Math.sqrt(d) * .56 - S) continue; const e = this.cell(i, j, S); if (!e) continue; H.set(e, n * 4); C[n * 4] = i * S; C[n * 4 + 1] = j * S; C[n * 4 + 2] = S; C[n * 4 + 3] = (i * 7 + j * 13 & 0x7fffffff) % 4; n++; }
      L.M.count = n; L.M.visible = n > 0; if (n) for (const a of [L.M.geometry.attributes.ih, L.M.geometry.attributes.ic]) { a.updateRange.count = n * 4; a.needsUpdate = true; } }
  }
};
