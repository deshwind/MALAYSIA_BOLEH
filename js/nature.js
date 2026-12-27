'use strict';
// Everything scanned from real life: trees, shrubs, grass, rocks and street objects, sharing one stack of textures.
// Near trees carry some twelve thousand separate leaves, each bent the way it was on the scanned tree; farther ones fewer and larger leaves,
// then domed bunches of them, and the farthest a picture taken from eight sides.
const Scan = {
  G: {}, I: {}, n: 0, U: { scA: { value: null }, scN: { value: null } },
  load() {
    const D = ASSETS.scan, B = { p: unb64(D.p, Int16Array), n: unb64(D.n, Int8Array), u: unb64(D.u, Int16Array), s: unb64(D.s, Uint8Array), i: unb64(D.i, Uint16Array), w: D.w ? unb64(D.w, Uint32Array) : null }; this.n = D.layers;
    for (const [name, lod, v, nv, i, ni, sc, bb, big] of D.geo) {
      const g = new THREE.BufferGeometry(), p = new Float32Array(nv * 3), u = new Float32Array(nv * 2); for (let k = 0; k < nv; k++) { for (let e = 0; e < 3; e++) p[k * 3 + e] = B.p[(v + k) * 4 + e] * sc; u[k * 2] = B.u[(v + k) * 2] / 4096; u[k * 2 + 1] = B.u[(v + k) * 2 + 1] / 4096; }
      const no = new Int8Array(nv * 3); for (let k = 0; k < nv; k++) for (let e = 0; e < 3; e++) no[k * 3 + e] = B.n[(v + k) * 4 + e];
      g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(no, 3, true)); g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); g.setAttribute('sl', new THREE.BufferAttribute(B.s.slice(v * 4, (v + nv) * 4), 4)); g.setIndex(new THREE.BufferAttribute((big ? B.w : B.i).slice(i, i + ni), 1)); (this.G[name] = this.G[name] || [])[lod] = g; if (!lod) this.I[name] = { bb, h: bb[4], w: Math.max(-bb[0], bb[3], -bb[2], bb[5]) };
    }
    const mk = (q, n) => { const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', { willReadFrequently: true }), d = new Uint8Array(n * n * 4 * this.n); g.globalCompositeOperation = 'copy'; for (let k = 0; k < this.n; k++) { g.drawImage(IMG['scan.' + q + k], 0, 0, n, n); d.set(g.getImageData(0, 0, n, n).data, k * n * n * 4); delete IMG['scan.' + q + k]; } const t = Kit.array(d, n, this.n, 4); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
    this.base = [mk('c', 512), mk('n', 256)]; [this.U.scA.value, this.U.scN.value] = this.base; delete ASSETS.scan; this.leaf = this.mat(true); this.solid = this.mat(false); this.depth = this.shade();
  },
  SWAY: `float sph=instanceMatrix[3].x*.3+instanceMatrix[3].z*.2,shh=max(0.,position.y-.8);transformed+=vec3(sin(time*1.1+sph)+.5*sin(time*2.3+sph*2.),0.,cos(time*.9+sph))*min(shh*.009,.09)*GW;
    if(sl.w>.5){float sfp=sl.z*.0246+sph,sk=min(1.,position.y*2.2);transformed+=vec3(sin(time*2.6+sfp*5.+position.y),sin(time*3.1+sfp*9.)*.6,cos(time*2.2+sfp*7.+position.x))*.022*sk*GW;}`,
  CUT: `if(vSL.w>.5){vec2 tq=vSU*vec2(textureSize(scA,0).xy);float lv=max(0.,.5*log2(max(dot(dFdx(tq),dFdx(tq)),dot(dFdy(tq),dFdy(tq)))));float a=sc.a*(1.+min(lv,5.)*.13);a=(a-.45)/max(fwidth(a),.06)+.5;if(a<LIM)discard;}`,
  mat(two, band) {
    const m = GFX.own(new THREE.MeshStandardMaterial({ side: two ? THREE.DoubleSide : THREE.FrontSide, roughness: 1, metalness: 0 })); m.userData.scan = true; if (two) m.defines.LEAF = '';
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, this.U, { time: U.time, band: { value: m.userData.band = band || new THREE.Vector4(0, 0, 1e8, 2e8) } });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n#define GW 1.\ninvariant gl_Position;uniform float time;uniform vec4 band;varying vec2 vBd;attribute vec4 sl;varying vec2 vSU;flat varying vec4 vSL;varying float vAO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSU=uv;vSL=sl;vAO=sl.y/255.;' + (two ? this.SWAY : '') + '\n#ifdef USE_INSTANCING\n{float D=distance(instanceMatrix[3].xyz,cameraPosition);vBd=vec2(band.y>0.?smoothstep(band.x,band.y,D):1.,smoothstep(band.z,band.w,D));if(vBd.x<=0.||vBd.y>=1.)transformed=vec3(0.);}\n#else\nvBd=vec2(1.,0.);\n#endif');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        precision highp sampler2DArray;uniform sampler2DArray scA,scN;varying vec2 vSU,vBd;flat varying vec4 vSL;varying float vAO;
        vec3 sbump(vec3 N,vec3 p,vec2 u,vec3 m){vec3 q0=dFdx(p),q1=dFdy(p);vec2 s0=dFdx(u),s1=dFdy(u);vec3 a=cross(q1,N),b=cross(N,q0),T=a*s0.x+b*s1.x,B=a*s0.y+b*s1.y;float d=max(dot(T,T),dot(B,B)),k=d<1e-20?0.:inversesqrt(d);return normalize(T*(m.x*k)+B*(m.y*k)+N*m.z);}`)
        .replace('#include <color_fragment>', `#include <color_fragment>
        if(vBd.x<1.&&gDz()>=vBd.x||vBd.y>0.&&gDz()<vBd.y)discard;vec4 sc=texture(scA,vec3(vSU,vSL.x)),sn=texture(scN,vec3(vSU,vSL.x));${this.CUT.replace('LIM', 'mix(.5,.12+.76*gIgn(gl_FragCoord.xy+GV[0].y*5.588),GV[3].w)')}
        diffuseColor.rgb*=sc.rgb*sc.rgb*(sc.rgb*.305+.695)*mix(.62,1.,vAO);
        #ifdef LEAF
        if(vSL.w>.5){float lf=vSL.z/255.;diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.6,.1))),diffuseColor.rgb,.72)*mix(vec3(.84,.9,.86),vec3(1.1,1.02,.88),lf);}
        #endif`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vSL.w>.5?max(.55,sn.b*.95):clamp(sn.b,.08,1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vSL.w>.5?0.:clamp((1.-sn.a)*1.335,0.,1.);')
        .replace('#include <normal_fragment_begin>', 'float faceDirection=gl_FrontFacing?1.:-1.;vec3 normal=normalize(vNormal);' + (two ? 'if(vSL.w<.5)normal*=faceDirection;' : '') + 'vec3 geometryNormal=normal;')
        .replace('#include <normal_fragment_maps>', 'normal=sbump(normal,-vViewPosition,vSU,vSL.w>.5?vec3((sn.xy*2.-1.)*.55,1.):vec3(sn.xy*2.-1.,sqrt(max(.05,1.-dot(sn.xy*2.-1.,sn.xy*2.-1.)))));')
        .replace('#include <aomap_fragment>', `reflectedLight.indirectDiffuse*=vSL.w>.5?mix(.95,2.3,vAO):vAO;reflectedLight.indirectSpecular*=vAO*vAO*(vSL.w>.5?.1:mix(.3,1.,smoothstep(.75,.45,roughnessFactor)));
        #if NUM_DIR_LIGHTS > 0
        if(vSL.w>.5){reflectedLight.directSpecular*=.28;}
        if(vSL.w>.5)reflectedLight.directDiffuse+=gSun*diffuseColor.rgb*vec3(.85,.88,.4)*(.16+.42*pow(max(0.,dot(normalize(vViewPosition),-directionalLights[0].direction)),3.))*mix(.35,1.,vAO);
        #endif`);
    }; m.customProgramCacheKey = () => 'scan' + two; return m;
  },
  // A quick first look at the leaves: only how far away they are. The lighting that follows writes no depth of its own, so the graphics chip
  // skips everything behind the nearest leaf, and each dot of the picture is lit once instead of once for every leaf in the tree.
  first(bd) {
    return new THREE.ShaderMaterial({ defines: { STANDARD: 1 }, uniforms: { ...this.U, GV: { value: GV }, time: U.time, band: { value: bd } }, side: THREE.DoubleSide, colorWrite: false,
      vertexShader: '#include <common>\n#define GW 1.\ninvariant gl_Position;uniform float time;uniform vec4 band;varying vec2 vBd,vSU;attribute vec4 sl;flat varying vec4 vSL;void main(){vec3 transformed=position;vSU=uv;vSL=sl;' + this.SWAY + '{float D=distance(instanceMatrix[3].xyz,cameraPosition);vBd=vec2(band.y>0.?smoothstep(band.x,band.y,D):1.,smoothstep(band.z,band.w,D));if(vBd.x<=0.||vBd.y>=1.)transformed=vec3(0.);}\n#include <project_vertex>\n}',
      fragmentShader: '#include <common>\nprecision highp sampler2DArray;uniform sampler2DArray scA;varying vec2 vSU,vBd;flat varying vec4 vSL;void main(){if(vBd.x<1.&&gDz()>=vBd.x||vBd.y>0.&&gDz()<vBd.y)discard;vec4 sc=texture(scA,vec3(vSU,vSL.x));' + this.CUT.replace('LIM', 'mix(.5,.12+.76*gIgn(gl_FragCoord.xy+GV[0].y*5.588),GV[3].w)') + 'gl_FragColor=vec4(1.);}' });
  },
  shade() { const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); d.onBeforeCompile = s => { Object.assign(s.uniforms, this.U, { time: U.time }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n#define GW 1.\nuniform float time;attribute vec4 sl;varying vec2 vSU;flat varying vec4 vSL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSU=uv;vSL=sl;' + this.SWAY); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nprecision highp sampler2DArray;uniform sampler2DArray scA;varying vec2 vSU;flat varying vec4 vSL;').replace('#include <map_fragment>', 'if(vSL.w>.5){float a=texture(scA,vec3(vSU,vSL.x)).a;if(a<.4)discard;}'); }; d.customProgramCacheKey = () => 'scand'; return d; }
};

const Flora = {
  S: {}, list: [], t: 0, at: new THREE.Vector3(1e9, 0, 0), look: new THREE.Vector3(),
  add(k, x, y, z, s, yaw, r = 1, g = 1, b = 1) { (this.S[k] = this.S[k] || []).push([x, y, z, s, yaw, r, g, b]); },
  // Photograph each kind from eight sides: colour, and which way every bit of it faces.
  bake(R, names) {
    const N = 256, o = { minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, format: THREE.RGBAFormat }, A = new THREE.WebGLRenderTarget(N * 8, N * names.length, o), B = new THREE.WebGLRenderTarget(N * 8, N * names.length, o), sc = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, 0, .1, 200), oc = R.getClearColor(new THREE.Color()).clone(), oa = R.getClearAlpha();
    const mk = q => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: this.U = this.U || { ...Scan.U }, vertexShader: 'attribute vec4 sl;varying vec2 vSU;flat varying vec4 vSL;varying vec3 n;void main(){vSU=uv;vSL=sl;n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `precision highp sampler2DArray;uniform sampler2DArray scA;varying vec2 vSU;flat varying vec4 vSL;varying vec3 n;void main(){vec4 sc=texture(scA,vec3(vSU,vSL.x),-.7);if(vSL.w>.5&&sc.a<.4)discard;float ao=vSL.y/255.;${q ? 'vec3 m=normalize(n);if(vSL.w<.5&&!gl_FrontFacing)m=-m;gl_FragColor=vec4(m*.5+.5,ao);' : 'vec3 c=sc.rgb*sc.rgb*(sc.rgb*.305+.695)*mix(.62,1.,ao);gl_FragColor=vec4(sqrt(c),1.);'}}` });
    const M = [mk(0), mk(1)], mesh = new THREE.Mesh(undefined, M[0]); mesh.frustumCulled = false; sc.add(mesh); [A, B].forEach((T, q) => { mesh.material = M[q]; R.setRenderTarget(T); R.setClearColor(q ? 0x80ff80 : 0x4d5638, 0); R.clear(); T.texture.generateMipmaps = false; const ac = R.autoClear; R.autoClear = false; names.forEach((k, j) => { const I = Scan.I[k], w = I.w * 1.04; mesh.geometry = Scan.G[k][0]; cam.left = -w; cam.right = w; cam.top = I.h * 1.02; cam.bottom = 0; cam.updateProjectionMatrix(); for (let v = 0; v < 8; v++) { const a = v * Math.PI / 4; cam.position.set(Math.sin(a) * 90, 0, Math.cos(a) * 90); cam.rotation.set(0, a, 0); T.viewport.set(v * N, j * N, N, N); T.scissor.set(v * N, j * N, N, N); T.scissorTest = true; T.texture.generateMipmaps = j === names.length - 1 && v === 7; R.setRenderTarget(T); R.render(sc, cam); } }); R.autoClear = ac; T.scissorTest = false; }); R.setRenderTarget(null); R.setClearColor(oc, oa); return [A.texture, B.texture];
  },
  card(tx, rows) {
    const m = GFX.own(new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, side: THREE.DoubleSide })), u = { fA: { value: tx[0] }, fB: { value: tx[1] }, band: { value: this.band = new THREE.Vector4(0, 0, 1e8, 2e8) } };
    m.onBeforeCompile = s => { Object.assign(s.uniforms, u);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 iS;uniform vec4 band;varying vec2 vQ,vBd;flat varying vec4 vR;').replace('#include <beginnormal_vertex>', 'vec3 objectNormal=vec3(0.,1.,0.);')
        .replace('#include <begin_vertex>', `vec3 co=instanceMatrix[3].xyz,tc=cameraPosition-co;{float D=length(tc);vBd=vec2(band.y>0.?smoothstep(band.x*iS.w,band.y*iS.w,D):1.,smoothstep(band.z*min(1.,iS.w*1.4),band.w*min(1.,iS.w*1.4),D));}float sz=length(instanceMatrix[0].xyz);vec2 fd=normalize(tc.xz+1e-4);vec3 lc=vec3(dot(instanceMatrix[0].xyz,vec3(fd.x,0.,fd.y)),0.,dot(instanceMatrix[2].xyz,vec3(fd.x,0.,fd.y)));float vw=mod(floor(atan(lc.x,lc.z)/6.2831853*8.+.5),8.);
        vQ=vec2((vw+uv.x)/8.,(iS.x+uv.y)/${rows}.);vR=vec4(instanceMatrix[0].x/sz,instanceMatrix[0].z/sz,(iS.x+.004)/${rows}.,(iS.x+.996)/${rows}.);vec3 wp0=vec3(fd.y,0.,-fd.x)*(uv.x-.5)*2.*iS.y*sz+vec3(0.,uv.y*iS.z*sz,0.);vec3 transformed=vec3(dot(wp0,instanceMatrix[0].xyz),wp0.y*sz,dot(wp0,instanceMatrix[2].xyz))/(sz*sz);`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D fA,fB;varying vec2 vQ,vBd;flat varying vec4 vR;').replace('#include <color_fragment>', `#include <color_fragment>
        if(vBd.x<1.&&gDz()>=vBd.x||vBd.y>0.&&gDz()<vBd.y)discard;vec2 fq=vec2(vQ.x,clamp(vQ.y,vR.z,vR.w));vec4 fa=texture2D(fA,fq),fb=texture2D(fB,fq);vec2 tq=vQ*vec2(2048.,${rows * 256}.);float lv=max(0.,.5*log2(max(dot(dFdx(tq),dFdx(tq)),dot(dFdy(tq),dFdy(tq)))));if(fa.a*(1.+lv*.09)<mix(.4,.12+.6*gIgn(gl_FragCoord.xy+GV[0].y*5.588),GV[3].w))discard;fa.rgb/=max(fa.a,.35);diffuseColor.rgb*=min(fa.rgb,vec3(1.))*min(fa.rgb,vec3(1.));float fao=fb.a/max(fa.a,.35);`)
        .replace('#include <normal_fragment_begin>', 'vec3 fn=fb.xyz*2.-1.;fn=vec3(vR.x*fn.x-vR.y*fn.z,fn.y,vR.y*fn.x+vR.x*fn.z);vec3 normal=normalize((viewMatrix*vec4(fn,0.)).xyz);vec3 geometryNormal=normal;').replace('#include <normal_fragment_maps>', '')
        .replace('#include <aomap_fragment>', `reflectedLight.indirectDiffuse*=mix(.62,2.1,clamp(fao,0.,1.));reflectedLight.indirectSpecular*=.07;
        #if NUM_DIR_LIGHTS > 0
        reflectedLight.directDiffuse+=gSun*diffuseColor.rgb*vec3(.8,.88,.42)*(.1+.32*pow(max(0.,dot(normalize(vViewPosition),-directionalLights[0].direction)),3.))*clamp(fao,.3,1.);
        #endif`); }; m.customProgramCacheKey = () => 'scanfar'; return m;
  },
  // Where leaves gather on the ground: under every tree, wider under wide ones.
  get spots() { const L = []; for (const k of ['jaca', 'isla', 'islb', 'smal', 'palw']) for (const t of this.S[k] || []) L.push([t[0], t[2], clamp(Scan.I[k].w * t[3] * .72, 1, 5)]); return L; },
  finish(scene, R) {
    const names = Object.keys(this.S), col_ = new THREE.Color(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new V3(0, 1, 0), tx = this.bake(R, names); let all = 0;
    names.forEach((k, row) => { const L = this.S[k], n = L.length, M = new Float32Array(n * 16), C = new Float32Array(n * 3), I = Scan.I[k]; all += n; L.forEach((t, i) => { m4.compose(new V3(t[0], t[1], t[2]), q.setFromAxisAngle(up, t[4]), new V3(t[3], t[3], t[3])).toArray(M, i * 16); C[i * 3] = t[5]; C[i * 3 + 1] = t[6]; C[i * 3 + 2] = t[7]; });
      const plant = k !== 'ccar' && !/bould|cliff/.test(k), lod = [0, 1, 2, 3].map(l => { const cap = Math.min(n, [40, 160, 400, 800][l]), g = Scan.G[k][l] || Scan.G[k][Math.min(l, Scan.G[k].length - 1)], bd = new THREE.Vector4(0, 0, 1e8, 2e8), I2 = new THREE.InstancedMesh(g, Scan.mat(plant, bd), cap); I2.bd = bd; I2.instanceMatrix.setUsage(THREE.DynamicDrawUsage); I2.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3); I2.instanceColor.setUsage(THREE.DynamicDrawUsage); I2.frustumCulled = false; I2.castShadow = I2.receiveShadow = true; if (plant) I2.customDepthMaterial = Scan.depth; I2.count = 0; I2.cap = cap; scene.add(I2);
        if (plant) { const P = I2.pre = new THREE.InstancedMesh(g, Scan.first(bd), cap), m = I2.material; P.instanceMatrix = I2.instanceMatrix; P.frustumCulled = false; P.count = 0; P.renderOrder = -1; I2.renderOrder = .5; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = 0; m.polygonOffsetUnits = -2; scene.add(P); } return I2; }); for (const [l, n] of [[3, 1], [2, 2]]) for (const m of [lod[l], lod[l].pre]) if (m) m.layers.enable(n); this.list.push({ k, row, n, M, C, lod, w: I.w * 1.04, h: I.h * 1.02, big: clamp(I.h * L[0][3] / 7, .42, 1.7) }); });
    const g = new THREE.PlaneGeometry(1, 1), F = this.far = new THREE.InstancedMesh(g, this.card(tx, names.length), all); F.instanceMatrix.setUsage(THREE.DynamicDrawUsage); F.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(all * 3), 3); F.instanceColor.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iS', new THREE.InstancedBufferAttribute(new Float32Array(all * 4), 4)); g.attributes.iS.setUsage(THREE.DynamicDrawUsage); F.frustumCulled = false; F.receiveShadow = true; F.count = 0; scene.add(F); Probe.show(F); this.S = null;
  },
  // Nearest first, so that the leaves in front hide the ones behind before those are lit. Sorted afresh after every few metres.
  order(S, c) { if (!S.o) { S.o = Uint16Array.from({ length: S.n }, (_, i) => i); S.q = new Float32Array(S.n); S.ax = S.az = 1e9; } if ((c.x - S.ax) ** 2 + (c.z - S.az) ** 2 > 16) { S.ax = c.x; S.az = c.z; const M = S.M, q = S.q; for (let i = 0; i < S.n; i++) q[i] = (M[i * 16 + 12] - c.x) ** 2 + (M[i * 16 + 14] - c.z) ** 2; S.o.sort((a, b) => q[a] - q[b]); } return S.o; },
  // Shadows are soft, so trees cast them with a lighter shape, two steps down.
  light(on) { for (const S of this.list) { const L = S.lod; for (const T of L) if (on) T.own = T.geometry; else { T.geometry = T.own; T.castShadow = true; } } },
  // The shadow layer by the feet needs only the trees around it, the widest one only their outlines.
  layer(i) { for (const S of this.list) { const L = S.lod; for (let g = 0; g < 4; g++) { L[g].geometry = L[i === 2 ? 3 : Math.min(3, g + (i ? 2 : 1))].own; L[g].castShadow = i > 0 || g < 2 || g === 2 && S.big < .9; } } },
  // Sort every plant into near, middle or far, whenever the view has moved enough to matter.
  update(cam) {
    const c = cam.position, f = cam.getWorldDirection(this.fw = this.fw || new THREE.Vector3()); if (this.key === Look.q.plant * 9 + Look.q.view && this.t++ % 3 | 0 || this.key === Look.q.plant * 9 + Look.q.view && c.distanceToSquared(this.at) < 2 && f.dot(this.look) > .985) return; this.key = Look.q.plant * 9 + Look.q.view; this.at.copy(c); this.look.copy(f);
    let near = 0; for (const S of this.list) if (S.h > 2.5 && S.k !== 'ccar') for (let i = 0; i < S.n; i++) { const x = S.M[i * 16 + 12] - c.x, z = S.M[i * 16 + 14] - c.z; if (x * x + z * z < 2500) near++; } this.thick = clamp(1.2 - near / 150, .62, 1);
    const v = Look.q.plant, wide = (Look.q.view > 3 ? 1.2 : 1) * this.thick, r = [[0, 0, 5.5, 9][v] * wide, [0, 6, 15, 25][v] * wide, [4, 20, 34, 54][v] * wide, [18, 44, 76, 118][v] * wide], end = [220, 420, 900, 1600][v], B = .82, F = this.far, fm = F.instanceMatrix.array, fc = F.instanceColor.array, fs = F.geometry.attributes.iS.array, N = [0, 0, 0, 0]; let nf = 0;
    for (const S of this.list) {
      const M = S.M, C = S.C, L = S.lod, b = S.big, R = r.map(q => q * b), A = R.map(q => q * q), a3 = (end * Math.min(1, b * 1.4)) ** 2; N.fill(0); const O = this.order(S, c); { const e = O[Math.min(S.n - 1, [0, 0, 3, 5][v])] * 16, d = Math.sqrt((M[e + 12] - c.x) ** 2 + (M[e + 14] - c.z) ** 2); if (S.n > 6 && d < R[0]) { R[0] = Math.max(R[0] * .3, d); A[0] = R[0] * R[0]; } } for (let g = 0; g < 4; g++) L[g].bd.set(g ? R[g - 1] * B : 0, g ? Math.max(.01, R[g - 1]) : 0, R[g] * B, Math.max(.01, R[g]));
      for (let e = 0; e < S.n; e++) {
        const i = O[e], j = i * 16, x = M[j + 12] - c.x, y = M[j + 13] - c.y, z = M[j + 14] - c.z, d = x * x + y * y + z * z; if (d > a3) continue; const ah = x * f.x + y * f.y + z * f.z; if (ah < -26) continue; const s = M[j + 5]; if (d > 900 && (ah < d ** .5 * .28 - 12 && d > 2500 || Occ.hidden(M[j + 12], M[j + 14], S.w * s, M[j + 13] + S.h * s))) continue;
        for (let g = 0; g < 5; g++) { let q, T = null; if (g < 4) { if (g && d < A[g - 1] * B * B * .9 || d >= A[g] * 1.05 || N[g] >= L[g].cap) continue; T = L[g]; q = N[g]++; } else { if (d < A[3] * B * B * .94 || ah < -4) continue; q = nf++; fs[q * 4] = S.row; fs[q * 4 + 1] = S.w; fs[q * 4 + 2] = S.h; fs[q * 4 + 3] = b; } const m = T ? T.instanceMatrix.array : fm, k = T ? T.instanceColor.array : fc, o = q * 16; for (let e = 0; e < 16; e++) m[o + e] = M[j + e]; k[q * 3] = C[i * 3]; k[q * 3 + 1] = C[i * 3 + 1]; k[q * 3 + 2] = C[i * 3 + 2]; }
      }
      for (let g = 0; g < 4; g++) { const T = L[g], n = N[g]; T.count = n; T.visible = n > 0; if (T.pre) { T.pre.count = n; T.pre.visible = n > 0; } if (n) for (const [a, s] of [[T.instanceMatrix, 16], [T.instanceColor, 3]]) { a.updateRange.count = n * s; a.needsUpdate = true; } } }
    const r1 = r[3]; this.band.set(r1 * B, r1, end * .86, end); F.count = nf; F.visible = nf > 0; if (nf) for (const [a, s] of [[F.instanceMatrix, 16], [F.instanceColor, 3], [F.geometry.attributes.iS, 4]]) { a.updateRange.count = nf * s; a.needsUpdate = true; }
  }
};
// Decide which kind of tree stands where, then fill gardens, parks and hills with shrubs and rocks.
function buildTrees(T) {
  const R = RNG(912), tint = () => { const g = R.r(.66, 1); return [g * R.r(.8, 1), g, g * R.r(.8, 1)]; }, put = (k, x, y, z, s, sink = /^isl/.test(k) ? .17 : .06) => Flora.add(k, x, y - sink * s, z, s, R() * TAU, ...tint());
  for (const [x, y, z, s] of T.palm) { const avenue = Math.floor(x / 160) * 3 + Math.floor(z / 160) * 5; if (avenue % 3 === 0) put('palw', x, y, z, s * R.r(.8, 1.15)); else { put('palm', x, y, z, s * 1.05); const t = Flora.S.palm[Flora.S.palm.length - 1]; t[5] *= .74; t[6] *= .9; t[7] *= 1.25; } }
  for (const [x, y, z, s] of T.round) { const city = inCity(x, z); if (city && s < .95) R() < .4 ? put('isla', x, y, z, s * 1.2) : put(R() < .25 ? 'islb' : 'smal', x, y, z, s * 1.35); else if (city) R() < .55 ? put('jaca', x, y, z, s * .36) : put('smal', x, y, z, s * 1.5); else { const q = R(); q < .4 ? put('jaca', x, y, z, s * .34) : q < .7 ? put('isla', x, y, z, s * 1.35) : put('smal', x, y, z, s * 1.4); } }
  for (const [x, y, z, s] of T.pine) put('islb', x, y, z, s * 1.6);
  // Rain trees spread wide over the pavements; the forest mixes everything, tall and close.
  for (const [x, y, z, s] of T.rain) { const q = R() < .75; R(); put(q ? 'jaca' : 'isla', x, y, z, (q ? .44 : 1.5) * s); }
  for (const [x, y, z, s] of T.wild) { const q = R(); q < .42 ? put('jaca', x, y, z, s * .4) : q < .68 ? put(q < .55 ? 'isla' : 'islb', x, y, z, s * 1.55) : q < .92 ? put('smal', x, y, z, s * 1.7) : put('palw', x, y, z, s * .9); }
  // Shrubs under the forest, along garden walls and in the park beds.
  for (let k = 0, n = 0; k < 60000 && n < 3600; k++) { const x = R.r(MX0 + 4, MX1 - 4), z = R.r(MZ0 + 4, MZ1 - 4), q = kindAt(x, z); if (q !== 7 && q !== 3 && q !== 2 || kerbAt(x, z) < 3.4) continue; if (q === 3 && (vnoise(x / 14 + 3, z / 14) < .62 || R() < .3) || q === 2 && R() < .72 || !Solid.free(x, z, .75)) continue; n++; for (let e = q === 7 ? 1 : 4; e--;) { const X = x + (e ? R.r(-.7, .7) : 0), Z = z + (e ? R.r(-.7, .7) : 0); if (e && kindAt(X, Z) !== q) continue; put(R() < .5 ? 'shra' : 'shrb', X, CITY_Y + KERB + hillAt(X, Z), Z, q === 7 ? R.r(.55, 1.35) : R.r(.5, .82), q === 7 ? .08 : .05); } }
}

/* ---------- small plants ---------- */
// Scanned grass tufts, ferns, flowers and weeds, each where it would really grow: ferns and tall grass under the trees, periwinkle and broad leaves
// in the beds, dandelions in the lawns, uncut tufts around the trunks, and weeds in the cracks along the walls. They stand on a carpet that moves with the view.
const Grass = {
  // name, how many on 100 square metres, how far they are seen, how far they show every leaf
  K: [['gras', 120, 28, 5], ['grab', 150, 24, 4.5], ['fern', 18, 36, 8], ['weed', 60, 20, 4.5], ['nett', 10, 26, 6], ['dand', 26, 18, 4.5], ['peri', 150, 28, 5.5], ['anth', 60, 36, 8], ['cala', 60, 32, 7]],
  init(scene) {
    const R = RNG(77), c = new THREE.Color(); this.G = this.K.filter(k => Scan.G[k[0]]).map(([name, per, far, near]) => { const D = far * 2, n = Math.round(per * D * D / 100), P = new Float32Array(n * 8), C = new Float32Array(n * 3), r = [near, near * 2.3, far], G = Scan.G[name];
      for (let i = 0; i < n; i++) { P[i * 8] = R.r(-far, far); P[i * 8 + 1] = R.r(-far, far); P[i * 8 + 2] = R() * TAU; P[i * 8 + 3] = R.r(.72, 1.25); P[i * 8 + 4] = P[i * 8 + 5] = 1e9; const q = R.r(.78, 1.12) * (name === 'gras' || name === 'grab' ? 1.45 : 1); C[i * 3] = q * R.r(.86, 1.06); C[i * 3 + 1] = q; C[i * 3 + 2] = q * R.r(.8, 1); }
      const L = r.map((e, l) => { const cap = Math.min(n, Math.ceil(per * 1.35 * Math.PI * e * e / 100) + 40), bd = new THREE.Vector4(l ? r[l - 1] * .84 : 0, l ? r[l - 1] : 0, l < 2 ? e * .84 : e * .72, e), M = new THREE.InstancedMesh(G[Math.min(l, G.length - 1)], Scan.mat(true, bd), cap); M.instanceMatrix.setUsage(THREE.DynamicDrawUsage); M.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3); M.instanceColor.setUsage(THREE.DynamicDrawUsage); M.frustumCulled = false; M.receiveShadow = true; M.count = 0; M.cap = cap; scene.add(M); return M; });
      return { name, far, D, n, P, C, r, L, q: -1 }; });
  },
  // Beside a wall (1), beside a trunk (2), inside something (3), or in the open (0).
  by(x, z) { let k = 0; for (const b of Solid.near(x, z)) { if (b.round) { const d = dist2(b.x, b.z, x, z) - b.r; if (d < .02) return 3; if (d < .55 && b.r < .6) k = 2; } else { if (Solid.in(b, x, z, .03)) return 3; if (Solid.in(b, x, z, .24) && b.y1 - b.y0 > 1.5) k = k || 1; } } return k; },
  // How large a plant of this kind grows here; 0 where it does not.
  grow(name, x, z, h) {
    if (!inCity(x, z)) return 0; const k = kindAt(x, z); if (k === 0 || k === 4 || k === 5 || k === 6 || k === 9) return 0; const v = vnoise(x / 9 + 3, z / 9), w = vnoise(x / 3.7, z / 3.7 + 8); let s = 0;
    if (k === 7) s = { gras: v > .42 ? .75 + w * .6 : 0, grab: w > .34 ? 1.1 : 0, fern: v < .6 && w > .42 ? .8 + w * .6 : 0, weed: w > .5 ? 1.2 : 0, nett: v > .5 ? 1.2 : 0, dand: 0, peri: 0, anth: h < .3 && v < .46 ? .95 : 0, cala: h < .3 && v > .58 ? 1 : 0 }[name];
    else if (k === 2) s = { gras: v > .62 && w > .5 ? .55 : 0, grab: v > .5 && w > .42 ? .62 : 0, weed: w > .62 ? 1 : 0, dand: w > .45 ? 1 : 0, nett: 0, fern: 0 }[name] || 0;
    else if (k === 3) s = { dand: w > .6 ? .9 : 0, weed: w > .68 ? .8 : 0 }[name] || 0;
    else if (k === 8) { const e = vnoise(x / 17 + 40, z / 17); s = { peri: e < .47 ? 1.15 : 0, anth: e >= .47 && e < .6 ? .8 : 0, cala: e >= .6 ? .95 : 0, grab: h < .12 ? .6 : 0 }[name] || 0; }
    const n = this.by(x, z); if (n === 3) return 0; if (n === 2 && (k === 2 || k === 3)) s = { gras: .5, grab: .75, weed: 1 }[name] || s; if (k === 1 || k === 10) s = n && name === 'weed' && h < .4 && w > .35 ? .8 : n === 2 && name === 'grab' && h < .5 ? .5 : 0; return kerbAt(x, z) < .3 ? 0 : s;
  },
  update(f) {
    const q = [0, .22, .55, 1][Look.of('grass', 'plant') > 13e3 ? 3 : Look.of('grass', 'plant') > 5e3 ? 2 : Look.of('grass', 'plant') > 1 ? 1 : 0]; if (this.fx !== undefined && Math.abs(f.x - this.fx) < .35 && Math.abs(f.z - this.fz) < .35 && Math.abs(f.y - this.fy) < 1 && this.fq === q) return; this.fx = f.x; this.fz = f.z; this.fy = f.y; this.fq = q; const up = f.y - terrainH(f.x, f.z) > 34;
    for (const S of this.G) {
      const { P, C, L, r, D, far } = S, N = up ? 0 : Math.round(S.n * q), k = [0, 0, 0], T = L.map(m => m.instanceMatrix.array), H = L.map(m => m.instanceColor.array);
      for (let i = 0; i < N; i++) {
        const o = i * 8, x = f.x + (((P[o] - f.x) % D + D * 1.5) % D) - far, z = f.z + (((P[o + 1] - f.z) % D + D * 1.5) % D) - far; if (Math.abs(x - P[o + 4]) > .01 || Math.abs(z - P[o + 5]) > .01) { P[o + 4] = x; P[o + 5] = z; const s = this.grow(S.name, x, z, i * .61803 % 1); P[o + 6] = s ? s * P[o + 3] : 0; if (s) P[o + 7] = groundAt(x, z, terrainH(x, z) + 1.2) - .015; }
        const s = P[o + 6]; if (!s) continue; const y = P[o + 7], d = Math.hypot(x - f.x, y - f.y, z - f.z); if (d > far) continue;
        for (let l = 0; l < 3; l++) { if (d > r[l] || l && d < r[l - 1] * .83 || k[l] >= L[l].cap) continue; const j = k[l]++, m = T[l], e = j * 16, c = Math.cos(P[o + 2]) * s, n = Math.sin(P[o + 2]) * s; m[e] = c; m[e + 1] = 0; m[e + 2] = -n; m[e + 3] = 0; m[e + 4] = 0; m[e + 5] = s; m[e + 6] = 0; m[e + 7] = 0; m[e + 8] = n; m[e + 9] = 0; m[e + 10] = c; m[e + 11] = 0; m[e + 12] = x; m[e + 13] = y; m[e + 14] = z; m[e + 15] = 1; H[l][j * 3] = C[i * 3]; H[l][j * 3 + 1] = C[i * 3 + 1]; H[l][j * 3 + 2] = C[i * 3 + 2]; }
      }
      L.forEach((m, l) => { m.count = k[l]; m.visible = k[l] > 0; if (k[l]) for (const [a, s] of [[m.instanceMatrix, 16], [m.instanceColor, 3]]) { a.updateRange.count = k[l] * s; a.needsUpdate = true; } });
    }
  }
};
const Trees = { n: 0, update(cam) { Flora.update(cam); } };
