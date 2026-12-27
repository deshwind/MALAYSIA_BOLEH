'use strict';
// Still water: the KLCC lake and the rivers. The lake shows a true mirror picture of the city, drawn from below the surface,
// and its fountains are thousands of drops moved entirely by the graphics chip.
const Mirror = {
  cam: new THREE.PerspectiveCamera(), M: { value: new THREE.Matrix4() }, on: { value: 0 }, tex: { value: null }, y: 0, rt: null, n: 0, wet: 0, hot: false,
  _p: new THREE.Plane(), _q: new THREE.Vector4(), _c: new THREE.Vector4(), _v: new THREE.Vector3(), _t: new THREE.Vector3(),
  // Draws the city as seen in a level mirror at height y.
  draw(R, scene, cam, y, w, h, all) {
    if (!this.rt || this.rt.width !== w || this.rt.height !== h) { if (this.rt) this.rt.dispose(); this.rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true }); this.tex.value = this.rt.texture; }
    const c = this.cam, v = this._v.setFromMatrixPosition(cam.matrixWorld), t = this._t.set(0, 0, -1).applyQuaternion(cam.quaternion); c.position.set(v.x, 2 * y - v.y, v.z); c.up.set(0, 1, 0).applyQuaternion(cam.quaternion); c.up.y *= -1; c.lookAt(v.x + t.x, 2 * y - v.y - t.y, v.z + t.z); c.near = cam.near; c.far = cam.far; c.projectionMatrix.copy(cam.projectionMatrix); c.layers.set(1); c.layers.enable(2); if (all) c.layers.enable(0); c.updateMatrixWorld(); c.matrixWorldInverse.copy(c.matrixWorld).invert();
    this.M.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    // Cut away everything below the water by tilting the near plane onto the surface.
    const p = this._p.set(this._t.set(0, 1, 0), -y + .02).applyMatrix4(c.matrixWorldInverse), k = this._c.set(p.normal.x, p.normal.y, p.normal.z, p.constant), P = c.projectionMatrix, q = this._q; q.x = (Math.sign(k.x) + P.elements[8]) / P.elements[0]; q.y = (Math.sign(k.y) + P.elements[9]) / P.elements[5]; q.z = -1; q.w = (1 + P.elements[10]) / P.elements[14]; k.multiplyScalar(2 / k.dot(q)); P.elements[2] = k.x; P.elements[6] = k.y; P.elements[10] = k.z + 1; P.elements[14] = k.w; c.projectionMatrixInverse.copy(P).invert();
    const au = R.shadowMap.autoUpdate, old = Kit.U.nearR.value, fv = Kit.farParts.map(([m, s]) => { const v = m.visible; m.visible = s.center.distanceTo(cam.position) - s.radius < 700; return v; }), sky = W.sky.position.clone(); W.sky.position.copy(c.position); R.shadowMap.autoUpdate = false; Kit.U.nearR.value = 0; Sky.soft(true); Hall.rf.value = GFX.black; Hall.mk.value = 0; for (const m of Ground.flat) m.visible = false; R.setRenderTarget(this.rt); R.clear(); R.render(scene, c); R.setRenderTarget(null); for (const m of Ground.flat) m.visible = true; Sky.soft(false); Kit.U.nearR.value = old; Kit.farParts.forEach((q, i) => { q[0].visible = fv[i]; }); W.sky.position.copy(sky); R.shadowMap.autoUpdate = au; this.n++; this.y = y; this.hot = true;
  }
};
const Lake = {
  parts: [], jets: null, x: 0, z: 0, y: 0, r: 0,
  build(c, K) {
    this.y = CITY_Y - .1; const P = K.lake; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < P.length; i += 2) { x0 = Math.min(x0, P[i]); x1 = Math.max(x1, P[i]); z0 = Math.min(z0, P[i + 1]); z1 = Math.max(z1, P[i + 1]); } this.x = (x0 + x1) / 2; this.z = (z0 + z1) / 2; this.r = Math.hypot(x1 - x0, z1 - z0) / 2; this.P = P;
  },
  init() {
    const u = this.u = { ...U, GV: { value: GV }, cc: { value: null }, cd: { value: null }, env: { value: null }, pi: { value: new THREE.Matrix4() }, px: { value: new THREE.Vector2() }, rf: Mirror.tex, rm: Mirror.M, ro: Mirror.on, J: { value: new THREE.Vector4(this.x, this.z, 0, 0) }, cp: { value: 1 } };
    const mk = river => new THREE.ShaderMaterial({ defines: river ? { RIVER: 1 } : {}, uniforms: u, toneMapped: false, side: THREE.DoubleSide, vertexShader: 'varying vec3 w;varying vec4 m;uniform mat4 rm;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;m=rm*p;gl_Position=projectionMatrix*viewMatrix*p;}',
      fragmentShader: NOISE + `uniform vec4 GV[14],J;uniform vec3 eye;uniform float time,night,ro,cp;uniform samplerCube env;uniform sampler2D cc,cd,rf;uniform vec2 px;uniform mat4 pi;varying vec3 w;varying vec4 m;
      float hh(vec2 p){float t=time;return ns(p*.55+t*vec2(.22,.13))*.55+ns(p*1.7-t*vec2(.3,-.36))*.27+ns(p*4.3+t*vec2(-.7,.5))*.13+ns(p*9.+t*vec2(.8,.9))*.05;}
      float caus(vec2 p){vec2 q=p*1.5;float a=ns(q+time*.5),b=ns(q*1.3-time*.43+5.);return pow(1.-abs(a-b),9.);}
      void main(){vec3 V=eye-w;float D=length(V);V/=D;vec3 sun=GV[2].xyz,sc=GV[4].rgb,hor=GV[5].rgb,top=GV[6].rgb,amb=mix(hor,top,.5);vec2 q=w.xz;float e=.035+D*.0016;
        #ifdef RIVER
          q+=time*vec2(-.25,.5);float amp=.3;
        #else
          float jd=length(w.xz-J.xy),amp=.1+J.z*.5*exp(-jd*.05);
        #endif
        float a=hh(q),b=hh(q+vec2(e,0.)),c=hh(q+vec2(0.,e));vec2 g=vec2(a-b,a-c)/e*amp/(1.+D*.012);
        #ifndef RIVER
          g+=normalize(w.xz-J.xy+1e-4)*sin(jd*3.1-time*6.)*.09*J.z*exp(-jd*.09);
          for(int i=0;i<2;i++){vec2 s=w.xz*(2.7+float(i)*1.4)+float(i)*4.7,id=floor(s),f=fract(s)-.5;float h=fract(sin(dot(id,vec2(127.1,311.7))+float(i)*31.)*43758.5),t=fract(time*(.8+h*.5)+h);float d=length(f);g+=f/max(d,.01)*sin((d-t*.45)*44.)*smoothstep(.1,0.,abs(d-t*.45))*(1.-t)*GV[0].w*.5;}
        #endif
        vec3 n=normalize(vec3(g.x,1.,g.y));if(V.y<0.)n=-n;float nv=max(dot(n,V),0.),F=.02+.98*pow(1.-nv,5.),day=max(sun.y,0.);vec3 lit=sc*(.12+day)*1.05+amb*.8;
        vec2 s=gl_FragCoord.xy*px,o2=clamp(s+n.xz*.05/(1.+D*.04),.001,.999);vec4 h=pi*vec4(o2*2.-1.,texture2D(cd,o2).r*2.-1.,1.);float sz=length(h.xyz/h.w);if(sz<D-.05){o2=s;h=pi*vec4(o2*2.-1.,texture2D(cd,o2).r*2.-1.,1.);sz=length(h.xyz/h.w);}
        float th=max(sz-D,0.),vd=th*max(V.y,.06);vec3 bg=texture2D(cc,o2).rgb;if(cp<.5){th=.9;vd=.5;bg=vec3(0.);}
        #ifdef RIVER
          vec3 T=exp(-vec3(1.9,1.7,2.3)*vd),deep=vec3(.115,.088,.05)*lit;
        #else
          bg*=1.+caus((eye-V*sz).xz)*.7*day*GV[3].z*smoothstep(.02,.3,vd);vec3 T=exp(-vec3(2.3,1.25,1.5)*(vd+th*.22)),deep=vec3(.032,.078,.066)*mix(.85,1.15,ns(w.xz*.09+time*.02))*lit;
        #endif
        vec3 under=bg*T+deep*(1.-T),r=reflect(-V,n);r.y=abs(r.y)+.01;vec3 rf3=textureLod(env,normalize(r),.8).rgb;
        #ifndef RIVER
          if(ro>.5){vec2 mu=m.xy/m.w+n.xz*(.32+.5/(1.+D*.05))*vec2(.55,-1.)*.35;rf3=textureLod(rf,clamp(mu,.002,.998),clamp(length(g)*5.,0.,2.5)).rgb;}
        #endif
        vec3 hf=normalize(V+sun);float nh=max(dot(n,hf),0.),al=.01+D*.00004,dd=nh*nh*(al-1.)+1.;vec3 gl=sc*min(al/(3.14*dd*dd),700.)*.05*step(0.,sun.y);
        vec3 o=mix(under,rf3,clamp(F*1.12+.02,0.,1.))+gl*(F*6.+.1);
        #ifndef RIVER
          float fo=J.z*smoothstep(.42,.8,ns(w.xz*3.+time*.6)*.5+ns(w.xz*7.-time)*.5+exp(-jd*.35)*.55-jd*.018);o=mix(o,(sc*(.25+day)+amb)*.9,clamp(fo,0.,.8));
        #endif
        float fd=1.-exp(-GV[3].x*D),mu2=max(dot(-V,sun),0.);o=mix(o,hor+sc*(pow(mu2,8.)*.5+pow(mu2,48.)*1.1)*GV[3].z,fd);gl_FragColor=vec4(o,1.);}` });
    const still = mk(false), river = mk(true); for (const [k, g] of Ground.pools) { const G = new THREE.BufferGeometry(); G.setAttribute('position', g.attributes.position.clone()); G.setIndex(g.index); G.translate(0, k === 'bed' ? -1.7 - BED : POOLD - .1, 0); G.computeBoundingSphere(); const m = new THREE.Mesh(G, k === 'bed' ? river : still); m.matrixAutoUpdate = false; W.water.add(m); this.parts.push(m); if (k === 'pool') (this.pools = this.pools || []).push(G.boundingSphere); }
    this.fountains(u);
  },
  // Rings of jets that rise and fall together, and a tall one in the middle; every drop follows its own throw.
  fountains(u) {
    const J = []; for (let k = 0; k < 14; k++) { const a = k / 14 * TAU; J.push([Math.sin(a) * 9, Math.cos(a) * 9, 0, 0, 0, 9]); } for (let k = 0; k < 22; k++) { const a = k / 22 * TAU; J.push([Math.sin(a) * 14, Math.cos(a) * 14, -Math.sin(a) * .34, -Math.cos(a) * .34, 1, 6]); } for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; J.push([Math.sin(a) * 2.2, Math.cos(a) * 2.2, Math.sin(a) * .03, Math.cos(a) * .03, 2, 26]); }
    const N = 26000, A = new Float32Array(N * 4), B = new Float32Array(N * 4), R = RNG(9), W8 = J.map(j => j[4] === 2 ? 5 : j[4] === 0 ? 1.5 : 1), sum = W8.reduce((a, b) => a + b, 0); let n = 0; J.forEach((j, q) => { const c = Math.floor(N * W8[q] / sum); for (let i = 0; i < c && n < N; i++, n++) { A.set([j[0], j[1], j[2] + (R() - .5) * .07, j[3] + (R() - .5) * .07], n * 4); B.set([R(), R(), q / 7, j[4] + j[5] / 100], n * 4); } });
    const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(2, 2); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('ja', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('jb', new THREE.InstancedBufferAttribute(B, 4)); g.instanceCount = n; this.max = n;
    const m = new THREE.ShaderMaterial({ uniforms: Object.assign({ show: { value: 1 }, o: { value: new THREE.Vector3(this.x, this.y, this.z) } }, u), transparent: true, depthWrite: false, toneMapped: false, vertexShader: `attribute vec4 ja,jb;uniform vec3 o,eye,sun;uniform vec4 GV[14];uniform float time,night,show;varying vec2 q;varying vec4 c;
      void main(){q=position.xy;float k=floor(jb.w+.001),H=fract(jb.w+.001)*100.,t=time;float beat=k<.5?.45+.55*pow(.5+.5*sin(t*.9+jb.z*1.2),2.):k<1.5?.5+.5*sin(t*1.3-jb.z*2.4):pow(max(0.,sin(t*.23)),3.)*.9+.12;H*=max(.06,beat)*show;float v0=sqrt(19.6*H)*mix(.9,1.,jb.x),T=2.*v0/9.8,ph=fract(t/max(T,.4)+jb.y),tt=ph*T;
        vec3 v=vec3(ja.z*v0,v0-9.8*tt,ja.w*v0),p=o+vec3(ja.x,0.,ja.y)+vec3(ja.z*v0*tt,v0*tt-4.9*tt*tt,ja.w*v0*tt);float up=smoothstep(0.,.5,ph);vec2 wd=vec2(.35,.18)*tt*.12*tt;p.xz+=wd;
        vec3 E=eye-p;float D=length(E);E/=D;vec3 d=normalize(v+vec3(0.,.001,0.)),s=normalize(cross(d,E));float r=mix(.022,.075,up)*(.6+.8*jb.x*jb.x)*(1.+D*.004)*step(.02,show),l=r*mix(9.,2.6,up);p+=s*position.x*r+d*position.y*l;
        vec3 amb=mix(GV[5].rgb,GV[6].rgb,.45),day=GV[4].rgb*(.18+.5*max(sun.y,0.)+.9*pow(max(dot(-E,sun),0.),6.))+amb*.85;float hu=k<1.5?t*.07+jb.z*.25:t*.05;vec3 hue=clamp(abs(fract(hu+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.);hue=mix(hue,vec3(1.),.3);c=vec4(mix(day,hue*1.15*exp(-(p.y-o.y)*.045)+.03,night),mix(.42,.13,up)*(1.-smoothstep(.9,1.,ph))*(1.-smoothstep(180.,420.,D)));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader: 'varying vec2 q;varying vec4 c;void main(){float a=max(0.,1.-dot(q,q));gl_FragColor=vec4(c.rgb,c.a*a);}' });
    const F = this.jets = new THREE.Mesh(g, m); F.frustumCulled = false; F.renderOrder = 5; W.water.add(F);
  },
  // Water needs the finished picture behind it, so its settings follow the main view.
  before(cam, G) { const u = this.u, c = G.copy; if (!u) return; u.cp.value = c ? 1 : 0; u.cc.value = c ? c.texture : G.black; u.cd.value = c ? c.depthTexture : G.black; u.pi.value.copy(cam.projectionMatrixInverse); u.px.value.set(1 / G.w, 1 / G.h); u.env.value = Probe.env.texture; },
  update(R, scene, cam) {
    if (!this.u) return; const c = cam.position, d = Math.max(0, dist2(c.x, c.z, this.x, this.z) - this.r), on = has(W.hour, 9, 23.5) && Weather.rain < .5, near = d < 420; this.show = damp(this.show === undefined ? 1 : this.show, on ? 1 : 0, .8, .016); this.jets.material.uniforms.show.value = this.show; this.jets.visible = near && this.show > .02; this.jets.geometry.instanceCount = Math.floor(this.max * [.2, .4, .75, 1][Math.min(3, Look.q.fx)]); this.u.J.value.set(this.x, this.z, this.show, 0);
    let want = Look.q.fx > 1 && !(Venue.cam > .9) && c.y > this.y + .05; if (want) { const f = this.fr = this.fr || new THREE.Frustum(), M = this.fm = this.fm || new THREE.Matrix4(); f.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse.copy(cam.matrixWorld).invert())); want = this.pools.some(s => s.center.distanceTo(c) - s.radius < 300 && f.intersectsSphere(s) && !Occ.hidden(s.center.x, s.center.z, s.radius, this.y + .2)); }
    // After rain the streets are mirrors too. Lake and road lie almost level, so one picture serves both.
    let y = this.y; const F = Game.focus, wet = Look.film && GV[2] > .08 && !(Venue.cam > .5); if (wet && !want) { const h = terrainH(F.x, F.z); y = Math.abs(h - CITY_Y) < .5 ? CITY_Y + KERB + .035 : h + .02; } const go = want || wet && c.y > y + .15; Mirror.wet = wet && go ? 1 : 0;
    Mirror.on.value = want ? 1 : 0; if (go) { const k = Look.q.fx > 2 ? .5 : .33; Mirror.draw(R, scene, cam, y, Math.max(2, Math.round(GFX.w * k)), Math.max(2, Math.round(GFX.h * k))); }
  }
};
