'use strict';
// ------------------------------------------------------------------ the picture: light, shadow, sky, haze
const V3=(x,y,z)=>new THREE.Vector3(x,y,z),u=v=>({value:v});
const U={uCam:u(V3(0,0,0)),uSun:u(V3(0,1,0)),uSunC:u(V3(1,1,1)),uAmbS:u(V3()),uAmbG:u(V3()),uSkyZ:u(V3()),uSkyH:u(V3()),uSkyS:u(V3()),uFog:u(new THREE.Vector4(.0006,0,0,0)),uNight:u(0),uWet:u(0),uTime:u(0),uGrade:u(new THREE.Vector4(.93,1.02,0,0)),
uSh0:u(null),uSh1:u(null),uSm0:u(new THREE.Matrix4()),uSm1:u(new THREE.Matrix4()),uShK:u(new THREE.Vector4(1,1,1,0)),uLM:u(null),uLMr:u(new THREE.Vector4(0,0,1/320,0)),uFac:u(null),uFacE:u(null),uWc:u(['#f0efea','#dcc7a4','#34393f','#a9aaa8','#a88752','#cfc6bb','#7f5a46'].map(c=>V3(...rgb(c).map(v=>v/255)))),uGrd:u(null),uFlash:u(0),uClay:u(null),uOcc:u(null),uOccR:u(new THREE.Vector4(0,0,0,0)),uHill:u(null),uHillR:u(new THREE.Vector4(0,0,0,1)),uIn:u(null),uInR:u(new THREE.Vector4(0,0,0,0))};
const HEAD=`precision highp float;precision highp int;precision highp sampler2DArray;precision highp sampler2DShadow;
uniform vec3 uCam,uSun,uSunC,uAmbS,uAmbG,uSkyZ,uSkyH,uSkyS;uniform vec4 uFog,uShK,uLMr,uGrade;uniform float uNight,uWet,uTime,uFlash;uniform highp sampler2DShadow uSh0,uSh1;uniform mat4 uSm0,uSm1;uniform sampler2D uLM,uClay,uOcc;uniform vec4 uOccR;uniform sampler2D uIn;uniform vec4 uInR;uniform highp sampler2D uHill;uniform vec4 uHillR;
// the forest hill lifts whatever stands on it; gH is how much, so light near the ground still works from the ground up
float gH=0.;float hl(vec2 p){vec2 q=(p-uHillR.xy)*uHillR.z;if(q.x<=0.||q.y<=0.||q.x>=1.||q.y>=uHillR.w)return 0.;return textureLod(uHill,vec2(q.x,q.y/uHillR.w),0.).r;}
vec3 hn(vec3 n,vec2 p,float h){if(h<.02)return n;return normalize(vec3(n.x-(hl(p+vec2(1.5,0.))-hl(p-vec2(1.5,0.)))/3.*n.y,n.y,n.z-(hl(p+vec2(0.,1.5))-hl(p-vec2(0.,1.5)))/3.*n.y));}
vec3 lin(vec3 c){return c*c;}
float h21(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13+p.y*3.7);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
vec3 sky(vec3 d){float y=max(d.y,0.);float s=max(dot(d,uSun),0.);vec3 c=mix(uSkyH,uSkyZ,1.-pow(1.-min(1.,y*1.25),2.4));c+=uSkyS*(pow(s,5.)*.30*(1.-y*.6)+pow(s,48.)*.35);return c;}
float shadow(vec3 p,vec3 n){float nl=clamp(dot(n,uSun),0.,1.);float off=1.4-nl;vec3 q=(uSm0*vec4(p+n*uShK.x*off,1.)).xyz;vec2 e=abs(q.xy-.5);float m=max(e.x,e.y);float r=1.,f=smoothstep(.44,.495,m);
if(m<.495&&q.z<1.){float t=uShK.z*2.3;q.z-=.0005;r=(texture(uSh0,q)+texture(uSh0,q+vec3(-t,-t*.4,0))+texture(uSh0,q+vec3(t*.4,-t,0))+texture(uSh0,q+vec3(t,t*.4,0))+texture(uSh0,q+vec3(-t*.4,t,0)))*.2;}
if(f>0.){vec3 w=(uSm1*vec4(p+n*uShK.y*off,1.)).xyz;vec2 g=abs(w.xy-.5);float o=max(g.x,g.y),far=1.;if(o<.5&&w.z<1.){w.z-=.0006;float t=uShK.w;far=(texture(uSh1,w+vec3(-t,-t*.4,0))+texture(uSh1,w+vec3(t,t*.4,0)))*.5;far=mix(far,1.,smoothstep(.46,.5,o));}r=mix(r,far,f);}return r;}
vec3 lamps(vec3 p,vec3 n){vec2 q=(p.xz-uLMr.xy)*uLMr.z+.5;if(q.x<=0.||q.y<=0.||q.x>=1.||q.y>=1.)return vec3(0);vec3 c=texture(uLM,q+n.xz*uLMr.z*1.2).rgb;c=c*c*8.;c/=1.+.95*max(c.r,max(c.g,c.b));float h=max(abs(p.y-gH-uLMr.w)-1.5,0.);return c*exp(-h*.17)*(.72+.28*abs(n.y));}
// how much open sky a place near the ground sees (worked out once for the whole city)
vec2 occ(vec3 p){vec2 q=(p.xz-uOccR.xy)*uOccR.zw;if(uOccR.z==0.||q.x<=0.||q.y<=0.||q.x>=1.||q.y>=1.)return vec2(1);vec2 o=texture(uOcc,q).rg;float h=max(p.y-gH,0.);return vec2(mix(1.,o.r,exp(-h*.05)),mix(1.,o.g,exp(-h*.9)));}
vec3 shade(vec3 b,vec3 n,float ao,vec3 p){float nl=dot(n,uSun);float s=nl>-.2?shadow(p,n):0.;s=mix(.10,1.,s);float d=smoothstep(-.20,.72,nl)*s;vec2 oc=occ(p);vec3 a=mix(uAmbG,uAmbS,n.y*.5+.5)*(.40+.60*ao)*ao*oc.x*(.25+.75*oc.y);a+=uSunC*uAmbG*(1.-abs(n.y))*.30*oc.x;vec3 l=uSunC*d*(.8+.2*ao)*(.72+.28*oc.y)+a;if(uNight>.01)l+=lamps(p,n)*uNight*(.5+.5*ao);l+=uFlash*vec3(.7,.8,1.)*max(n.y,.2);
// under the lamps of a shop: no sun, no rain clouds, the same at noon and at midnight
if(uInR.w>.5){float h=p.y-gH;if(h<4.2&&h>-.3){vec2 q=(p.xz+n.xz*.35-uInR.xy)*uInR.z+.5;if(q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.){vec4 r=texture(uIn,q);if(r.a>.004)l=mix(l,r.rgb*(.30+.55*ao)*(.86+.22*n.y+.07*n.x-.05*n.z)*1.16,r.a);}}}return b*l;}
// soft hand-made surface: gentle blotches of light and warm tone, and a slightly uneven face
vec3 clay(vec3 b,inout vec3 n,vec3 l,float k){vec2 q;vec3 T,B;if(abs(n.y)>.72){q=l.xz;T=vec3(1.,0.,0.);B=vec3(0.,0.,1.);}else if(abs(n.x)>abs(n.z)){q=l.zy;T=vec3(0.,0.,1.);B=vec3(0.,1.,0.);}else{q=l.xy;T=vec3(1.,0.,0.);B=vec3(0.,1.,0.);}
vec4 a=texture(uClay,q*.085),d=texture(uClay,q*.62+.37);b*=1.+(a.r-.5)*.26*k+(d.b-.5)*.10*k+(d.r-.5)*.09*k;b*=mix(vec3(1.045,1.,.945),vec3(.955,1.,1.05),clamp(a.g*1.6-.3,0.,1.));n=normalize(n+(T*(d.r-.5)+B*(d.g-.5))*.20*k);return b;}
vec3 haze(vec3 c,vec3 p,inout float g){vec3 v=p-uCam;float d=length(v);v/=d;float f=1.-exp(-pow(d*uFog.x,1.35));f*=uFog.y;vec3 k=sky(normalize(vec3(v.x,max(v.y,0.)*.6+.015,v.z)));g*=1.-f*.7;return mix(c,k,f);}
vec4 fin(vec3 c,float g){float l=dot(c,vec3(.3,.59,.11));c=max(mix(vec3(l),c,uGrade.x),0.)*uGrade.y;c=mix(c,1.-exp(-(c-.72)/.28)*.28,step(.72,c));return vec4(sqrt(clamp(c,0.,1.)),clamp(g,0.,1.));}
`;
const VTX=`in vec3 position;in vec4 aN;in vec4 aC;uniform mat4 viewMatrix,projectionMatrix,modelMatrix;out vec3 vP,vN;out vec4 vC;out float vA,vH;`;
// at: the spot whose height counts (its own spot by default); pull: layers on the ground come a little closer to the eye, so the slope never swallows them
const LIFT=/gl_Position=projectionMatrix\*viewMatrix\*(.+);\}$/,AT=/\/\*at (.+?)\*\//,PULL=/\/\*pull (.+?)\*\//,lift=(v,f)=>{const a=AT.exec(v),p=PULL.exec(v);return v.replace(LIFT,'vec4 hw=$1;vec2 ho='+(a?a[1]:'hw.xz')+';float hh=hl(ho);hw.y+=hh;'+(f?'vP.y+=hh;vH=hh;'+(a?'if(ho==hw.xz)':'')+'vN=hn(vN,hw.xz,hh);':'')+(p?'if(hh>.01){float pu='+p[1]+';if(pu>0.){vec3 pe=uCam-hw.xyz;float pd=length(pe);hw.xyz+=pe*min(.3,pu*(1.+pd*.012)/pd);}}':'')+'gl_Position=projectionMatrix*viewMatrix*hw;}')},OWN='/*at modelMatrix[3].x!=0.||modelMatrix[3].z!=0.?modelMatrix[3].xz:hw.xz*/',LOWP='/*pull aN.y>.7&&position.y<.3&&modelMatrix[3].x==0.&&modelMatrix[3].z==0.?.06+position.y*.2:0.*/';
const mat=(vs,fs,{air,...o}={},ex={})=>new THREE.RawShaderMaterial(Object.assign({uniforms:Object.assign({},U,ex),vertexShader:HEAD+(air?vs:lift(vs,vs.startsWith(VTX))),fragmentShader:HEAD+(vs.startsWith(VTX)&&!fs.includes('in float vH;')?fs.replace('void main(){','in float vH;void main(){gH=vH;'):fs),glslVersion:THREE.GLSL3},o));
// what each surface code does with its colour
const SURF=`vec3 surf(vec4 col,vec3 n,float ao,vec3 p,inout float g){int k=int(col.a*255.+.5);vec3 b=lin(col.rgb);vec3 c;
if(k==253){g=.55;return b*1.25;}if(k==254){float e=uNight;c=shade(b,n,ao,p);g=e*.6;return mix(c,b*1.5,e);}
if(k==240||k==239){float e=uNight;vec3 h=k==240?vec3(1.,.97,.9):.45+.55*cos(uTime*.16+(p.x+p.z)*.024+vec3(0.,2.1,4.2));c=shade(b,n,ao,p);g=e*.10;return c+b*h*e*(.42+.20*ao)*(.72+.28*abs(n.y));}
if(k==248){float e=step(.5,fract(uTime*1.1));g=e*.7;return mix(shade(b*.5,n,ao,p),b*1.6,e);}
if(k==246){float t=mod(uTime+col.b*30.,30.),q=col.g>.5?mod(t+15.,30.):t;float w=q<12.?2.:q<14.?1.:0.;float on=1.-step(.5,abs(w-floor(col.r*2.+.5)));vec3 h=col.r<.25?vec3(1.,.10,.06):col.r<.75?vec3(1.,.62,.05):vec3(.10,1.,.45);g=on*.7;return mix(shade(h*.10,n,ao,p),h*1.5,on);}
if(k==252){vec3 v=normalize(p-uCam),r=reflect(v,n);float f=pow(1.-max(dot(-v,n),0.),3.);r.y=abs(r.y)*.9+.05;c=mix(shade(b,n,ao,p),sky(r)*(.80),.16+.42*f);float w=uNight*.0;return c+w;}
return shade(b,n,ao,p);}`;
const M={};
M.flat=mat(VTX+OWN+LOWP+`out vec3 vL;void main(){vL=position;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=mat3(modelMatrix)*aN.xyz;vA=aN.w;vC=aC;gl_Position=projectionMatrix*viewMatrix*w;}`,
SURF+`in vec3 vP,vN,vL;in vec4 vC;in float vA;out vec4 o;void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;float g=0.;vec4 k=vC;if(k.a>.985)k.rgb=clamp(sqrt(clay(lin(k.rgb),n,vL,1.)),0.,1.);vec3 c=surf(k,n,vA,vP,g);c=haze(c,vP,g);o=fin(c,g);}`);
M.flat2=M.flat.clone();M.flat2.uniforms=M.flat.uniforms;M.flat2.side=THREE.DoubleSide;
// for rings on the ground: they bend with the slope
M.drape=mat(VTX+`/*pull .09*/out vec3 vL;void main(){vL=position;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=vec3(0.,1.,0.);vA=aN.w;vC=aC;gl_Position=projectionMatrix*viewMatrix*w;}`,M.flat.fragmentShader.slice(HEAD.length).replace('in float vH;void main(){gH=vH;','void main(){'),{side:THREE.DoubleSide});
// painted walls: a sheet of small hand-painted squares, one per window bay, so buildings stay light but detailed
M.wall=mat(VTX+`/*pull position.y<.3?.05:0.*/in vec2 aU;in vec4 aS;out vec2 vU;flat out vec4 vS;void main(){vP=position;vN=aN.xyz;vA=aN.w;vC=aC;vU=aU;vS=aS;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
`uniform sampler2DArray uFac,uFacE;uniform vec3 uWc[7];in vec3 vP,vN;in vec4 vC;in float vA;in vec2 vU;flat in vec4 vS;out vec4 o;
void main(){vec3 n=normalize(vN);vec2 c=floor(vU+vec2(1e-4)),f=vU-c,dx=dFdx(vU),dy=dFdy(vU);float r=h21(c*vec2(1.7,2.3)+vS.z*3.71),r2=h21(c.yx*3.1+vS.z*1.37+9.);float L=vS.x+floor(r*vS.y*.9999);
vec4 t=textureGrad(uFac,vec3(f,L),dx,dy);vec4 e=textureGrad(uFacE,vec3(f,L),dx,dy);
vec3 V=uCam-vP;float D=length(V);V/=D;vec3 R=vec3(n.z,0.,-n.x);float vn0=max(dot(V,n),.22),near=1.-smoothstep(48.,74.,D),rev=1.;
// windows are set back: look a little way into the wall
if(near>0.&&e.g>.3&&vS.w<253.){vec2 f2=clamp(f-vec2(dot(V,R),V.y)/vn0*.062*near,.003,.997);vec4 e2=textureGrad(uFacE,vec3(f2,L),dx,dy);t=textureGrad(uFac,vec3(f2,L),dx,dy);if(e2.g>.3)e=e2;else{e.rg=vec2(0.);rev=.74;}}
vec3 pc=lin(vC.rgb)*lin(t.rgb)*1.5625;vec3 dc=lin(t.rgb);if(vS.w>.5&&vS.w<1.5)dc*=lin(vC.rgb)*1.9;if(vS.w>2.5&&vS.w<9.5){dc*=lin(vC.rgb)*1.9;pc=lin(uWc[int(vS.w-2.5)])*lin(t.rgb)*1.5625;}vec3 b=mix(dc,pc,t.a)*rev;float g=0.;
vec3 bn=n;b=clay(b,bn,vP,mix(.35,1.,t.a));
// lighter and warmer towards the top, cooler near the street
b*=mix(vec3(.90,.92,.955),vec3(1.03,1.015,.99),smoothstep(0.,26.,vP.y-gH));b*=1.+.07*smoothstep(20.,150.,vP.y-gH);
float st=vn(vec2(vU.x*1.3+vS.z,vP.y*.22))*.08;b*=1.-st*t.a;
if(vS.w<253.){vec2 q=(e.ba-.502)*1.5;bn=normalize(bn+R*q.x+vec3(0.,1.,0.)*q.y);}
vec3 col=shade(b,bn,vA,vP);
if(e.g>.02&&vS.w<253.){vec3 v=-V;vec3 rr=reflect(v,n);float fr=pow(1.-max(dot(-v,n),0.),3.);rr.y=abs(rr.y)*.85+.06;vec3 sk=sky(normalize(rr));sk*=.82+.36*vn(vec2(rr.x*5.+rr.z*4.,rr.y*9.)+c*.35);col=mix(col,sk*.94,e.g*(.20+.46*fr)*(1.-uNight*.55));}
float on=step(r2,vS.w>200.?.95:.22+.33*fract(vS.z*.137));vec3 lc=r2<.05?vec3(.7,.88,1.):mix(vec3(1.,.72,.36),vec3(1.,.9,.7),fract(r2*17.));
float em=e.r*uNight*on;if(vS.w>200.){col=mix(col,b*lc*1.15,min(1.,em*1.2));g=em*.10;}else{col+=lc*lc*em*(.5+.5*fract(r2*31.))*lin(t.rgb*.5+.5);g=em*.28;}if(vS.w>253.){col+=lin(t.rgb)*(.5+uNight);g=max(g,.5);}
if(vS.w>1.5&&vS.w<2.5){col+=b*uNight*vec3(.36,.36,.35);g=max(g,uNight*.08);}
col=haze(col,vP,g);o=fin(col,g);}`);
// ground: painted tiles repeating every few metres
M.ground=mat(VTX+`/*pull aC.r*255.>10.5&&aC.r*255.<13.5?(aC.r*255.>11.5?.075:.05):0.*/void main(){vP=position;vN=aN.xyz;vA=aN.w;vC=aC;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
`uniform sampler2DArray uGrd;in vec3 vP,vN;in vec4 vC;in float vA;out vec4 o;void main(){vec3 n=normalize(vN);float L=floor(vC.r*255.+.5),sc=vC.g*25.5;vec2 q=vP.xz/sc;if(vC.b>.001){float a=vC.b*3.14159265,ca=cos(a),sa=sin(a);q=vec2(ca*q.x+sa*q.y,-sa*q.x+ca*q.y);}float g=0.;vec3 b;
if(L>13.5){vec2 w=vP.xz;float a=vn(w*.35+uTime*vec2(.25,.18)),d=vn(w*.8-uTime*vec2(.2,.33));vec3 m=normalize(vec3((a-.5)*.25,1.,(d-.5)*.25));vec3 v=normalize(vP-uCam),r=reflect(v,m);r.y=abs(r.y);float f=pow(1.-max(dot(-v,m),0.),3.);b=L>15.5?vec3(.05,.33,.36):L>14.5?vec3(.10,.50,.62):vec3(.10,.24,.22);vec3 c=shade(b,vec3(0,1,0),vA,vP);c=mix(c,sky(r),.25+.6*f);c+=smoothstep(.66,.72,a*.5+d*.5)*.25*(uSunC+uAmbS*.3);c=haze(c,vP,g);o=fin(c,0.);return;}
vec4 t=texture(uGrd,vec3(q,L));float big=vn(vP.xz*.045)+vn(vP.xz*.13+7.)*.6;b=lin(t.rgb)*(.86+.19*big);{vec4 d=texture(uClay,vP.xz*.43),m=texture(uClay,vP.xz*.031+.2);b*=1.+(d.b-.5)*.13+(m.r-.5)*.24+(d.r-.5)*.10;b*=mix(vec3(1.04,1.,.95),vec3(.96,1.,1.045),clamp(m.g*1.6-.3,0.,1.));n=normalize(n+vec3(d.r-.5,0.,d.g-.5)*.22+vec3(t.a-.5,0.,0.)*0.);}
b*=1.-.38*uWet;vec3 c=shade(b,n,vA,vP);float pud=uWet*smoothstep(.72,1.0,vn(vP.xz*.31+3.)+.35*vn(vP.xz*1.1))*step(L,1.5);
if(uWet>.01){vec3 v=normalize(vP-uCam),r=reflect(v,n);r.y=abs(r.y);float f=pow(1.-max(-v.y,0.),4.);c=mix(c,sky(r),(pud*.35+.55*f*uWet)*(L<1.5?1.:.3));if(uNight>.01)c+=lamps(vP,vec3(0,1,0))*uNight*(.05+.25*f)*uWet;}
c=haze(c,vP,g);o=fin(c,g);}`);
M.sky=mat(`in vec3 position;uniform mat4 viewMatrix,projectionMatrix;out vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position.z=gl_Position.w*.999995;}`,
`in vec3 vD;out vec4 o;void main(){vec3 d=normalize(vD);vec3 c=sky(d);float s=dot(d,uSun);float g=0.;if(uNight<.6){float k=smoothstep(.99955,.9997,s);c=mix(c,vec3(1.,.95,.8)*1.3,k*(1.-uFog.z));g=k*.8;}else{float k=smoothstep(.9994,.99955,s);c=mix(c,vec3(.95,.95,.85),k);g=k*.3;}
if(uNight>.05&&d.y>0.){vec2 q=vec2(atan(d.x,d.z)*60.,d.y*70.);vec2 i=floor(q);float r=h21(i);vec2 f=fract(q)-.5-(vec2(h21(i+3.),h21(i+5.))-.5)*.6;c+=step(.93,r)*smoothstep(.10,.03,length(f))*(.35+.5*fract(r*90.))*uNight*smoothstep(.05,.3,d.y)*(1.-uFog.z);}
c+=(h21(gl_FragCoord.xy)-.5)*.006;o=fin(c,g);}`,{side:THREE.BackSide,depthWrite:false});
M.cloud=mat(`in vec3 position;in vec4 aK;in vec3 aQ;uniform mat4 viewMatrix,projectionMatrix;out vec2 vU;out vec3 vD;out float vI;void main(){float a=aK.x+uTime*.0006*aK.w;vec3 d=vec3(sin(a)*cos(aK.y),sin(aK.y),cos(a)*cos(aK.y));vec3 r=normalize(cross(vec3(0,1,0),d)),t=cross(d,r);vD=d+r*position.x*aK.z+t*position.y*aK.z*.5;vU=vec2((position.x*.5+.5)*.5+aQ.x,(position.y*.5+.5)*.25+aQ.y);vI=aQ.z;gl_Position=projectionMatrix*mat4(mat3(viewMatrix))*vec4(vD,1.);gl_Position.z=gl_Position.w*.99999;}`,
`uniform sampler2D uCl;in vec2 vU;in vec3 vD;in float vI;out vec4 o;void main(){vec4 t=texture(uCl,vU);if(t.a<.01)discard;float l=t.r;vec3 d=normalize(vD);float s=max(dot(d,uSun),0.);vec3 hi=uSunC*1.05+uAmbS*.55,lo=mix(uAmbS*.95,uSkyH,.35);lo=mix(lo,uSkyZ*.5,uFog.z*.5);vec3 c=mix(lo,hi,l);c+=uSunC*pow(s,6.)*.25;float h=1.-smoothstep(.0,.16,d.y);c=mix(c,sky(d),h*.55+uNight*.35);float a=t.a*smoothstep(.0,.05,d.y)*(1.-uNight*.45);vec4 f=fin(c,0.);o=vec4(f.rgb*a,a);}`,{side:THREE.DoubleSide,depthWrite:false,transparent:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor},{uCl:u(null)});
const DV=`uniform mat4 viewMatrix,projectionMatrix,modelMatrix;in vec3 position;`,DF=`precision mediump float;out vec4 o;void main(){o=vec4(1);}`;
const dmat=(vs,o={},ex={})=>new THREE.RawShaderMaterial(Object.assign({uniforms:Object.assign({},U,ex),vertexShader:HEAD+lift(vs),fragmentShader:DF,glslVersion:THREE.GLSL3,colorWrite:false,side:THREE.DoubleSide},o));
M.dep=dmat(DV+OWN+`void main(){gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}`);
// signs and pictures drawn on their own sheet: aU is the place on the sheet, colour code 254 lights up at night
M.sign=ex=>mat(VTX+OWN+`in vec2 aU;out vec2 vU;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=mat3(modelMatrix)*aN.xyz;vA=aN.w;vC=aC;vU=aU;gl_Position=projectionMatrix*viewMatrix*w;}`,
`uniform sampler2D uT;in vec3 vP,vN;in vec4 vC;in float vA;in vec2 vU;out vec4 o;void main(){vec4 t=texture(uT,vU);if(t.a<.35)discard;vec3 n=normalize(vN);float g=0.;int k=int(vC.a*255.+.5);vec3 b=lin(t.rgb)*lin(vC.rgb);vec3 c=shade(b,n,vA,vP);if(k==254){c=mix(c,b*1.02,uNight);g=uNight*.26*max(max(t.r,t.g),t.b);}else if(k==253){c=mix(max(c,b*.85),b*1.15,uNight);g=.08+uNight*.3;}c=haze(c,vP,g);o=fin(c,g);}`,{side:THREE.FrontSide},ex);

const Gfx={q:{px:1,msaa:4,sh:2048,far:2048,bloom:true},
init(canvas,opt={}){Object.assign(this.q,opt);const R=this.R=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',stencil:false,alpha:false});R.autoClear=false;R.outputEncoding=THREE.LinearEncoding;R.info.autoReset=false;R.sortObjects=true;R.setPixelRatio(1);this.gl=R.getContext();
this.scene=new THREE.Scene();this.shadow=new THREE.Scene();this.scene.autoUpdate=this.shadow.autoUpdate=true;this.cam=new THREE.PerspectiveCamera(60,1,.12,4200);
this.ani=min(8,R.capabilities.getMaxAnisotropy());this.casc=this.mkc();
const sk=new THREE.Mesh(new THREE.IcosahedronGeometry(10,3),M.sky);sk.frustumCulled=false;sk.renderOrder=50;this.scene.add(sk);this.clouds();
// light on the ground at night, seen from above
this.lm=new THREE.WebGLRenderTarget(320,320,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false});U.uLM.value=this.lm.texture;this.lmS=new THREE.Scene();this.lmC=new THREE.OrthographicCamera(-1,1,1,-1,-1,1);
const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);this.lA=new THREE.InstancedBufferAttribute(new Float32Array(1200*4),4);this.lB=new THREE.InstancedBufferAttribute(new Float32Array(1200*4),4);this.lA.usage=this.lB.usage=THREE.DynamicDrawUsage;g.setAttribute('aA',this.lA);g.setAttribute('aB',this.lB);g.instanceCount=0;this.lG=g;
const m=new THREE.Mesh(g,mat(`in vec3 position;in vec4 aA,aB;out vec2 vQ;out vec4 vB;void main(){vQ=position.xy;vB=aB;vec2 p=position.xy;p*=aA.z;if(aA.w>-9.){float c=cos(aA.w),s=sin(aA.w);vec2 f=vec2(s,c);vec2 r=vec2(c,-s);p=r*position.x*aA.z*.55+f*(position.y+1.)*aA.z;vB.w=2.;}vec2 q=(p+aA.xy-uLMr.xy)*uLMr.z*2.;gl_Position=vec4(q,0.,1.);}`,`in vec2 vQ;in vec4 vB;out vec4 o;void main(){float r=length(vQ);float a=max(0.,1.-r);a=a*a*(3.-2.*a);if(vB.w>1.5){float t=vQ.y*.5+.5;a=smoothstep(.0,.08,t)*(1.-t)*(1.-t)*smoothstep(1.,0.,abs(vQ.x)/(.25+.75*t));}o=vec4(vB.rgb*a,1.);}`,{depthTest:false,depthWrite:false,transparent:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,side:THREE.DoubleSide}));m.frustumCulled=false;this.lmS.add(m);this.lights=[];
// last step: glow
this.fs=new THREE.Scene();this.fc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);const tri=new THREE.BufferGeometry();tri.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));this.fq=new THREE.Mesh(tri,null);this.fq.frustumCulled=false;this.fs.add(this.fq);
const FV=`in vec3 position;out vec2 vU;void main(){vU=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`,fx=(f,x)=>new THREE.RawShaderMaterial({uniforms:x,vertexShader:FV,fragmentShader:`precision highp float;in vec2 vU;out vec4 o;`+f,glslVersion:THREE.GLSL3,depthTest:false,depthWrite:false});
this.fDown=fx(`uniform sampler2D t;uniform vec2 d;void main(){vec4 s=vec4(0);for(int i=0;i<4;i++){vec2 q=vec2(i&1,i>>1)*2.-1.;vec4 c=texture(t,vU+q*d);s+=vec4(c.rgb*c.rgb*c.a,c.a);}o=s*.25;}`,{t:u(null),d:u(new THREE.Vector2())});
this.fBlur=fx(`uniform sampler2D t;uniform vec2 d;void main(){vec3 s=texture(t,vU).rgb*.227;s+=(texture(t,vU+d*1.385).rgb+texture(t,vU-d*1.385).rgb)*.316;s+=(texture(t,vU+d*3.23).rgb+texture(t,vU-d*3.23).rgb)*.0703;o=vec4(s,1.);}`,{t:u(null),d:u(new THREE.Vector2())});
this.fOut=fx(`uniform sampler2D t,b,b2;uniform vec4 k;uniform vec3 tint;void main(){vec3 c=texture(t,vU).rgb;vec3 g=texture(b,vU).rgb*1.1+texture(b2,vU).rgb*1.3;c=sqrt(clamp(c*c+g*k.x,0.,1.));c=mix(c,c*c*(3.-2.*c),k.y)*vec3(1.012,1.,.978);vec2 q=vU-.5;c*=1.-dot(q,q)*k.z;c=mix(c,tint,k.w);o=vec4(c,1.);}`,{t:u(null),b:u(null),b2:u(null),k:u(new THREE.Vector4(.9,.09,.10,0)),tint:u(V3(0,0,0))});
this.size();addEventListener('resize',()=>this.size());return this},
mkc(){return[0,1].map(i=>{const s=i?this.q.far:this.q.sh;const t=new THREE.WebGLRenderTarget(s,s,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,generateMipmaps:false});t.depthTexture=new THREE.DepthTexture(s,s,THREE.UnsignedIntType);t.depthTexture.format=THREE.DepthFormat;const c=new THREE.OrthographicCamera(-1,1,1,-1,0,1);return{t,c,r:i?270:58,s,f:V3(1e9,0,0),d:V3(),i}})},
// change of quality while playing
setQ(q){const a=this.q.sh,b=this.q.far;Object.assign(this.q,q);this.q.px0=this.q.px;if(a!==this.q.sh||b!==this.q.far){for(const k of this.casc){k.t.depthTexture.dispose();k.t.dispose()}this.casc=this.mkc();this.fr=0}this.size()},
size(){const w=max(2,round(innerWidth*this.q.px*min(devicePixelRatio||1,this.q.dpr||1))),h=max(2,round(innerHeight*this.q.px*min(devicePixelRatio||1,this.q.dpr||1)));if(this.W===w&&this.Hh===h&&this.ms===this.q.msaa)return;this.W=w;this.Hh=h;this.ms=this.q.msaa;this.R.setSize(w,h,false);for(const k of['rt','b0','b1','b2','b3'])this[k]&&this[k].dispose();
const o={minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,stencilBuffer:false};if(this.q.msaa>1){this.rt=new THREE.WebGLMultisampleRenderTarget(w,h,o);this.rt.samples=this.q.msaa}else this.rt=new THREE.WebGLRenderTarget(w,h,o);const n=Object.assign({},o,{depthBuffer:false});this.b0=new THREE.WebGLRenderTarget(w>>2,h>>2,n);this.b1=new THREE.WebGLRenderTarget(w>>2,h>>2,n);this.b2=new THREE.WebGLRenderTarget(w>>4,h>>4,n);this.b3=new THREE.WebGLRenderTarget(w>>4,h>>4,n);this.cam.aspect=w/h;this.cam.updateProjectionMatrix()},
clouds(){const W=1024,HH=1024,c=cv(W,HH),x=c.getContext('2d'),r=RND(77);for(let i=0;i<8;i++){const ox=(i%2)*512,oy=floor(i/2)*256,t=cv(512,256),q=t.getContext('2d'),B=[];const n=r.i(11,16),w=r.r(165,205),hh=r.r(55,95);for(let j=0;j<n;j++){const a=(j+.5)/n*2-1+r.r(-.06,.06),e=1-a*a;B.push([256+a*w,214-e*r.r(.25,.8)*hh*.75,r.r(20,34)+e*r.r(20,44)])}for(let j=0;j<8;j++){const a=r.r(-.55,.55);B.push([256+a*w*.8,190-(1-a*a)*r.r(.55,.95)*hh,r.r(26,40)])}
const D=(g,dx,dy,k,s)=>{for(const[a,b,e]of B){q.fillStyle=g;q.beginPath();q.arc(a+dx*e,min(b+dy*e,250),e*s,0,TAU);q.fill()}};
q.save();q.beginPath();q.rect(0,0,512,222);q.clip();D('rgb(70,70,70)',0,0,0,1);q.restore();q.globalCompositeOperation='source-atop';D('rgb(120,120,120)',-.05,-.10,0,.98);D('rgb(178,178,178)',-.10,-.2,0,.9);q.filter='blur(3px)';D('rgb(226,226,226)',-.16,-.30,0,.78);D('rgb(255,255,255)',-.22,-.4,0,.6);q.filter='none';const gr=q.createLinearGradient(0,120,0,224);gr.addColorStop(0,'rgba(60,60,60,0)');gr.addColorStop(1,'rgba(60,60,60,.75)');q.fillStyle=gr;q.fillRect(0,0,512,256);x.drawImage(t,ox,oy)}
const tx=new THREE.CanvasTexture(c);tx.generateMipmaps=true;tx.minFilter=THREE.LinearMipmapLinearFilter;tx.premultiplyAlpha=true;M.cloud.uniforms.uCl.value=tx;const N=46,g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);const K=[],Q=[];for(let i=0;i<N;i++){const lo=i<26;K.push(r.r(0,TAU),lo?r.r(.05,.17):r.r(.22,.8),lo?r.r(.07,.17):r.r(.12,.26),lo?.5:1);const v=r.i(0,7);Q.push((v%2)*.5,1-.25-floor(v/2)*.25,0)}g.setAttribute('aK',new THREE.InstancedBufferAttribute(new Float32Array(K),4));g.setAttribute('aQ',new THREE.InstancedBufferAttribute(new Float32Array(Q),3));g.instanceCount=N;const m=new THREE.Mesh(g,M.cloud);m.frustumCulled=false;m.renderOrder=60;this.cl=m;this.scene.add(m)},
// adds a shape to the world, with its shadow
add(geo,mt,o={}){const m=new THREE.Mesh(geo,mt);m.matrixAutoUpdate=!!o.move;m.renderOrder=o.order||0;if(o.cull===false)m.frustumCulled=false;this.scene.add(m);if(o.cast){const s=new THREE.Mesh(geo,o.cast===true?M.dep:o.cast);s.matrixAutoUpdate=false;s.matrix=m.matrixWorld;s.matrixWorldNeedsUpdate=true;if(o.move){s.onBeforeRender=()=>{};s.updateMatrixWorld=()=>{s.matrixWorld.copy(m.matrixWorld)}}s.frustumCulled=m.frustumCulled;s.near=!!o.near;m.sh=s;this.shadow.add(s)}return m},
drop(m,geo=true){this.scene.remove(m);if(m.sh)this.shadow.remove(m.sh);if(geo)m.geometry.dispose()},
show(m,v){m.visible=v;if(m.sh)m.sh.visible=v},
cascade(k,cx,cz,force){const S=U.uSun.value,c=k.c;const lim=k.i?26:0;if(!force&&k.i&&hypot(cx-k.f.x,cz-k.f.z)<lim&&k.d.distanceToSquared(S)<2e-5&&this.fr-(k.at||0)<240)return;k.at=this.fr;k.d.copy(S);k.f.set(cx,0,cz);const r=k.r;c.left=-r;c.right=r;c.top=r;c.bottom=-r;c.near=0;c.far=1300;c.up.set(0,0,-1);const hy=Hill.at(cx,cz),e=V3(cx,hy,cz).addScaledVector(S,700);c.position.copy(e);c.lookAt(cx,hy,cz);c.updateMatrixWorld();c.updateProjectionMatrix();
const p=V3(0,0,0).applyMatrix4(c.matrixWorldInverse),tx=2*r/k.s;c.position.add(V3(1,0,0).applyQuaternion(c.quaternion).multiplyScalar(-(p.x-floor(p.x/tx)*tx)*-1)).add(V3(0,1,0).applyQuaternion(c.quaternion).multiplyScalar((p.y-floor(p.y/tx)*tx)));c.updateMatrixWorld();
const R=this.R;if(k.i)for(const o of this.shadow.children){o._v=o.visible;if(o.near)o.visible=false}R.setRenderTarget(k.t);R.clear();R.render(this.shadow,c);if(k.i)for(const o of this.shadow.children)o.visible=o._v;
if(!k.ok){const g=this.gl,t=R.properties.get(k.t.depthTexture).__webglTexture;R.state.activeTexture(g.TEXTURE0);R.state.bindTexture(g.TEXTURE_2D,t);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_COMPARE_FUNC,g.LEQUAL);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);k.ok=true;U[k.i?'uSh1':'uSh0'].value=k.t.depthTexture}
const b=new THREE.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);U[k.i?'uSm1':'uSm0'].value.multiplyMatrices(b,c.projectionMatrix).multiply(c.matrixWorldInverse)},
fr:0,
render(fx,fz){Hill.up();try{this.draw(fx,fz)}finally{Hill.down()}},
draw(fx,fz){const R=this.R,cam=this.cam;this.fr++;R.info.reset();if(Walk.dirty)Walk.paint(R);cam.updateMatrixWorld();U.uCam.value.setFromMatrixPosition(cam.matrixWorld);if(fx===undefined){const d=cam.getWorldDirection(V3());fx=U.uCam.value.x+d.x*30;fz=U.uCam.value.z+d.z*30}
const n=this.casc[0],f=this.casc[1];U.uShK.value.set(2*n.r/n.s*1.1,2*f.r/f.s*1.2,.9/n.s,1/f.s);this.cascade(n,fx,fz);this.cascade(f,fx,fz,this.fr<3);
// night light map
if(U.uNight.value>.01||this.fr<3){const A=this.lA.array,B=this.lB.array;let k=0;const x=U.uCam.value.x,z=U.uCam.value.z;const d=cam.getWorldDirection(V3()),cx=round((x+d.x*70)/2)*2,cz=round((z+d.z*70)/2)*2;U.uLMr.value.x=cx;U.uLMr.value.y=cz;for(const l of this.lights){if(k>=1200)break;if(abs(l[0]-cx)>175||abs(l[1]-cz)>175)continue;A[k*4]=l[0];A[k*4+1]=l[1];A[k*4+2]=l[2];A[k*4+3]=l[6]??-99;B[k*4]=l[3];B[k*4+1]=l[4];B[k*4+2]=l[5];B[k*4+3]=0;k++}this.lG.instanceCount=k;this.lA.needsUpdate=this.lB.needsUpdate=true;R.setRenderTarget(this.lm);R.setClearColor(0,1);R.clear();if(k)R.render(this.lmS,this.lmC)}
R.setRenderTarget(this.rt);R.setClearColor(0x88aacc,0);R.clear();R.render(this.scene,cam);const Q=this.fq,go=(m,t)=>{Q.material=m;R.setRenderTarget(t);R.render(this.fs,this.fc)};
const D=this.fDown.uniforms,L=this.fBlur.uniforms,O=this.fOut.uniforms;if(this.q.bloom){D.t.value=this.rt.texture;D.d.value.set(1/this.W,1/this.Hh);go(this.fDown,this.b0);const bl=(a,b,w,h)=>{L.t.value=a.texture;L.d.value.set(1/w,0);go(this.fBlur,b);L.t.value=b.texture;L.d.value.set(0,1/h);go(this.fBlur,a)};bl(this.b0,this.b1,this.W>>2,this.Hh>>2);L.t.value=this.b0.texture;L.d.value.set(0,0);go(this.fBlur,this.b2);bl(this.b2,this.b3,this.W>>4,this.Hh>>4);bl(this.b2,this.b3,this.W>>4,this.Hh>>4)}
O.t.value=this.rt.texture;O.b.value=this.b0.texture;O.b2.value=this.b2.texture;O.k.value.x=this.q.bloom?.9:0;go(this.fOut,null)}};

// ------------------------------------------------------------------ time of day
// hour: sun colour, sky top, sky low, glow round the sun, ambient from above, ambient from below, haze per km, night
const DAY=[[0,[.10,.14,.26],[.012,.022,.065],[.055,.065,.125],[.02,.03,.06],[.085,.105,.20],[.055,.05,.075],.50,1],
[5.7,[.10,.13,.24],[.02,.035,.09],[.10,.10,.17],[.05,.05,.08],[.09,.11,.20],[.06,.055,.075],.6,1],
[6.8,[.40,.22,.14],[.12,.20,.42],[.72,.42,.36],[.8,.35,.15],[.20,.22,.34],[.14,.12,.13],.8,.45],
[7.5,[.95,.62,.36],[.16,.36,.68],[.86,.68,.52],[.9,.5,.2],[.35,.40,.54],[.27,.23,.20],.75,0],
[9.5,[.92,.80,.62],[.10,.36,.78],[.56,.74,.86],[.5,.4,.25],[.41,.52,.68],[.34,.31,.27],.52,0],
[13,[.90,.84,.70],[.085,.34,.78],[.50,.72,.88],[.35,.3,.2],[.42,.52,.68],[.35,.32,.28],.46,0],
[16.5,[.96,.80,.56],[.10,.34,.74],[.62,.74,.80],[.6,.45,.22],[.40,.48,.63],[.33,.29,.25],.52,0],
[18.3,[1.0,.58,.28],[.15,.27,.58],[.92,.62,.40],[1.0,.5,.18],[.30,.30,.44],[.22,.17,.16],.7,.05],
[19.1,[.62,.26,.16],[.11,.15,.38],[.78,.36,.30],[.9,.32,.14],[.22,.20,.36],[.15,.11,.14],.7,.55],
[19.7,[.16,.14,.24],[.035,.055,.17],[.22,.15,.24],[.2,.08,.08],[.12,.13,.25],[.08,.065,.09],.6,1],
[24,[.10,.14,.26],[.012,.022,.065],[.055,.065,.125],[.02,.03,.06],[.085,.105,.20],[.055,.05,.075],.50,1]];
function setTime(h,rain=0){h=(h+24)%24;let i=0;while(DAY[i+1][0]<h)i++;const a=DAY[i],b=DAY[i+1],t=(h-a[0])/(b[0]-a[0]);const m=k=>a[k].map((v,j)=>mix(v,b[k][j],t));const S=(n,v)=>U[n].value.set(v[0],v[1],v[2]);const N=mix(a[8],b[8],t),g=1-rain;
const gy=(v,k,c)=>v.map((x,j)=>mix(x,c[j]*(1-N*.88),rain*k));S('uSunC',m(1).map(v=>v*(1-rain*.86)));S('uSkyZ',gy(m(2),.9,[.24,.29,.36]));S('uSkyH',gy(m(3),.85,[.46,.52,.57]));S('uSkyS',m(4).map(v=>v*g));S('uAmbS',gy(m(5),.8,[.40,.45,.52]));S('uAmbG',gy(m(6),.8,[.24,.25,.26]));U.uNight.value=N;U.uFog.value.set(mix(a[7],b[7],t)/1000*(1+rain*1.6),1,rain,0);U.uWet.value=rain;
// the sun goes up in the east and nearly overhead, as it does near the equator
const day=h>6.9&&h<19.35,p=day?(h-6.9)/12.45:((h+24-19.35)%24)/11.55,e=mix(.13,PI-.13,p),y=sin(e)*.92;U.uSun.value.set(cos(e),max(.14,y),day?.46:-.4).normalize();return N}
