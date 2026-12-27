'use strict';
// Small things in the air: dust that glints where light falls through it, and leaves that tumble, land and lie on the pavement.
const Motes = {
  box: [22, 11, 22],
  init(scene) {
    const quad = (n, sx, sy) => { const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(2, 2, sx, sy), o = new Float32Array(n * 4); g.index = q.index; g.setAttribute('position', q.attributes.position); for (let i = 0; i < o.length; i++) o[i] = Math.random(); g.setAttribute('o', new THREE.InstancedBufferAttribute(o, 4)); g.instanceCount = n; return g; };
    const u = this.u = { t: U.time, cam: { value: new THREE.Vector3() }, sun: { value: new THREE.Vector3() }, sunC: { value: new THREE.Color() }, amb: { value: new THREE.Color() }, sm: { value: null }, sM: { value: new THREE.Matrix4() }, on: { value: 0 }, k: { value: 1 }, wd: { value: new THREE.Vector2(.5, .2) }, px: { value: .001 }, gy: { value: 0 }, wild: { value: 0 }, LA: { value: GFX.la.a }, LB: { value: GFX.la.b }, LC: { value: GFX.la.c }, ln: { value: 0 } };
    const SUN = 'uniform sampler2D sm;uniform mat4 sM;uniform float on;float lit(vec3 p){if(on<.5)return .6;vec4 s=sM*vec4(p,1.);if(s.x<.01||s.y<.01||s.x>.99||s.y>.99)return .6;return step(s.z-.0006,unpackRGBAToDepth(textureLod(sm,s.xy,0.)));}';
    this.dust = new THREE.Mesh(quad(2600, 1, 1), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
      vertexShader: `#include <packing>
      attribute vec4 o;uniform float t,k,px;uniform vec3 cam,sun,sunC,amb;uniform vec2 wd;uniform vec4 LA[14],LB[14],LC[14];uniform int ln;varying vec2 q;varying vec3 c;${SUN}
      void main(){vec3 b=vec3(${this.box.map(v => v.toFixed(1)).join()});float w=o.w,h=fract(o.x*91.7+o.z*37.3);vec3 p=o.xyz*b+vec3(wd.x,0.,wd.y)*t*(.25+.35*h)+vec3(0.,sin(t*.13+o.x*40.)*.8-t*.02,0.)+.16*sin(t*vec3(.9,.7,1.1)*(.6+h)+o.yzx*50.);p=mod(p-cam,b)-b*.5+cam;vec3 v=p-cam;float d=length(v);v/=d;float r=.0011+.0032*w*w,rm=px*d*.95,a=1.;if(r<rm){a=r*r/(rm*rm);r=rm;}
        a*=smoothstep(.35,1.4,d)*(1.-smoothstep(b.x*.28,b.x*.49,d))*(.55+.45*sin(t*(1.+4.*h)+o.y*60.));float m=dot(v,sun),g=.62,ph=(1.-g*g)/pow(1.+g*g-2.*g*m,1.5);c=amb*.25;float e=a*max(max(sunC.r,sunC.g),sunC.b)*ph;if(e>.004)c+=sunC*ph*lit(p);
        for(int i=0;i<14;i++){if(i>=ln)break;vec3 z=p-LA[i].xyz;float l=length(z);if(l>LA[i].w)continue;c+=LC[i].rgb*smoothstep(LB[i].w,LC[i].w,dot(z,LB[i].xyz)/max(l,.05))*(1.-smoothstep(LA[i].w*.4,LA[i].w,l))/(1.+l*l*.06)*.42;}
        c*=a*k;q=position.xy;vec4 z=viewMatrix*vec4(p,1.);if(max(c.r,c.g)<.0012)r=0.;z.xy+=position.xy*r;gl_Position=projectionMatrix*z;}`,
      fragmentShader: 'varying vec2 q;varying vec3 c;void main(){float a=max(0.,1.-dot(q,q));gl_FragColor=vec4(c*a*a,1.);}' }));
    this.leaf = new THREE.Mesh(quad(170, 1, 2), new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, toneMapped: false,
      vertexShader: `#include <packing>
      attribute vec4 o;uniform float t,gy,wild;uniform vec3 cam;uniform vec2 wd;varying vec2 q;varying vec3 n,wp;varying float id,li;${SUN}
      mat3 ax(vec3 a,float r){float s=sin(r),c=cos(r),e=1.-c;return mat3(e*a.x*a.x+c,e*a.x*a.y+a.z*s,e*a.z*a.x-a.y*s,e*a.x*a.y-a.z*s,e*a.y*a.y+c,e*a.y*a.z+a.x*s,e*a.z*a.x+a.y*s,e*a.y*a.z-a.x*s,e*a.z*a.z+c);}
      void main(){float H=7.5,life=22.+14.*o.w,e=o.y+t/life,cy=floor(e),f=fract(e),fall=min(f/.52,1.);vec2 rn=fract(sin(vec2(cy*12.99+o.x*78.2,cy*39.3+o.z*47.1))*43758.5);vec3 b=vec3(40.,H,40.),p;p.xz=rn*b.xz+wd*fall*7.+vec2(sin(f*life*1.9+o.x*9.),cos(f*life*1.6+o.z*9.))*.42*(1.-fall)*smoothstep(0.,.1,f);p.xz=mod(p.xz-cam.xz,b.xz)-b.xz*.5+cam.xz;
        float air=1.-smoothstep(.93,1.,fall);p.y=gy+.018+o.w*.012+H*(1.-fall)*(.9+.1*o.w);float sz=mix(.028,.052,o.w)*smoothstep(0.,.03,f)*(1.-smoothstep(.96,1.,f))*(1.-smoothstep(16.,20.,length(p.xz-cam.xz)));
        vec3 l=vec3(position.x*.62,position.y,abs(position.y)*position.y*.28+position.x*position.x*.12);mat3 R=ax(normalize(o.xzy-.5+vec3(.01)),(f*life*(1.6+2.*o.x)+o.z*6.)*air);mat3 F=ax(vec3(0.,1.,0.),o.x*31.);vec3 g=F*vec3(l.x,l.z*.7+.12,-l.y),y=F*vec3(0.,1.,0.);vec3 s=mix(g,R*l,air);n=normalize(mix(y,R*vec3(0.,0.,1.),air));p+=s*sz;wp=p;id=fract(o.x*17.3+o.z*5.1);li=sz>.002?lit(p+vec3(0.,.03,0.)):0.;q=position.xy;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader: `uniform vec3 sunC,amb,sun;uniform float wild;varying vec2 q;varying vec3 n,wp;varying float id,li;void main(){float w=(1.-q.y*q.y)*(.62-.2*q.y);if(abs(q.x)>w)discard;vec3 a=id<.3?vec3(.16,.105,.035):id<.55?vec3(.21,.13,.03):id<.75?vec3(.14,.055,.022):vec3(.075,.11,.025);a*=.8+.35*fract(id*31.);float v=smoothstep(.07,.0,abs(q.x))+.5*smoothstep(.1,0.,abs(fract((q.y-abs(q.x)*.9)*3.5)-.5));a*=1.+.3*v;vec3 N=normalize(n);float d=dot(N,sun)*(dot(N,cameraPosition-wp)<0.?-1.:1.);gl_FragColor=vec4(a*(sunC*li*(max(d,0.)+max(-d,0.)*vec3(.9,.75,.3))+amb*(.75+.25*N.y)),1.);}` }));
    for (const m of [this.dust, this.leaf]) { m.frustumCulled = false; scene.add(m); } this.dust.renderOrder = 6;
  },
  update(cam) {
    const u = this.u, f = Look.q.fx, V = Venue.cam || 0, s = W.suns[1], dry = 1 - Weather.wet, city = inCity(cam.position.x, cam.position.z), h = terrainH(cam.position.x, cam.position.z);
    this.dust.visible = f > 1 && Weather.rain < .3; this.leaf.visible = f > 0 && V < .5; u.cam.value.copy(cam.position); u.px.value = 2 * Math.tan(cam.fov * Math.PI / 360) / Math.max(1, GFX.h); u.on.value = s.visible && s.shadow.map ? 1 : 0; if (s.shadow.map) { u.sm.value = s.shadow.map.texture; u.sM.value.copy(s.shadow.matrix); }
    const night = U.sun.value.y < -.09; u.sun.value.copy(night ? Sky.u.moon.value : U.sun.value); u.sunC.value.copy(night ? SKY.moon : U.sunC.value).multiplyScalar(night ? .05 : 1); u.amb.value.copy(U.hor.value).lerp(U.top.value, .5); u.ln.value = GFX.ln || 0; u.k.value = (.32 + .25 * smooth(15.5, 17, W.hour)) * (1 + V * 1.6) * (.45 + .55 * dry); u.wd.value.set(.5 + .3 * Math.sin(U.time.value * .11), .2 + .25 * Math.sin(U.time.value * .07 + 1)).multiplyScalar(V > .5 ? .12 : 1);
    this.dust.geometry.instanceCount = [0, 0, 1300, 2600][f]; const p = Game.focus; u.gy.value = damp(u.gy.value, groundAt(p.x, p.z, p.y + .5), 6, .016); if (Math.abs(u.gy.value - p.y) > 6) u.gy.value = p.y; this.leaf.geometry.instanceCount = h < 1.6 && !city ? 12 : city ? 80 : 170;
  }
};
