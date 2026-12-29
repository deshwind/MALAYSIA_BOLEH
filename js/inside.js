'use strict';
// ------------------------------------------------------------------ more doors in the street: mamak restaurants, hotels and banks. What the three have in common
const c01=h=>rgb(h).map(v=>v/255),lookOf=n=>LOOKS.findIndex(l=>l.n===n);
const Doors={u:null,I:null,S:40,
// what is behind the door of this shop: 'mamak', 'hotel', 'bank' or nothing
kind(u){if(u.dk!==undefined)return u.dk;let k='';const n=u.name||'',c=u.cat;if(!u.shut&&u.m&&n&&!u.st0&&City.inr(u.m[0],u.m[1])){if((c==='food'||c==='fast'||c==='cafe')&&/kandar|mamak|mamek|raju|pelita|zam zem|safineh|teh tarik|roti canai/i.test(n))k='mamak';else if(c==='hotel'?!/store|zports|pavillian/i.test(n):c==='lobby'&&/\bhotel\b|\binn\b/i.test(n))k='hotel';else if(c==='bank'&&/bank|bang\b|hsbz|ocbz|jutawen/i.test(n)&&!/travel|tour/i.test(n))k='bank'}if(k){const f=Food.front(u,1.7),s=World.push(f[0],f[1],.15,.3,1.6);if(s){const a=s[0]-u.m[0],b=s[1]-u.m[1],o=a*u.nx+b*u.nz;if(o<.3||o>3.1||abs(a*u.ux+b*u.uz)>u.L/2)k=''}}return u.dk=k},
index(){const I=this.I=new Map();for(const u of City.units)if(this.kind(u)){const k=floor(u.m[0]/this.S)*4096+floor(u.m[1]/this.S);let l=I.get(k);if(!l)I.set(k,l=[]);l.push(u)}return I},
near(x,z,h,foot){if(!foot||World.inside||h>1.2)return null;const I=this.I||this.index(),i0=floor(x/this.S),j0=floor(z/this.S);let b=null,bd=9;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const u of I.get((i0+i)*4096+j0+j)||[]){const dx=x-u.m[0],dz=z-u.m[1],o=dx*u.nx+dz*u.nz;if(o<-.4||o>3.1)continue;const a=abs(dx*u.ux+dz*u.uz);if(a>u.L/2)continue;const d=1.1+o*.2+a*.05;if(d<bd){bd=d;b=u}}return b&&{d:bd,t:'Go in · '+b.name,go:()=>this.enter(b)}},
enter(u){const f=Food.front(u,1.7);this.u=u;World.enter(this.kind(u),{out:[f[0],f[1],atan2(u.nx,u.nz)]})},
// the closest ones, each name only once: [name, x, z, direction], with the shop itself at the end
list(k,n=4){const X=World.inside?World.room.out[0]:Me.X,Z=World.inside?World.room.out[1]:Me.Z,L=[],S=new Set();if(!this.I)this.index();for(const l of this.I.values())for(const u of l)if(this.kind(u)===k)L.push([hypot(u.m[0]-X,u.m[1]-Z),u]);const o=[];for(const[,u]of L.sort((a,b)=>a[0]-b[0])){if(S.has(u.name))continue;S.add(u.name);const f=Food.front(u,1.7);o.push(Object.assign([u.name,f[0],f[1],atan2(-u.nx,-u.nz)],{u}));if(o.length>=n)break}return o},
// a painted street, seen through a window or an open front
view(S,w,h,seed,px=60){const day=Sky.hour>6.8&&Sky.hour<19.2;return S.txt(w,h,null,(x,a,b,W,H1)=>{const q=x.createLinearGradient(a,b,a,b+H1),n=max(5,round(w*2.2)),V=RND(seed*13+9);q.addColorStop(0,day?'#8fc4dc':'#1a2140');q.addColorStop(1,day?'#d8e6e4':'#3a3558');x.fillStyle=q;x.fillRect(a,b,W,H1);for(let i=0;i<n;i++){const X=a+i*W/n,e=H1*V.r(.32,.74);x.fillStyle=V.p(day?['#e8c9a0','#c9d6d2','#e0a890','#b8c8d8','#d8d0b8']:['#2c3050','#383a5e','#2a2a46']);x.fillRect(X,b+H1*.84-e,W/n+1,e);for(let j=0;j<6;j++)for(let k=0;k<3;k++){x.fillStyle=day?'rgba(70,100,120,.45)':V()<.5?'#ffd98a':'#20243e';x.fillRect(X+W/n*(.12+k*.29),b+H1*.87-e+j*H1*.075,W/n*.17,H1*.04)}}
for(let i=0;i<n*.8;i++){x.fillStyle=day?'#6fae56':'#24403a';x.beginPath();x.arc(a+W*(.04+i*1.22/n),b+H1*.75,H1*.085,0,TAU);x.fill()}x.fillStyle=day?'#8d9296':'#2e3046';x.fillRect(a,b+H1*.87,W,H1*.13);x.fillStyle=day?'#e4dccb':'#45466a';x.fillRect(a,b+H1*.81,W,H1*.06)},px)},
get day(){return Sky.hour>6.8&&Sky.hour<19.2}};
Spots.F.push((x,z,h,f)=>Doors.near(x,z,h,f));
// ---- sitting down, and getting up again
const Seat={on:null,
// x,z,y: where and which way; s how high the seat is; ux,uz: where you stand up; keys(L): what else you can do; off(): when you get up
sit(o){const p=Me.p;this.on=o;this.t0=Game.t;Object.assign(p,{X:o.x,Z:o.z,h:o.h||0,y:o.y,v:0,pose:'sit',sit:o.s||.5,act:o.act||'',arm:'',air:0});Me.air=Me.vy=0;Me.kx=Me.kz=0;Me.lockMove=true;Me.hold=()=>{p.v=0;p.pose='sit';Me.lockMove=true};Me.keys=L=>this.keys(L);Me.cy=o.cy??o.y;Me.cp=o.cp??.2;Me.snap=1;Sound.hiss(.09,'lowpass',500,.7,.1)},
keys(L){const o=this.on;if(!o)return;if(o.keys)o.keys(L);if(o.busy||this.on!==o)return;L.push(['jump','Stand up']);const m=In.move();if(In.hit('jump')||Game.t-this.t0>.7&&hypot(m[0],m[1])>.6){In.eat('jump');this.up()}},
up(){const o=this.on,p=Me.p;if(!o)return;this.on=null;Me.hold=Me.keys=null;Me.lockMove=false;p.pose='walk';p.act='';p.sit=.5;Me.put(o.ux,o.uz,null,o.h||0);if(o.off)o.off()}};
Game.when('begin',()=>{Seat.on=null});
// ---- a screen that changes while you look at it
class Scr{constructor(R,w,h,put,k=NIGHT){const c=this.c=cv(w,h);this.x=c.getContext('2d');this.w=w;this.h=h;const t=this.t=new THREE.CanvasTexture(c);t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;const g=new Geo(2);g.at(R.x,0,R.z);put(g,[0,0,1,1],k);this.m=Gfx.add(g.build(),M.sign({uT:u(t)}),{cast:false});(R.scr=R.scr||[]).push(this)}
draw(f){f(this.x,this.w,this.h);this.t.needsUpdate=true}
static end(R){for(const s of R.scr||[]){s.t.dispose();s.m.material.dispose()}R.scr=null}}
// ---- walls and furniture. All of it is measured from the middle of the room
const Furn={
// floor, walls with a darker lower half, ceiling; o: f floor colours, s tile size, lo and up wall colours, d where they meet, c ceiling
shell(R,W,Z0,Z1,H1,o){const g=R.g,d=o.d??1.2;Plaza.tiles(g,-W,Z0,W,Z1,0,o.f[0],o.f[1],o.s||1);R.floor(-W,Z0,W,Z1,0);const c=(Z0+Z1)/2,l=(Z1-Z0)/2;for(const s of[-1,1])R.solid(s*(W+.2),c,.2,l+.4,-1,H1+1);R.solid(0,Z0-.2,W+.4,.2,-1,H1+1);R.solid(0,Z1+.2,W+.4,.2,-1,H1+1);for(const[a,b,k]of[[0,d,o.lo],[d,H1,o.up]]){g.q([-W,a,Z1],[-W,a,Z0],[-W,b,Z0],[-W,b,Z1],k);g.q([W,a,Z0],[W,a,Z1],[W,b,Z1],[W,b,Z0],k);g.q([-W,a,Z0],[W,a,Z0],[W,b,Z0],[-W,b,Z0],k);g.q([W,a,Z1],[-W,a,Z1],[-W,b,Z1],[W,b,Z1],k)}g.q([-W,H1,Z0],[W,H1,Z0],[W,H1,Z1],[-W,H1,Z1],o.c||'#f7f4ec',SOLID,.95);if(o.rail)for(const s of[-1,1]){g.box(min(s*W,s*(W-.05)),d-.05,Z0,max(s*W,s*(W-.05)),d+.05,Z1,o.rail,SOLID,{skip:'',bv:.01});g.box(-W,d-.05,s<0?Z0:Z1-.05,W,d+.05,s<0?Z0+.05:Z1,o.rail,SOLID,{skip:'',bv:.01})}},
// a picture on a wall: b back, l left, r right, f front
pic(R,sd,p,c,y,w,h,uv,k=SOLID,col){const q=R.s.g,a=w/2;q.at(R.x,0,R.z);sd==='b'?q.pic([c-a,y,p],[c+a,y,p],[c+a,y+h,p],[c-a,y+h,p],uv,k,col):sd==='f'?q.pic([c+a,y,p],[c-a,y,p],[c-a,y+h,p],[c+a,y+h,p],uv,k,col):sd==='l'?q.pic([p,y,c+a],[p,y,c-a],[p,y+h,c-a],[p,y+h,c+a],uv,k,col):q.pic([p,y,c-a],[p,y,c+a],[p,y+h,c+a],[p,y+h,c-a],uv,k,col)},
// a painted sign straight onto a wall
sign(R,sd,p,c,y,w,h,bg,f,px=70,k=SOLID){this.pic(R,sd,p,c,y,w,h,R.s.uv(R.s.txt(w,h,bg,f,px)),k)},
tube(g,x,y,z,w=.75,d=.1){g.box(x-w,y-.05,z-d-.05,x+w,y,z+d+.05,'#d4d2ca',SOLID,{skip:'t',bv:.01});g.q([x-w+.06,y-.055,z-d],[x+w-.06,y-.055,z-d],[x+w-.06,y-.055,z+d],[x-w+.06,y-.055,z+d],'#fff6e0',GLOW)},
// a round plate that stands upright and faces +z
disc(g,x,y,z0,z1,r,n,c,k=SOLID){g.bar([x,y,z0],[x,y,z1],r,n,c,k);for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU;g.tri([x,y,z1],[x+cos(a)*r,y+sin(a)*r,z1],[x+cos(b)*r,y+sin(b)*r,z1],c,k)}},
// a plastic chair; it faces yaw
chair(R,x,z,yaw,c,solid=1){const g=R.g;g.at(R.x+x,0,R.z+z,yaw);const d=cmul(c,.84);for(const a of[-.17,.17])for(const b of[-.16,.17])g.bar([a*1.18,0,b*1.18],[a,.43,b],.024,5,d);g.box(-.225,.42,-.22,.225,.462,.235,c,SOLID,{skip:'',bv:.018});for(const a of[-.19,.19])g.bar([a,.44,-.2],[a*1.04,.84,-.27],.022,5,d);g.box(-.215,.6,-.285,.215,.86,-.245,c,SOLID,{skip:'',bv:.018});g.at(R.x,0,R.z);if(solid)R.post(x,z,.2,0,.9)},
sofa(R,x,z,yaw,c,w=1.9){const g=R.g,h=w/2,d=cmul(c,.9);g.at(R.x+x,0,R.z+z,yaw);g.bv=.06;g.box(-h,.08,-.42,h,.32,.42,d,SOLID,{skip:'',aob:.7});g.box(-h,.3,-.46,h,.92,-.2,c,SOLID,{skip:''});for(const s of[-1,1])g.box(min(s*h,s*(h-.2)),.1,-.44,max(s*h,s*(h-.2)),.64,.44,c,SOLID,{skip:''});const n=max(1,round((w-.4)/.75)),q=(w-.4)/n;for(let i=0;i<n;i++)g.box(-h+.2+i*q+.01,.3,-.24,-h+.2+(i+1)*q-.01,.47,.42,cmul(c,1.08),SOLID,{skip:''});g.bv=.03;for(const a of[-h+.12,h-.12])for(const b of[-.34,.34])g.cyl(a,0,b,.03,.04,.1,6,'#4a3324');g.at(R.x,0,R.z);R.solid(x,z,h,.44,0,.85,{yaw,see:true})},
plant(R,x,z,s=1,pot='#ffffff',hi=1){const g=R.g;g.cyl(x,0,z,.26*s,.34*s,.46*s,18,pot,SOLID,{aob:.7});g.cyl(x,.46*s,z,.3*s,.3*s,.01,14,'#5b4433');for(let i=0;i<7;i++){const a=i*2.4;g.ball(x+sin(a)*.18*s,(.66+(i%3)*.24*hi)*s,z+cos(a)*.18*s,.27*s,.25*s,.27*s,10,7,i&1?'#5fae4a':'#4a9440')}R.post(x,z,.36*s,0,1.4)},
// a big pot of tall leaves
palm(R,x,z,s=1,pot='#c9a24a'){const g=R.g;g.cyl(x,0,z,.24*s,.33*s,.5*s,18,pot,SOLID,{aob:.7});g.cyl(x,.5*s,z,.045*s,.03*s,.75*s,7,'#8a6a42');for(let i=0;i<9;i++){const a=i*2.4,r=(.55+.12*(i%3))*s,h=(1.62+.16*(i%3))*s,P=[x+sin(a)*r,h-.22*s,z+cos(a)*r],Q=[x+sin(a)*r*.5,h,z+cos(a)*r*.5],C=[x,1.22*s,z],w=.12*s,ux=cos(a)*w,uz=-sin(a)*w,c=i&1?'#4f9d45':'#6cb457';for(const[A,B,k]of[[C,Q,.35],[Q,P,1]]){const e=B===P?.12:1;g.q([A[0]-ux*k,A[1],A[2]-uz*k],[A[0]+ux*k,A[1],A[2]+uz*k],[B[0]+ux*e,B[1],B[2]+uz*e],[B[0]-ux*e,B[1],B[2]-uz*e],c);g.q([A[0]+ux*k,A[1],A[2]+uz*k],[A[0]-ux*k,A[1],A[2]-uz*k],[B[0]-ux*e,B[1],B[2]-uz*e],[B[0]+ux*e,B[1],B[2]+uz*e],cmul(c,.86))}}R.post(x,z,.34*s,0,1.8)},
// where somebody's hand is right now: s 0 left, 1 right
hand(p,s){Folk.pose(p);const B=Folk.R[s?6:4],x=s?-.29:.29,y=.385,z=.03;return[B[0]*x+B[1]*y+B[2]*z+B[3],B[4]*x+B[5]*y+B[6]*z+B[7]+p.fy,B[8]*x+B[9]*y+B[10]*z+B[11]]},
// walks along a list of places, then tells you
walk(p,dt){const q=p.wp&&p.wp[0];if(!q){p.v=damp(p.v,0,10,dt);if(p.pose==='walk'&&p.v<.12)p.pose='idle';return}const dx=q[0]-p.X,dz=q[1]-p.Z,d=hypot(dx,dz);if(d<.14){p.wp.shift();if(!p.wp.length){const f=p.wf;p.wf=null;if(f)f(p)}return}p.pose='walk';p.v=damp(p.v,p.vw||1.7,7,dt);p.y=turn(p.y,atan2(dx,dz),1-exp(-10*dt));const m=min(d,p.v*dt);p.X+=dx/d*m;p.Z+=dz/d*m;p.ph=(p.ph+p.v*dt/mix(.42+p.v*.34,.7+p.v*.34,smooth(2.1,3.4,p.v))/p.sc)%1},
send(p,L,f){p.wp=L.map(q=>q.slice());p.wf=f}};
