'use strict';
// Asset loading, photographic surface materials, and the HDR post-processing chain.
const ASSETS = {}, IMG = {};
function ASSET(k, d) { ASSETS[k] = d; }
const SURF = ['asphalt', 'paving', 'concrete', 'plaster', 'brick', 'roof', 'steel', 'planks', 'cobble', 'grass', 'sand', 'rock', 'cracks', 'forest', 'floor', 'cliff', 'lock', 'gran', 'redpv', 'sqpav', 'terra', 'track', 'mossy', 'wplas', 'clad', 'mosaic', 'granw', 'shutr', 'zinc', 'later', 'litter', 'mudgr'], SCALE = [2.4, 2.6, 4, 3.2, 1.6, 2.6, 3, 2.2, 2.4, 2.8, 5, 6, 4.2, 2.6, 3, 14, 2.5, 2, 1.8, 1.92, 2.08, 2, 3, 2.6, 1.96, 2, 1.8, 2, 1.5, 2, 1.6, 1.8];
const FACADES = [], CAST = ['juno', 'f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7', 'f8', 'm1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8', 'm9', 'm10', 'm11', 'nurse', 'doc', 'chef', 'builder', 'thug', 'watch', 'swat'];
const LAY = {}; SURF.forEach((s, i) => LAY[s] = i + 1);
// Reads photo surface L. With HQ on, loose surfaces mix two shifted copies so the photo never visibly repeats.
const TAP = `precision highp sampler2DArray;uniform sampler2DArray colA,nrmA;
        vec3 gd(vec3 c){return c*c*(c*.305+.695);}
        vec3 lay(vec2 p,int L){return gd(texture(colA,vec3(p,float(L-1))).rgb);}
        void tap(vec2 p,int L,bool loose,out vec4 c,out vec4 n){float l=float(L-1);
        #ifdef HQ
          if(loose){float k=gNs(p*.31+3.7)*7.,i=floor(k),f=fract(k);vec2 oa=sin(vec2(3.,7.)*i)*.5,ob=sin(vec2(3.,7.)*(i+1.))*.5,dx=dFdx(p),dy=dFdy(p);vec4 a=textureGrad(colA,vec3(p+oa,l),dx,dy),b=textureGrad(colA,vec3(p+ob,l),dx,dy);float w=smoothstep(.25,.75,f+(b.a-a.a)*.35);c=mix(a,b,w);n=mix(textureGrad(nrmA,vec3(p+oa,l),dx,dy),textureGrad(nrmA,vec3(p+ob,l),dx,dy),w);c.rgb=gd(c.rgb);return;}
        #endif
          c=texture(colA,vec3(p,l));c.rgb=gd(c.rgb);n=texture(nrmA,vec3(p,l));}
`;
// Lays photo surface L over a wall or floor at its world position, tinting diffuseColor and setting the bump (nm) and roughness (rg).
const PHOTO = `float sc[${SURF.length + 1}]=float[${SURF.length + 1}](1.,${SCALE.map(x => x.toFixed(1)).join()});vec3 an=abs(wn);vec2 q;int ax=an.y>.6?1:(an.x>an.z?0:2);if((L==3||L>24&&L<29)&&ax==1)L=15;q=ax==1?vWP.xz:(ax==0?vec2(-vWP.z*sign(wn.x),vWP.y):vec2(vWP.x*sign(wn.z),vWP.y));q/=sc[L];
        vec4 cc,nn;tap(q,L,L<3||L>9&&L<17||L>21&&L<25||L>29,cc,nn);float mac=dot(lay(q*.11+.37,L),vec3(.333))*2.38;diffuseColor.rgb*=cc.rgb*2.38*mix(1.,mac,.35);vec2 e=nn.xy*2.-1.;nm=ax==1?vec3(e.x,0.,e.y):(ax==0?vec3(0.,e.y,-e.x*sign(wn.x)):vec3(e.x*sign(wn.z),e.y,0.));rg=nn.z;
        if(ax!=1&&(L==3||L==4||L==5||L==7||L==23||L==24||L==26)){float dr=gNs(vec2(q.x*sc[L]*1.7,q.y*sc[L]*.09))*.6+gNs(vec2(q.x*sc[L]*6.,q.y*sc[L]*.3))*.4;diffuseColor.rgb*=mix(.8,1.06,smoothstep(.22,.7,dr));}`;
// Streets: kerbs, tiles, gutters, wheel-polished lanes, repairs, cracks and worn paint, worked out from the map of kerb distances.
const STREET = `if(L<3){vec2 kp=vWP.xz+vec2(1010.5,930.5),km=texture2D(kmap,kp/vec2(2020.,1860.)).rg;bool town=abs(vWP.x)<1009.&&abs(vWP.z)<929.;ivec2 ki=clamp(ivec2(kp),ivec2(0),ivec2(2019,1859));vec2 kn=texelFetch(kway,ki,0).rg;int kb=int(kn.g+.5),kc4=(kb>>12)&3;float ed=km.r,o=km.g,ha=o-ed,an2=float(kb&4095)*.00153398079;vec2 dr=vec2(cos(an2),sin(an2));float u=kn.r+dot(kp-.5-vec2(ki),dr),al=dot(cc.rgb,vec3(.333))*2.38,hn=kc4==0?9.6:kc4==1?7.6:kc4==2?6.:4.6;bool wide=kc4<2;float seed=floor(dot(vWP.xz,vec2(-dr.y,dr.x))/23.);
        if(L==1){float paint=smoothstep(.2,.32,vColor.r)*step(vColor.r,.98);float big=gNs(vWP.xz*.07)*.6+gNs(vWP.xz*.31)*.4;vec3 road=vec3(.088,.087,.085)*mix(.86,1.18,big)*mix(1.,al,1.25);float rr=nn.z*.98;
          if(town){float lw=(hn-.5)/(wide?2.:1.),lc=(fract(min(o,hn-.51)/lw)-.5)*lw,open=1.-smoothstep(.5,1.8,abs(ha-hn)),wob=(gNs(vec2(u*.05,seed))-.5)*.5,tr=(exp(-pow((lc+wob-.8)/.34,2.))+exp(-pow((lc+wob+.8)/.34,2.)))*open;road*=1.-.14*tr;rr-=.05*tr;
            float oil=exp(-pow((lc+wob)/.42,2.))*smoothstep(.42,.8,gNs(vec2(u*.35,seed*7.))*.5+gNs(vWP.xz*1.9)*.5)*(.55+.45*(1.-open));road*=1.-.34*oil;rr-=.1*oil;
            #ifdef HQ
              vec2 g=vec2(o,u);float k=smoothstep(.5,.62,gNs(vWP.xz*.052+11.)*.7+gNs(vWP.xz*.2)*.3);if(k>.01){vec4 c3,n3;tap(vWP.xz/4.2,13,false,c3,n3);float cv=dot(c3.rgb,vec3(.333))*2.38;road*=mix(1.,cv,k*.6);nm=mix(nm,vec3(n3.x*2.-1.,0.,n3.y*2.-1.),k*.7);}
              float id=floor(u/13.),h=gHs(vec2(id,seed*5.));if(h<.42&&open>.9){vec2 ce=vec2(mix(1.6,hn-1.8,fract(h*37.)),13.*(id+mix(.3,.7,fract(h*91.)))),hs=vec2(mix(.5,1.5,fract(h*53.)),mix(.7,3.6,fract(h*17.)));vec2 d=abs(vec2(o,u)-ce)-hs+(gNs(vWP.xz*3.)-.5)*.05;float m=max(d.x,d.y),in_=smoothstep(.02,-.02,m);road=mix(road,vec3(.043,.043,.044)*mix(.85,1.15,al),in_*.75);road*=1.-.55*smoothstep(.05,.0,abs(m));rr=mix(rr,.72,in_*.5);}
            #endif
            float gut=smoothstep(-.44,-.4,ed);if(gut>0.){float j=abs(fract(u/3.05)-.5)*3.05;vec4 c2,n2;tap(vWP.xz/2.6,2,true,c2,n2);float d2=dot(c2.rgb,vec3(.333))*2.38;vec3 gc=vec3(.205,.196,.18)*d2*mix(.7,1.1,big)*mix(.4,1.,smoothstep(0.,-.24,ed+(gNs(vWP.xz*2.3)-.5)*.16))*mix(.5,1.,smoothstep(.004,.014,j));road=mix(road,gc,gut);nm=mix(nm,vec3(n2.x*2.-1.,0.,n2.y*2.-1.),gut);rr=mix(rr,.85,gut);}
          }
          float keep=smoothstep(.36,.6,gNs(vWP.xz*.8)*.35+gNs(vWP.xz*6.)*.25+cc.a*.42)*.92;diffuseColor.rgb=mix(road,mix(road,vColor.rgb*mix(.75,1.02,al*.8),keep),paint);rg=mix(rr,min(rr,.66),paint*keep);nm*=mix(1.,.6,paint*keep);
        }else if(L==2){float big=gNs(vWP.xz*.11)*.55+gNs(vWP.xz*.5)*.45;
          if(ed<.17||an.y<.6){float j=abs(fract(u/1.02+.25)-.5)*1.02;vec3 kc=vec3(.3,.288,.262);float worn=smoothstep(.3,.62,gNs(vWP.xz*4.1+vWP.y*7.)*.5+gNs(vWP.xz*.6)*.5);if(town&&wide)kc=mix(kc*.8,fract(u/2.04)<.5?vec3(.56,.55,.51):vec3(.028,.028,.03),mix(.55,1.,worn));diffuseColor.rgb=kc*al*mix(.72,1.08,big)*mix(.4,1.,smoothstep(.003,.012,j));rg=.82;nm*=.6;}
          else{vec2 nr=vec2(-dr.y,dr.x),wx=dFdx(vWP.xz),wy=dFdy(vWP.xz),pq=vWP.xz,U=vec2(1.,0.),V=vec2(0.,1.),gx=wx,gy=wy;float rn=float((kb>>14)&63)/63.;
            // Where a corner widens the pavement, slabs lie square to the map; along a street they follow its kerb.
            bool cor=abs(ha-hn)>.8;int pl=cor||wide?18:rn<.42?17:rn<.74?20:19;float sz=pl==18?2.:pl==17?2.5:pl==20?1.92:1.8;
            if(!cor){U=nr*(dot(vec2(dFdx(ed),dFdy(ed)),vec2(dot(wx,nr),dot(wy,nr)))<0.?-1.:1.);V=dr;pq=vec2(ed-.17+(wide?.195:0.),u);gx=vec2(dot(wx,U),dot(wx,V));gy=vec2(dot(wy,U),dot(wy,V));}
            vec4 c2=textureGrad(colA,vec3(pq/sz,float(pl-1)),gx/sz,gy/sz),n2=textureGrad(nrmA,vec3(pq/sz,float(pl-1)),gx/sz,gy/sz);vec2 e2=n2.xy*2.-1.,b2=U*e2.x+V*e2.y;nm=vec3(b2.x,0.,b2.y);al=dot(gd(c2.rgb),vec3(.333))*2.38;
            float fw=max(length(wx),length(wy)),show=1.-smoothstep(.06,.22,fw),h=.5;diffuseColor.rgb=gd(c2.rgb)*2.38*(pl==18?vec3(.215,.25,.292):pl==17?vec3(.2):pl==20?vec3(.215):vec3(.15))*mix(.74,1.12,big);
            if(pl==18){vec2 id=floor(vec2(pq.x/.4-.485,pq.y/.4));h=gHs(id+17.);diffuseColor.rgb*=mix(1.,mix(.84,1.1,h),show);if(!cor&&(mod(id.y,14.)<1.||id.x==8.))diffuseColor.rgb*=vec3(.5,.49,.5);}
            bool tac=wide&&!cor&&ed>1.77&&ed<2.17;if(tac){vec2 bp=fract(vec2(ed-.17,u)*10.)-.5,b3=U*bp.x+V*bp.y;float b=smoothstep(.34,.2,length(bp))*show;diffuseColor.rgb=vec3(.5,.35,.05)*al*mix(.7,1.05,big)*mix(1.,mix(.74,1.2,b),show);nm+=vec3(b3.x,0.,b3.y)*b*.9;}
            #ifdef HQ
              if(pl==18&&fract(h*7.7)<.07&&!tac){vec4 c3,n3;tap((fract(pq/.4)+h*9.)*.22*(h>.5?1.:-1.),13,false,c3,n3);diffuseColor.rgb*=mix(1.,dot(c3.rgb,vec3(.333))*2.38,.7*show);}
              vec2 gp=vWP.xz*2.6,gi=floor(gp);float gh=gHs(gi+5.);if(gh<.11){float r=length(fract(gp)-.5-(vec2(fract(gh*71.),fract(gh*133.))-.5)*.6)+(gNs(vWP.xz*31.)-.5)*.03;diffuseColor.rgb*=1.-.4*smoothstep(.075,.05,r)*step(gh,.08)-.12*smoothstep(.3,.1,r);}
            #endif
            rg=clamp(n2.z,.5,.95);}
        }}`;
// Open ground: turf that frays at its edges, leaves under the trees, slabs on the squares, small pavers on the paths, and rubber on the running track.
const OPEN = `if(ax==1&&abs(vWP.x)<1009.&&abs(vWP.z)<929.){vec2 gm=texture2D(gmap,(vWP.xz+vec2(1010.,930.))/vec2(2020.,1860.)).rg,P=vWP.xz,wx=dFdx(P),wy=dFdy(P);float fw=max(length(wx),length(wy)),n1=gNs(P*1.3),n2=gNs(P*5.1+3.),n3=gNs(P*17.),n=n1*.5+n2*.3+n3*.2,al=dot(cc.rgb,vec3(.333))*2.38,big=gNs(P*.05)*.6+gNs(P*.21+9.)*.4;bool green=L==10||L==14;
        if(!green&&L==2){bool path=vColor.b<vColor.r*.72;
          float sz=path?2.5:2.;vec3 lk=vec3(P/sz,path?16.:17.);vec4 c5=textureGrad(colA,lk,wx/sz,wy/sz),n5=textureGrad(nrmA,lk,wx/sz,wy/sz);nm=vec3(n5.x*2.-1.,0.,n5.y*2.-1.);rg=clamp(n5.z,.5,.95);
          if(path)diffuseColor.rgb=gd(c5.rgb)*2.38*vec3(.235,.205,.18)*mix(.8,1.14,big);
          else{vec2 id=floor(vec2(P.x/.4-.485,P.y/.4));float h=gHs(id+5.),sh=1.-smoothstep(.07,.26,fw);bool band=mod(id.x,15.)<1.||mod(id.y,15.)<1.,ins=mod(id.x-7.,15.)<2.&&mod(id.y-7.,15.)<2.;diffuseColor.rgb=gd(c5.rgb)*2.38*vec3(.27,.315,.365)*mix(.82,1.12,big)*mix(1.,mix(.86,1.1,h),sh)*(band?.46:ins?.62:1.);}
          float dirt=smoothstep(.02,.46,gm.r+(n-.5)*.3)+smoothstep(.2,.8,gm.g+(n-.5)*.7)*.8;diffuseColor.rgb*=mix(vec3(1.),vec3(.52,.47,.38),clamp(dirt,0.,1.)*.75);}
        else if(L==15||L==3){vec2 g=P/4.6,id=floor(g),f=fract(g),d=min(f,1.-f)*4.6;float h=gHs(id+3.),ln=smoothstep(.012,.03+fw*.7,min(d.x,d.y)),sh=1.-smoothstep(.25,1.1,fw),st=smoothstep(.6,.86,gNs(P*.42+h*17.)*.6+n1*.25+n2*.15),gr=smoothstep(.5,.0,min(d.x,d.y)+(n-.5)*.5);diffuseColor.rgb*=vec3(.8,.82,.85)*mix(1.,mix(.82,1.1,h),.8)*mix(.8,1.12,big)*mix(1.,mix(.42,1.,ln),sh)*(1.-.34*st)*mix(vec3(1.),vec3(.74,.77,.68),gr*.7);vec4 c7=textureGrad(colA,vec3(P/4.2,12.),wx/4.2,wy/4.2);diffuseColor.rgb*=mix(1.,dot(gd(c7.rgb),vec3(.333))*2.38,.55*smoothstep(.5,.75,gNs(P*.13+50.)));rg=mix(rg,.62,st*.6);}
        else if(L==22)diffuseColor.rgb=cc.rgb*2.38*.16*mix(.8,1.12,big);
        float turf=green?0.:smoothstep(.37,.45,gm.r+(n-.5)*.24),bare=green?smoothstep(.66,.52,gm.r+(n-.5)*.26)*.85:0.,leaf=smoothstep(.34,.62,gm.g+(n-.5)*.62)*(green?1.:.42*step(.62,n2));
        if(L==10){float dry=smoothstep(.6,.82,gNs(P*.33+40.)*.6+n1*.4);diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.6,.1))),diffuseColor.rgb,.74)*mix(vec3(.47,.56,.46),vec3(.72,.64,.46),dry*.55)*mix(.8,1.14,big);float th=smoothstep(.66,.86,gNs(P*.11+70.)*.62+n1*.38)*.7;if(th>.01){vec4 c6=textureGrad(colA,vec3(P/1.8,31.),wx/1.8,wy/1.8);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(dot(gd(c6.rgb),vec3(.8))),gd(c6.rgb)*2.38,.62)*vec3(.082,.092,.08),th*smoothstep(.2,.7,c6.a*.6+th*.5));}gMatte=1.;}else if(green)gMatte=1.;
        float k=max(max(turf,bare),leaf);if(k>.01){bool gr=turf>max(bare,leaf);float z9=gr?2.8:bare>leaf?2.:1.6,l9=gr?9.:bare>leaf?29.:30.;vec2 p=P/z9;vec4 c2=textureGrad(colA,vec3(p,l9),wx/z9,wy/z9),n4=textureGrad(nrmA,vec3(p,l9),wx/z9,wy/z9);float ql=dot(gd(c2.rgb),vec3(.333))*2.38;vec3 q2=gr?mix(vec3(ql),gd(c2.rgb)*2.38,.6)*vec3(.05,.074,.032):mix(vec3(ql),gd(c2.rgb)*2.38,bare>leaf?.55:.85)*(bare>leaf?vec3(.092,.08,.068):vec3(.12));k*=mix(.75,1.,smoothstep(.3,.7,c2.a+k*.4));gMatte=max(gMatte,k);diffuseColor.rgb=mix(diffuseColor.rgb,q2,k);nm=mix(nm,vec3(n4.x*2.-1.,0.,n4.y*2.-1.),k);rg=mix(rg,.93,k);}}`;
async function loadAssets(progress) {
  const L = [...SURF.map(s => 's_' + s), ...FACADES.map(s => 'f_' + s), ...CAST.map(s => 'p_' + s), 'scan', 'fleet', 'shops', 'anim', 'anim2', 'anim3', 'car', 'kit', 'kit3', 'kit4', 'kit5', 'ads', 'rooms', 'arms', 'arms2', 'v_cafe', 'v_shop', 'v_clinic', 'v_bank', 'v_mart', 'v_arms', 'v_home', 'v_garage', 'v_club', 'v_pickle', 'v_station', 'hsign', 'h_lobby', 'h_bridge', 'h_deck', 'h_mall', 'noise', 'kl']; let n = 0;
  const one = k => new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'assets/' + k + '.js'; s.onload = ok; s.onerror = () => no(new Error('Could not load ' + k)); document.head.append(s); }).then(async () => {
    const d = ASSETS[k]; await Promise.all(Object.keys(d).filter(q => typeof d[q] === 'string' && d[q].startsWith('data:image')).map(async q => { const im = new Image(); im.src = d[q]; await im.decode(); IMG[k + '.' + q] = im; delete d[q]; })); progress(++n / L.length);
  });
  const q = L.slice(), work = async () => { while (q.length) await one(q.shift()); }; await Promise.all([1, 2, 3, 4, 5, 6].map(work));
}
const unb64 = (s, T) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new T(u.buffer); };
function tex(k, srgb = true, repeat = false) { const t = new THREE.Texture(IMG[k]); t.encoding = srgb ? THREE.sRGBEncoding : THREE.LinearEncoding; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.needsUpdate = true; return t; }

const GFX = {
  exposure: 1, U: { colA: { value: null }, nrmA: { value: null }, wet: { value: 0 }, nf: { value: 0 }, gmap: { value: null } },
  arrays() {
    const mk = (key, n, alpha) => { const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', { willReadFrequently: true }), d = new Uint8Array(n * n * 4 * SURF.length); g.translate(0, n); g.scale(1, -1); SURF.forEach((s, i) => { g.drawImage(IMG['s_' + s + '.' + key], 0, 0, n, n); const o = i * n * n * 4; d.set(g.getImageData(0, 0, n, n).data, o); if (alpha) { g.drawImage(IMG['s_' + s + '.' + alpha], 0, 0, n, n); const h = g.getImageData(0, 0, n, n).data; for (let k = 0; k < h.length; k += 4) d[o + k + 3] = h[k]; } }); const t = new THREE.DataTexture2DArray(d, n, n, SURF.length); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; };
    this.base = [mk('c', 1024, 'h'), mk('n', 512)]; [this.U.colA.value, this.U.nrmA.value] = this.base;
  },
  // Sharper copies of the same materials, kept compressed on the graphics chip. They live in the hd folder and are only read when asked for.
  hd: { state: 0, ext: null, n: 0 },
  script: src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = () => { s.remove(); ok(); }; s.onerror = () => { s.remove(); no(new Error('missing ' + src)); }; document.head.append(s); }),
  bytes(s) { return Uint8Array.fromBase64 ? Uint8Array.fromBase64(s) : unb64(s, Uint8Array); },
  // Makes a three.js array texture around compressed blocks: d = one block of all mips per layer.
  block(R, n, layers) { const gl = R.getContext(), t = new THREE.DataTexture2DArray(null, n, n, layers), p = R.properties.get(t), T = gl.TEXTURE_2D_ARRAY, x = gl.createTexture(), an = gl.getExtension('EXT_texture_filter_anisotropic'); p.__webglTexture = x; p.__webglInit = true; t.version = 0; R.state.bindTexture(T, x); const mips = Math.log2(n) + 1; gl.texStorage3D(T, mips, this.hd.ext.COMPRESSED_RGBA_BPTC_UNORM_EXT, n, n, layers); gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(T, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(T, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(T, gl.TEXTURE_WRAP_T, gl.REPEAT); if (an) gl.texParameterf(T, an.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    t.put = (i, d) => { R.state.bindTexture(T, x); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); let o = 0; for (let m = 0; m < mips; m++) { const s = Math.max(1, n >> m), z = Math.ceil(s / 4) ** 2 * 16; gl.compressedTexSubImage3D(T, m, 0, 0, i, s, s, 1, this.hd.ext.COMPRESSED_RGBA_BPTC_UNORM_EXT, d.subarray(o, o + z)); o += z; } }; t.kill = () => gl.deleteTexture(x); return t; },
  async wantHD(on, progress) {
    const H = this.hd, R = Game.renderer; if (!on) { if (H.state === 2) { [this.U.colA.value, this.U.nrmA.value] = this.base; [Scan.U.scA.value, Scan.U.scN.value] = Scan.base; H.tex.forEach(t => t.kill()); H.tex = null; H.state = 0; } H.stop = true; return; }
    H.stop = false; if (H.state) return; H.ext = R.getContext().getExtension('EXT_texture_compression_bptc'); if (!H.ext) { H.state = -1; return; } H.state = 1; const T = [];
    try { for (let i = 0; i < SURF.length; i++) { const k = 'h_' + SURF[i]; await this.script('hd/s_' + SURF[i] + '.js'); const d = ASSETS[k]; delete ASSETS[k]; if (!T.length) T.push(this.block(R, 2048, SURF.length), this.block(R, 2048, SURF.length)); await Warm.frame(); T[0].put(i, this.bytes(d.c)); await Warm.frame(); T[1].put(i, this.bytes(d.n)); if (H.stop) throw new Error('stopped'); } [this.U.colA.value, this.U.nrmA.value] = T; T.push(this.block(R, 1024, Scan.n), this.block(R, 1024, Scan.n)); for (let f = 0; f * 6 < Scan.n; f++) { await this.script('hd/scan' + f + '.js'); const d = ASSETS['hs' + f]; delete ASSETS['hs' + f]; for (let i = f * 6; i < Math.min(Scan.n, f * 6 + 6); i++) { T[2].put(i, this.bytes(d['c' + i])); T[3].put(i, this.bytes(d['n' + i])); await Warm.frame(); } if (H.stop) throw new Error('stopped'); } [Scan.U.scA.value, Scan.U.scN.value] = T.slice(2); H.tex = T; H.state = 2; }
    catch (e) { [this.U.colA.value, this.U.nrmA.value] = this.base; T.forEach(t => t.kill()); H.state = H.stop ? 0 : -1; }
  },
  // Rich surface detail is compiled in or out of every built surface at once.
  all: [], rich(on) { if (this.isRich === on) return; this.isRich = on; for (const m of this.all) { m.defines = m.defines || {}; if (on) m.defines.HQ = ''; else delete m.defines.HQ; m.needsUpdate = true; } },
  own(m) { m.defines = m.defines || { STANDARD: '' }; if (this.isRich) m.defines.HQ = ''; this.all.push(m); return m; },
  // One material for every built surface. The per-vertex layer picks the photo texture; vertex colour tints it.
  surface(o = {}, terrain = false, ground = false, open = false) {
    const { userUp, ...opt } = o, up = !!userUp;
    const m = this.own(new THREE.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: .85, metalness: 0 }, opt)));
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, this.U);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float layer;varying float vL;varying vec3 vWP;varying vec3 vWN;' + (terrain ? 'attribute vec3 mixw;varying vec3 vM;' : '')).replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=layer;vWP=(modelMatrix*vec4(transformed,1.)).xyz;vWN=mat3(modelMatrix)*objectNormal;' + (terrain ? 'vM=mixw;' : ''));
      const body = terrain ? `
        vec3 an=abs(wn);vec2 q=vWP.xz,rq=an.y>.6?q:(an.x>an.z?vWP.zy:vWP.xy);float mac=gNs(q*.021)*.5+gNs(q*.09)*.3+gNs(q*.37)*.2;
        vec3 w=max(vM,0.);w/=max(.001,w.x+w.y+w.z);vec4 g1,n1,g2,n2,s1,n3,r1,n4;tap(q/2.8,10,true,g1,n1);tap(q/2.6,14,true,g2,n2);tap(q/5.,11,true,s1,n3);tap(rq/6.,12,true,r1,n4);
        float fo=smoothstep(.42,.6,mac+(g2.a-.5)*.25);g1=mix(g1,g2,fo);n1=mix(n1,n2,fo);
        #ifdef HQ
          {vec4 c5,n5;tap(rq/14.,16,true,c5,n5);float k5=smoothstep(.02,.3,w.z)*smoothstep(1.,.55,w.z);r1.rgb=mix(r1.rgb,c5.rgb*vec3(1.05,.98,.85),k5*.8);n4=mix(n4,n5,k5*.6);}
        #endif
        w*=vec3(g1.a*.7+.2,s1.a*.5+.3,r1.a+.15);w=pow(w,vec3(3.));w/=w.x+w.y+w.z;
        diffuseColor.rgb*=(g1.rgb*w.x+s1.rgb*w.y+r1.rgb*w.z)*2.38*mix(.74,1.2,mac);
        vec4 nx=n1*w.x+n3*w.y+n4*w.z;nm=vec3(nx.x*2.-1.,0.,nx.y*2.-1.);rg=mix(nx.z,1.,.4);`
        : `int L=int(vL+.5);if(L>0){${PHOTO}${ground ? STREET : ''}${open ? OPEN : ''}}`;
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        ${TAP}varying float vL;varying vec3 vWP;varying vec3 vWN;${terrain ? 'varying vec3 vM;' : ''}${ground ? 'uniform highp sampler2D kmap,kway;' : ''}${open ? 'uniform sampler2D gmap;' : ''}vec3 nm=vec3(0.);float rg=-1.,gMatte=0.;`)
        .replace('#include <color_fragment>', `#include <color_fragment>\nvec3 wn=normalize(vWN);${m.side === THREE.DoubleSide && !up ? 'if(!gl_FrontFacing)wn=-wn;' : ''}{${body}}`)
        .replace('#include <aomap_fragment>', open ? '#include <aomap_fragment>\nreflectedLight.indirectDiffuse*=1.+1.6*gMatte;reflectedLight.indirectSpecular*=1.-.93*gMatte;reflectedLight.directSpecular*=1.-.75*gMatte;' : '#include <aomap_fragment>')
        .replace('#include <roughnessmap_fragment>', `float roughnessFactor=rg<0.?roughness:clamp(rg*1.05,${terrain ? '.86' : '.3'},1.);`)
        .replace('#include <normal_fragment_maps>', `if(rg>=0.)normal=normalize((viewMatrix*vec4(normalize(wn+nm*${terrain ? '.8' : '.75'}),0.)).xyz);${up ? 'else normal=normalize((viewMatrix*vec4(wn,0.)).xyz);' : ''}`);
    };
    m.customProgramCacheKey = () => 'surf' + terrain + ground + open + up + m.side + ('HQ' in m.defines); return m;
  },
  facade(name) {
    const m = new THREE.MeshStandardMaterial({ map: tex(`f_${name}.c`, true, true), normalMap: tex(`f_${name}.n`, false, true), emissiveMap: tex(`f_${name}.e`, true, true), emissive: 0xffffff, emissiveIntensity: 0, vertexColors: true, envMapIntensity: 1.15 });
    m.onBeforeCompile = s => {
      s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', 'float roughnessFactor=texture2D(normalMap,vUv).b;float gls=smoothstep(.42,.16,roughnessFactor);roughnessFactor=max(.04,roughnessFactor*mix(1.,.55,gls));')
        .replace('#include <metalnessmap_fragment>', `float metalnessFactor=gls*${name === 'glass' ? '.85' : '.7'};diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.25,1.4,1.5)+.05,gls);`)
        .replace('#include <normal_fragment_maps>', THREE.ShaderChunk.normal_fragment_maps.replace('vec3 mapN = texture2D( normalMap, vUv ).xyz * 2.0 - 1.0;', 'vec3 mapN;mapN.xy=texture2D(normalMap,vUv).xy*2.-1.;mapN.z=sqrt(max(.01,1.-dot(mapN.xy,mapN.xy)));'));
    };
    m.customProgramCacheKey = () => 'fac' + name; return m;
  },
};
