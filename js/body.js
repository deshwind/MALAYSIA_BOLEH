'use strict';
// ------------------------------------------------------------------ toy-like people: big round heads, dot eyes, short legs and chunky arms
// colours: 0 skin 1 top 2 bottom 3 hair or scarf 4 shoes 5 extra, or [number, brightness]
// joints: 0 hips 1 chest 2 head 3,4 left arm 5,6 right arm 7,8,9 left leg 10,11,12 right leg
const JO={hip:.41,waist:.45,neck:.8,sx:.165,sy:.715,ex:.232,ey:.56,lx:.098,ky:.22,ay:.085},HC=1.165,HR=[.365,.385,.35],HP=2.45,EA=.45,EE=-.1;
const P0=[0],T1=[1],HD=[2],tors=y=>y<.42?[0]:y>.54?[1]:[0,1,(y-.42)/.12];
const keyed=(K,x)=>{if(x<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(x<=K[i][0]){let t=(x-K[i-1][0])/(K[i][0]-K[i-1][0]);t=t*t*(3-2*t);return mix(K[i-1][1],K[i][1],t)}return K[K.length-1][1]};
class Body{constructor(lo){this.lo=lo;this.g=new Geo();this.g.bv=0;this.B=[];this.g.ao=1}
v(x,y,z,nx,ny,nz,c,b,ao=1){const s=typeof c==='number',m=Array.isArray(c)&&c.length===2,col=s?[c,200,0]:m?[c[0],min(255,200*c[1]),0]:rgb(c);const l=hypot(nx,ny,nz)||1;this.g.v(x,y,z,nx/l,ny/l,nz/l,col,s||m?PAINT:SOLID,ao);this.B.push(b[0],b[1]||0,round((b[2]||0)*255),0)}
// a grid of points turned into a smooth surface; f(i/nu,j/nv) gives [x,y,z,bones,colour,shade]; out = a point the surface faces away from
grid(nu,nv,f,out,o={}){const m=this.g.n,w=nu+1,V=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)V.push(f(i/nu,j/nv,i,j));const N=V.map(()=>[0,0,0]);let sg=0;for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*w+i,A=V[a],B=V[a+1],C=V[a+w+1],D=V[a+w],x1=C[0]-A[0],y1=C[1]-A[1],z1=C[2]-A[2],x2=D[0]-B[0],y2=D[1]-B[1],z2=D[2]-B[2],k=[y1*z2-z1*y2,z1*x2-x1*z2,x1*y2-y1*x2];sg+=k[0]*((A[0]+C[0])/2-out[0])+k[1]*((A[1]+C[1])/2-out[1])+k[2]*((A[2]+C[2])/2-out[2]);for(const q of[a,a+1,a+w,a+w+1])for(let e=0;e<3;e++)N[q][e]+=k[e]}
sg=sg<0?-1:1;if(!o.arc)for(let j=0;j<=nv;j++){const a=j*w,b=a+nu;for(let e=0;e<3;e++)N[a][e]=N[b][e]=N[a][e]+N[b][e]}
V.forEach((p,i)=>{const k=N[i];if(hypot(...k)<1e-12){k[0]=(p[0]-out[0])*sg;k[1]=(p[1]-out[1])*sg;k[2]=(p[2]-out[2])*sg}this.v(p[0],p[1],p[2],k[0]*sg,k[1]*sg,k[2]*sg,p[4],p[3],p[5]??1)});
for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=m+j*w+i;sg>0?(this.g.t(a,a+1,a+w+1),this.g.t(a,a+w+1,a+w)):(this.g.t(a,a+w+1,a+1),this.g.t(a,a+w,a+w+1))}return this}
// rings [y,rx,rz,cx,cz,bones,shade], rounded, joined into a skin; arc = only part of the way round
loft(R,c,n,o={}){if(this.lo)n=max(5,round(n*.5));const A=o.arc||[0,TAU],p=o.p||2,my=(R[0][0]+R[R.length-1][0])/2;return this.grid(n,R.length-1,(u,v,i,j)=>{const r=R[j],a=A[0]+(A[1]-A[0])*u,s=sin(a),k=cos(a),q=p===2?1:pow(pow(abs(s),p)+pow(abs(k),p),-1/p),x=r[3]+s*q*r[1],z=r[4]+k*q*r[2];return[x,r[0],z,typeof r[5]==='function'?r[5](x,r[0],z):r[5],o.cols?o.cols[j]:c,r[6]]},[R[0][3],my,R[0][4]],{arc:o.arc})}
// a ball that can be more or less square
ball(x,y,z,rx,ry,rz,n,m,c,b,p=2,f){if(this.lo){n=max(5,round(n*.55));m=max(3,round(m*.55))}return this.grid(n,m,(u,v)=>{const a=u*TAU,e=-PI/2+PI*v,X=sin(a)*cos(e),Y=sin(e),Z=cos(a)*cos(e),q=(p===2?1:pow(pow(abs(X),p)+pow(abs(Y),p)+pow(abs(Z),p),-1/p))*(f?f(X,Y,Z):1);return[x+X*q*rx,y+Y*q*ry,z+Z*q*rz,b,c,.86+.14*v]},[x,y,z])}
// a flat band following points that lie on the body
band(P,w,c,b){return this.grid(P.length-1,1,(u,v,i,j)=>{const p=P[i],a=P[max(0,i-1)],d=P[min(P.length-1,i+1)],t=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],o=[p[0],0,p[2]],l=hypot(o[0],o[2])||1;o[0]/=l;o[2]/=l;let s=[t[1]*o[2],t[2]*o[0]-t[0]*o[2],-t[1]*o[0]];const k=hypot(...s)||1,h=(j?.5:-.5)*w;return[p[0]+s[0]/k*h,p[1]+s[1]/k*h,p[2]+s[2]/k*h,typeof b==='function'?b(p):b,c]},[0,P[0][1],0],{arc:1})}
// ---- the head: a point on it at angle a round (0 = front) and e up, g metres outside
hd(a,e,g=0){return this.hv(sin(a)*cos(e),sin(e),cos(a)*cos(e),g)}
hv(X,Y,Z,g=0){const q=pow(pow(abs(X),HP)+pow(abs(Y),HP)+pow(abs(Z),HP),-1/HP),k=1+.035*(-Y)-.03*max(0,Y);return[X*q*(HR[0]+g)*k,HC+Y*q*(HR[1]+g),Z*q*(HR[2]+g)*k-.004]}
skull(c){return this.grid(this.lo?16:32,this.lo?9:20,(u,v)=>{const p=this.hd(u*TAU,-PI/2+PI*v,this.lo?-.006:0);return[p[0],p[1],p[2],HD,c,mix(.78,1,smooth(.12,.3,v))]},[0,HC,0])}
eyes(){for(const s of[1,-1]){const p=this.hd(s*EA,EE,-.001);this.ball(p[0],p[1],p[2],.0185,.0215,.012,this.lo?9:10,this.lo?6:8,'#2a1a16',HD)}return this}
// hair, beard, cap: covers the head from the line E(a) up to the top (or down, when dn), T thick with a soft rolled edge
cap(E,T,c,o={}){const n=this.lo?24:44,rows=this.lo?[[0,-.02],[.0,1],[.22,1],[.45,1],[.7,1],[1,1]]:[[0,-.02],[-.035,.55],[.035,1],[.2,1],[.42,1],[.68,1],[.86,1],[1,1]],top=o.dn?-PI/2:PI/2,s=o.dn?-1:1;return this.grid(n,rows.length-1,(u,v,i,j)=>{const a=-PI+u*TAU,e0=E(a),[t,g]=rows[j],e=j<3&&(!this.lo||j<2)?e0+t*s:mix(e0,top,t);const th=typeof T==='function'?T(a,e):T;const p=this.hd(a,e,g<0?g:g*th+(this.lo?.012:0));return[p[0],p[1],p[2],HD,c,j<2?.82:1]},[0,HC,0])}
// scarf: everything except an opening for the face
hood(E,T,c){const n=this.lo?18:40,rows=this.lo?[[0,-.02],[0,1],[.2,1],[.42,1],[.7,1],[1,1]]:[[0,-.02],[-.03,.6],[.04,1],[.2,1],[.42,1],[.65,1],[.85,1],[1,1]];return this.grid(n,rows.length-1,(u,v,i,j)=>{const f=-PI+u*TAU,e0=E(abs(f)),[t,g]=rows[j],w=j<3&&(!this.lo||j<2)?e0+t:mix(e0,PI,t),p=this.hv(sin(f)*sin(w),cos(f)*sin(w),cos(w),g<0?g:g*T+(this.lo?.008:0));return[p[0],p[1],p[2],HD,c,j<2?.8:1]},[0,HC,0])}
build(){const g=this.g.build();g.setAttribute('aB',new THREE.BufferAttribute(new Uint8Array(this.B),4));return g}}
// ---- the shape of the body from the seat to the neck: [height, half width, half depth, shade]
const TOR=[[.325,.09,.085,.6],[.35,.158,.138,.75],[.40,.19,.164,.9],[.47,.198,.17,1],[.55,.193,.164,1],[.63,.18,.152,1],[.70,.16,.135,1],[.75,.128,.112,.95],[.785,.092,.086,.8],[.81,.07,.068,.7]];
function torso(o){const W=o.w||1,be=o.belly||0,F=o.f;return(y,g=0)=>{let i=1;while(i<TOR.length-1&&TOR[i][0]<y)i++;const a=TOR[i-1],b=TOR[i],t=clamp((y-a[0])/(b[0]-a[0]));const m=exp(-pow((y-.47)/.11,2)),w=(F?1-.07*exp(-pow((y-.6)/.09,2))+.03*exp(-pow((y-.42)/.07,2)):1)*W;return[y,mix(a[1],b[1],t)*w+be*.45*m+g,mix(a[2],b[2],t)+be*m+g,0,be*.4*m,tors(y),mix(a[3],b[3],t)]}}
function person(o,lo){const b=new Body(lo),F=o.f,T=torso(o),J=JO,top=o.top??1,bot=2,W=o.w||1;
const leg=s=>y=>y>.4?[0,s?10:7,.5]:y>.33?[s?10:7,0,(y-.33)/.07*.5]:y>.26?[s?10:7]:y>.18?[s?10:7,s?11:8,(.26-y)/.08]:y>.11?[s?11:8]:[s?11:8,s?12:9,.5];
const sk=(x,y)=>{const s=x<0;if(y>.4)return[0];if(abs(x)<.05)return y>.2?[7,10,.5]:[8,11,.5];return y>.24?[0,s?10:7,clamp((.4-y)/.14)]:[s?10:7,s?11:8,clamp((.24-y)/.1)]};
// legs and shoes
for(const s of[0,1]){const x=(s?-1:1)*J.lx,B=leg(s),Q=(y,a,c,cz=0,ao=1)=>[y,a,c,x,cz,B(y),ao],f=[s?12:9];
if(!o.skirt){if(o.shorts){b.loft([Q(.42,.085,.11,0,.7),Q(.34,.098,.115,0,.85),Q(.25,.104,.112),Q(.2,.106,.112),Q(.198,.07,.075,0,.6)],bot,14,{p:2.3});b.loft([Q(.24,.062,.066),Q(.16,.06,.064),Q(.08,.05,.054)],0,10)}else b.loft([Q(.42,.085,.11,0,.7),Q(.34,.096,.115,0,.85),Q(.24,.096,.106),Q(.14,.092,.1),Q(.095,.093,.101),Q(.092,.06,.066,0,.5)],bot,14,{p:2.4})}else if(o.skirt>.13)b.loft([Q(.3,.06,.064),Q(.16,.056,.06),Q(.06,.046,.05)],0,10);
if(o.sandal){b.ball(x,.02,.03,.066,.02,.115,12,4,4,f,2.6);b.ball(x,.045,.03,.052,.035,.095,10,6,0,f);b.loft([[.035,.064,.03,x,.075,f],[.075,.045,.026,x,.07,f],[.08,.02,.01,x,.07,f]],[4,.8],8)}
else{b.ball(x,.062,.022,.07,.058,.108,14,8,4,f,2.5,(X,Y,Z)=>Y>.2?1-.16*max(0,Z)*Y:1);if(!lo)b.loft([[.0,.066,.104,x,.022,f,.7],[.004,.073,.112,x,.022,f],[.026,.073,.112,x,.022,f],[.03,.06,.1,x,.022,f]],o.sole||'#efece4',14,{p:2.4})}}
// trousers or skirt, then the shirt over them
const flare=(R0,c,h,fl,g,cols,o2)=>{const R=[];const k=[[.43,0],[.38,.3],[.3,.6],[.22,.8],[.15,.92],[.08,1]];const e=T(.43,g);for(const[y,q]of k)if(y>h+.012)R.push([y,e[1]+fl*(.43-y),e[2]+fl*(.43-y),0,e[4],sk,1]);R.push([h,e[1]+fl*(.43-h),e[2]+fl*(.43-h),0,e[4],sk,1],[h+.006,e[1]*.86,e[2]*.86,0,e[4],sk,.55]);b.loft(R0.concat(R),c,24,o2||{});};
if(o.skirt)flare([T(.47),T(.45)],bot,o.skirt,o.sf??.16,.0);else b.loft([.325,.35,.4,.44,.47].map(y=>T(y)),bot,20);
const hem=o.hem??.405,ys=[.47,.55,.63,.70,.75,.785,.805];const G=.012;
if(o.open){b.loft([.4,.45,...ys].map(y=>T(y,.004)),5,20);const a=[.42,TAU-.42];b.loft([[...T(hem,.006)],...[hem,.43,.47,.55,.63].map(y=>T(y,.026)),T(.7,.022),T(.75,.018),T(.785,.014),T(.8,.008)],top,24,{arc:a})}
else if(hem<.4)flare([...ys].reverse().map(y=>T(y,G)),top,hem,o.flare||.1,G);else b.loft([T(hem+.004,-.02),...[hem,.44,...ys].map(y=>T(y,G))],top,20);
b.loft([[.77,.068,.066,0,0,T1,.6],[.83,.066,.064,0,0,HD,.6]],0,10);
// arms: one plump shape, shoulder to hand
const ls=o.sleeve??.58,k=o.loose||1;for(const s of[0,1]){const m=s?-1:1,A=s?5:3,E=s?6:4,B=y=>y>.745?[1,A,.45]:y>.61?[A]:y>.51?[A,E,(.61-y)/.1]:[E],X=y=>m*(W-1)*.17+m*(.168+(.74-y)*.36+(y>.73?-(y-.73)*1.2:0)),R=(y,r,z,g=0)=>[y,r+g,z+g,X(y),0,B(y)];
const arm=[[.772,.012,.02],[.764,.04,.05],[.742,.064,.07],[.70,.077,.08],[.64,.083,.085],[.58,.084,.086],[.52,.081,.083],[.47,.076,.078],[.445,.073,.075]];const cut=arm.filter(q=>q[0]>=ls-.001),z=cut[cut.length-1],w=q=>o.loose&&q[0]<.62?.012*(1+(.62-q[0])*8):.004;
b.loft([...cut.map(q=>R(q[0],q[1],q[2],w(q))),[...R(z[0]-.004,z[1]*.8,z[2]*.8),.6]],o.open||!o.slv?top:o.slv,14);if(ls>.46)b.loft([[z[0]+.02,.07,.072],...arm.filter(q=>q[0]<z[0]+.001).map(q=>[q[0],q[1]*.95,q[2]*.95]),[.42,.066,.069]].map(q=>R(...q)),0,12);
const hx=X(.4);b.ball(hx,.395,.004,.064,.07,.069,12,8,0,[E]);b.ball(hx-m*.03,.41,.058,.026,.034,.03,8,5,0,[E]);if(o.watch&&!s)b.loft([R(.455,.078,.08),R(.435,.077,.079)],'#23262b',12);if(ls<.46&&!lo&&!o.loose)b.loft([R(.462,.081,.083),R(.443,.081,.083),R(.442,.07,.07)],[1,1.12],12);
if(s&&o.phone&&!lo)b.ball(hx+.012,.395,.082,.034,.062,.009,8,6,'#1d2126',[E],5);if(s&&o.tote){b.ball(hx,.2,0,.05,.12,.13,12,8,5,[E],5);b.loft([[.31,.012,.075,hx,0,[E]],[.38,.012,.03,hx,0,[E]]],[5,.8],8)}}
// clothes in detail
const at=(a,y,g)=>{const t=T(y,g);return[sin(a)*t[1],y,cos(a)*t[2]+t[4]]};
if(o.collar)b.loft([T(.775,.018),T(.8,.02),T(.822,.012),[.823,.06,.06,0,0,T1,.6]],[1,1.14],16);if(o.belt)b.loft([T(.415,.017),T(.445,.017)],'#2b2520',20);
if(!lo){if(o.btn)for(const y of o.btn){const p=at(0,y,G+.002);b.ball(p[0],p[1],p[2],.011,.011,.007,6,4,o.btnc||[1,1.25],tors(y))}
if(o.lan){for(const m of[1,-1])b.band([[m*.075,.79],[m*.055,.73],[m*.03,.66],[m*.008,.6]].map(([x,y])=>at(x/.15,y,G+.012)),.016,5,T1);const p=at(0,.555,G+.014);b.ball(p[0],p[1],p[2],.042,.052,.006,8,6,'#f6f5ef',[0,1,.9],5);b.ball(p[0],p[1]-.006,p[2]+.005,.024,.026,.005,8,6,5,[0,1,.9],4)}
if(o.stripe)b.loft([T(.585,G+.004),T(.63,G+.004)],5,20);if(o.tie){b.band([.76,.68,.58,.5].map(y=>at(0,y,G+.01)),.045,5,p=>tors(p[1]))}}
if(o.sampin)flare([T(.475,G+.012),T(.45,G+.016)],5,.25,.1,G+.016);
if(o.apron){b.loft([[.24,.225,.2,0,0,sk],[.32,.222,.197,0,0,sk],[.4,.215,.19,0,0,P0],T(.47,.026),T(.58,.026),T(.66,.024)],5,16,{arc:[-1.05,1.05]});if(!lo)for(const m of[1,-1])b.band([at(m*.75,.655,.026),at(m*.62,.72,.022),at(m*.75,.79,.012)],.03,5,T1)}
if(o.pack){b.ball(0,.6,-.235,.145,.165,.1,16,10,5,T1,3.2);b.ball(0,.545,-.325,.1,.085,.045,12,8,[5,.86],T1,3.2);for(const m of[1,-1])b.band([at(m*.95,.47,.02),at(m*.72,.58,.022),at(m*.62,.68,.022),at(m*.75,.76,.02),at(m*1.5,.79,.02)],.042,[5,.85],T1)}
if(o.bag){b.ball(.225*W,.36,.05,.045,.085,.1,12,8,5,[0],4);b.band([at(1.35,.42,.024),at(.75,.52,.026),at(.1,.64,.026),at(-.6,.74,.02),at(-1.2,.79,.014)],.026,[5,.85],p=>tors(p[1]))}
if(o.badge&&!lo){const p=at(.55,.66,G+.006);b.ball(p[0],p[1],p[2],.026,.03,.01,8,6,'#f2c230',T1,3)}
// head
b.skull(0);b.eyes();
const ea=EA,ee=EE;if(o.hair!=='tudung')for(const s of[1,-1])b.ball(s*.362,HC-.055,-.012,.036,.06,.046,10,8,0,HD);
if(!lo&&o.mouth!==0){const w=o.smile??(o.beard?.15:.12),n=6,g0=o.beard?.0145:.0025,th=o.beard?.045:.03;b.grid(n,2,(u,v)=>{const a=(u-.5)*2*w,e=-.375+.35*a*a*(o.grin??2.2),p=b.hd(a,e+(v-.5)*th*(1-pow(abs(u*2-1),4)*.8),g0);return[p[0],p[1],p[2],HD,o.lip||(o.beard?[0,.92]:[0,.62])]},[0,HC,0],{arc:1})}
if(o.beard)b.cap(a=>keyed([[0,-.24],[.55,-.24],[.95,-.2],[1.16,-.02],[1.42,.0],[1.62,-.9],[3.2,-1.3]],abs(a)),.011,o.beardc??[3,1.27],{dn:1});
if(o.mous&&!lo)for(const s of[1,-1]){const p=b.hd(s*.115,-.265,.004);b.ball(p[0],p[1],p[2],.05,.021,.018,10,6,3,HD,2,(X,Y)=>1+.12*X*s*-Y)}
if(o.specs)for(const s of[1,-1]){const c=b.hd(s*ea,ee,.028),r=.075,yw=s*.33;if(!lo){b.grid(18,6,(u,v)=>{const a=u*TAU,q=v*TAU,R=r+cos(q)*.0085,x=cos(a)*R,y=sin(a)*R,z=sin(q)*.0085;return[c[0]+x*cos(yw)+z*sin(yw),c[1]+y,c[2]-x*sin(yw)+z*cos(yw),HD,'#26282d']},[c[0],c[1],c[2]-1]);const P=[1.05,1.35].map(a=>b.hd(s*a,ee+.02,.016));b.band([b.hd(s*.68,ee+.02,.03),...P],.016,'#26282d',HD)}}if(o.specs&&!lo)b.band([-.24,0,.24].map(a=>b.hd(a,ee+.03,.026)),.014,'#26282d',HD);
// hair
const S1=[[0,.62],[.5,.63],[.82,.5],[.98,.05],[1.16,-.08],[1.36,.17],[1.72,.12],[2.0,-.4],[3.2,-.62]],ab=K=>a=>keyed(K,abs(a)),H0=o.hair;
if(H0==='short')b.cap(ab(S1),.024,3);
else if(H0==='crop')b.cap(ab([[0,.72],[.6,.68],[.9,.45],[1.05,.1],[1.2,.02],[1.4,.2],[1.75,.15],[2.0,-.3],[3.2,-.5]]),.012,3);
else if(H0==='side')b.cap(a=>keyed([[-3.2,-.62],[-2,-.4],[-1.72,.12],[-1.36,.17],[-1.16,-.08],[-.98,.1],[-.8,.62],[-.5,.86],[-.1,.66],[.4,.42],[.8,.26],[.98,.02],[1.16,-.08],[1.36,.17],[1.72,.12],[2,-.4],[3.2,-.62]],a),(a,e)=>.03+.02*smooth(.3,1,e),3);
else if(H0==='quiff')b.cap(ab([[0,.7],[.5,.66],[.82,.48],[.98,.02],[1.16,-.1],[1.36,.17],[1.72,.12],[2,-.4],[3.2,-.6]]),(a,e)=>.022+.075*smooth(.55,.95,e)*smooth(1.5,.2,abs(a))*(.75+.25*cos(a*5+.6)),3);
else if(H0==='bun'){b.cap(ab([[0,.74],[.5,.6],[.85,.3],[1.05,.06],[1.3,.14],[1.7,.12],[2.05,-.42],[3.2,-.6]]),.022,3);b.ball(0,HC+.42,-.13,.125,.115,.12,16,10,3,HD)}
else if(H0==='pony'){b.cap(a=>keyed([[-3.2,-.55],[-2.05,-.42],[-1.7,.12],[-1.3,.14],[-1.05,.0],[-.8,.3],[-.3,.78],[0,.7],[.4,.42],[.8,.18],[1.05,-.1],[1.3,.14],[1.7,.12],[2.05,-.42],[3.2,-.55]],a),.026,3);b.loft([[HC+.22,.03,.03,0,-.33,HD],[HC+.2,.06,.055,0,-.38,HD],[HC+.08,.085,.075,0,-.42,HD],[HC-.1,.085,.07,0,-.42,HD],[HC-.25,.055,.045,0,-.4,HD],[HC-.32,.01,.01,0,-.39,HD]],3,12)}
else if(H0==='long'){b.cap(a=>keyed([[-3.2,-1.0],[-1.3,-1.0],[-1.08,-.75],[-.92,-.1],[-.7,.3],[-.35,.62],[-.05,.8],[.3,.5],[.7,.2],[.92,-.2],[1.08,-.75],[1.3,-1.0],[3.2,-1.0]],a),.036,3);b.loft([[HC-.1,.36,.2,0,-.16,HD],[HC-.28,.345,.17,0,-.17,[2,1,.15]],[HC-.42,.3,.13,0,-.18,[2,1,.45]],[HC-.52,.26,.1,0,-.185,[2,1,.6]],[HC-.58,.2,.06,0,-.19,[2,1,.7]],[HC-.585,.05,.02,0,-.19,[2,1,.7]]],3,20)}
else if(H0==='bob')b.cap(a=>keyed([[-3.2,-.95],[-1.25,-.95],[-1.05,-.7],[-.92,.05],[-.7,.38],[0,.44],[.7,.38],[.92,.05],[1.05,-.7],[1.25,-.95],[3.2,-.95]],a),(a,e)=>.034+.028*smooth(-.2,-.7,e),3);
else if(H0==='grey'){for(const s of[1,-1])b.grid(lo?8:22,lo?4:9,(u,v)=>{const f=u*TAU,w=v,X=cos(f)*w,Y=sin(f)*w,a=s*(1.9+X*.98),e=.02+Y*.36-X*.16+.1*max(0,-X),g=.07*pow(max(0,1-w*w),.42)*(1-.25*X)-.012;const p=b.hd(a,e,g);return[p[0],p[1],p[2],HD,3]},[0,HC,0])}
else if(H0==='tudung'){b.hood(ab([[0,.86],[.8,.92],[1.57,1.0],[2.4,.84],[3.15,.74]]),.03,3);b.loft([[.9,.29,.27,0,-.01,HD,.8],[.83,.25,.235,0,0,[2,1,.5],.7],[.775,.235,.215,0,0,T1,.85],[.7,.262,.226,0,.004,T1],[.62,.275,.24,0,.008,T1],[.545,.27,.25,0,.012,T1],[.548,.22,.2,0,.01,T1,.5]],3,24);if(!lo)b.band([[-.8,.8],[-.3,.74],[.25,.66],[.7,.58]].map(([a,y])=>[sin(a)*.262,y,cos(a)*.235+.008]),.012,[3,.8],T1)}
// hats
if(o.hat==='songkok')b.loft([[HC+.17,.35,.335,0,-.006,HD,.6],[HC+.175,.362,.35,0,-.006,HD],[HC+.41,.33,.315,0,-.01,HD],[HC+.425,.315,.3,0,-.01,HD],[HC+.428,.002,.002,0,-.01,HD]],o.hatc||'#1b1c21',26,{p:2.15});
if(o.hat==='cap'){b.cap(a=>.4+.05*cos(a),.03,5);b.grid(lo?6:14,2,(u,v)=>{const a=(u-.5)*2.1,p=b.hd(a,.44,.02+v*.17*pow(max(0,cos((u-.5)*PI)),.45));return[p[0],p[1]-.05*v*v-.012,p[2],HD,[5,.85]]},[0,HC+2,0],{arc:1});b.ball(0,HC+.408,0,.03,.016,.03,8,4,[5,.85],HD)}
if(o.hat==='cook')b.loft([[HC+.19,.34,.325,0,-.006,HD,.6],[HC+.195,.355,.34,0,-.006,HD],[HC+.3,.35,.335,0,-.006,HD],[HC+.31,.365,.35,0,-.006,HD],[HC+.41,.33,.315,0,-.01,HD],[HC+.45,.2,.19,0,-.01,HD],[HC+.455,.002,.002,0,-.01,HD]],'#fbfaf5',26,{p:2.15});
if(o.hat==='straw'){b.loft([[HC+.18,.35,.335,0,0,HD,.6],[HC+.2,.56,.54,0,0,HD],[HC+.215,.565,.545,0,0,HD],[HC+.235,.375,.36,0,0,HD],[HC+.4,.32,.3,0,0,HD],[HC+.43,.2,.19,0,0,HD],[HC+.432,.002,.002,0,0,HD]],'#e6c67c',26);b.loft([[HC+.24,.378,.363,0,0,HD],[HC+.3,.36,.345,0,0,HD]],5,26)}
if(o.hat==='polis'){b.loft([[HC+.17,.35,.335,0,-.006,HD,.6],[HC+.175,.365,.35,0,-.006,HD],[HC+.25,.37,.355,0,-.006,HD]],'#14181f',26);b.loft([[HC+.24,.36,.345,0,0,HD],[HC+.3,.43,.41,0,.01,HD],[HC+.36,.445,.42,0,.0,HD],[HC+.42,.39,.36,0,-.02,HD],[HC+.445,.2,.19,0,-.03,HD],[HC+.447,.002,.002,0,-.03,HD]],2,26);b.grid(lo?6:12,2,(u,v)=>{const a=(u-.5)*2,p=b.hd(a,.46,.03+v*.12*pow(max(0,cos((u-.5)*PI)),.45));return[p[0],p[1]-.05*v,p[2],HD,'#14181f']},[0,HC+2,0],{arc:1});b.ball(0,HC+.3,.415,.045,.055,.02,10,6,'#f2c230',HD,3)}
return b.build()}
const LOOKS=[{n:'tee',hair:'short',o:{phone:1,watch:1}},{n:'office',hair:'side',o:{sleeve:.445,collar:1,belt:1,lan:1}},{n:'tourist',hair:'crop',o:{shorts:1,pack:1,hat:'cap',phone:1,beard:1}},{n:'melayu',hair:'crop',o:{hat:'songkok',sleeve:.445,loose:1,hem:.3,sampin:1,btn:[.74,.68,.62],btnc:'#f2c230',collar:1,mous:0}},{n:'gal',f:1,hair:'long',o:{bag:1,phone:1}},{n:'kurung',f:1,hair:'tudung',o:{skirt:.085,sf:.06,hem:.2,flare:.12,sleeve:.445,loose:1}},{n:'dress',f:1,hair:'bun',o:{skirt:.2,sf:.3,hem:.43,tote:1}},{n:'hijabi',f:1,hair:'tudung',o:{sleeve:.445,loose:1,hem:.27,flare:.12,bag:1}},{n:'cook',hair:'crop',o:{apron:1,hat:'cook',mous:1}},{n:'uncle',hair:'grey',o:{shorts:1,belly:.05,sandal:1,mous:1,specs:1}},{n:'mamak',hair:'quiff',o:{mous:1,sleeve:.52,stripe:1,collar:1,belly:.02}},{n:'auntie',f:1,hair:'bob',o:{w:1.08,belly:.02,specs:1,tote:1,btn:[.72,.63,.54]}},{n:'pony',f:1,hair:'pony',o:{pack:1}},{n:'bapa',hair:'short',o:{beard:1,open:1,belly:.03,sandal:1}},{n:'pakcik',hair:'grey',o:{hat:'straw',mous:1,btn:[.7,.6,.5],sandal:1}},{n:'polis',hair:'crop',o:{hat:'polis',badge:1,belt:1,collar:1,btn:[.72,.63,.54],btnc:'#e8eaee'}},{n:'hero',hair:'quiff',o:{open:1,watch:1,sleeve:.55,grin:4}}];
const SKIN=['#f0c39c','#e9b58a','#dda577','#cf9163','#b97a4f','#a06a45','#80503a','#f2cdaa'],TOPC=['#f4f2ea','#d8443c','#2f74b8','#2b2f3a','#f0b93a','#3c9a74','#8a5aa8','#e98a4a','#7fb8c8','#c9ccd0','#e07a9a','#56704a'],BOTC=['#2c3a55','#3b4f78','#24262c','#5a5348','#8a7a62','#4a4e55','#1f2a3a'],SCARF=['#f2d7cf','#7a2f4a','#2f5f6b','#e8c9a0','#2b2e38','#a9c4b8','#c98aa0','#5a6fa8','#f4f0e6'],KUR=['#d86a8a','#2f8f8a','#7a4a9a','#e8a03a','#3a68b0','#c2453c','#4f9a5a','#8fc4c0'],HAIRC=['#221916','#221916','#33231a','#4a3323','#1c1a1e'];
