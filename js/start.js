'use strict';
// ------------------------------------------------------------------ where a race begins: a chequered arch over the road, a start line, a price board, tyres and motorbikes, and a marshal you talk to
const Start={L:[],t:0,
P:[{n:'Abang Jep',o:{k:'bapa',tc:'#d8262a',b:'#23262e',s:'#fff6e4',hc:'#17131a',sk:'#c48a5e'},hi:['Race? Ten ringgit. First place takes ninety!','Three riders are waiting for you. Come here!']},
{n:'Kak Lina',o:{k:'pony',tc:'#e8344e',b:'#23262e',hc:'#2a1a14',sk:'#e0ac7c'},hi:['Imbi Loop! Ten ringgit to enter. Are you fast?','Stand in the yellow ring if you want to race!']},
{n:'Uncle Vicky',o:{k:'uncle',tc:'#f2b61c',b:'#23262e',hc:'#d9d9d4',sk:'#8a5636'},hi:['The big one! First place takes two hundred ringgit.','Around the towers and back. Ten ringgit. Come!']}],
who(i){const w=this.L[i];return w&&w.p&&!Me.car&&!World.inside&&hypot(w.p.X-Me.X,w.p.Z-Me.Z)<14?w.p:null},
// ---- the words on the arches and the boards, on one sheet
sheet(){const W=2048,c=cv(W,1024),x=c.getContext('2d'),R=this.R={},uv=(a,b,w,h)=>[(a+1)/W,1-(b+h-1)/1024,(a+w-1)/W,1-(b+1)/1024],chk=(a,b,w,h,n)=>{for(let i=0;i*n<w;i++)for(let j=0;j*n<h;j++){x.fillStyle=(i+j)%2?'#17191e':'#fffaf0';x.fillRect(a+i*n,b+j*n,min(n,w-i*n),min(n,h-j*n))}};
Race.T.forEach((t,i)=>{const y=i*204,h=200;chk(0,y,W,h,50);x.fillStyle='#d8262a';x.fillRect(310,y,W-620,h);x.fillStyle='#ffc93c';x.fillRect(310,y,14,h);x.fillRect(W-324,y,14,h);Street.text(x,t.n.toUpperCase(),W/2,y+84,1300,128,'#ffffff','700 #px Fredoka, Arial');Street.text(x,'RACE START  ·  every night from 8 pm',W/2,y+168,1200,50,'#ffe9b0','600 #px Fredoka, Arial');R['a'+i]=uv(0,y,W,h);
const X=i*560,Y=620,w=540,H1=396;x.fillStyle='#23262e';x.fillRect(X,Y,w,H1);chk(X,Y,w,44,22);Street.text(x,'STREET RACE',X+w/2,Y+92,w-50,70,'#ffc93c','700 #px Fredoka, Arial');Street.text(x,'8 pm to 5 am  ·  RM 10',X+w/2,Y+152,w-50,42,'#ffffff','600 #px Fredoka, Arial');['#ffc93c','#cfd6da','#d9934a'].forEach((k,j)=>{const yy=Y+214+j*64;x.fillStyle=k;x.beginPath();x.arc(X+112,yy,25,0,TAU);x.fill();Street.text(x,''+(j+1),X+112,yy+2,40,36,'#23262e','700 #px Fredoka, Arial');Street.text(x,'RM '+t.p[j],X+w/2+40,yy+2,w-230,48,'#ffffff','700 #px Fredoka, Arial')});R['b'+i]=uv(X,Y,w,H1)});
const t=new THREE.CanvasTexture(c);t.anisotropy=Gfx.ani;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;this.mt=M.sign({uT:u(t)})},
// a chequered flag on a pole; it hangs to the side s
flag(g,x,y,z,s,k=1){g.cyl(x,y,z,.03*k,.026*k,1.7*k,6,'#d8b25a');const n=6,m=4,q=.15*k;for(let i=0;i<n;i++)for(let j=0;j<m;j++){const P=(a,b)=>[x+s*a*q,y+1.62*k-b*q-a*a*.012*k,z+.07*k*sin(a*1.1)],a=P(i,j+1),b=P(i+1,j+1),c=P(i+1,j),d=P(i,j),C=(i+j)%2?'#17191e':'#fffaf0';g.q(a,b,c,d,C,NIGHT);g.q(b,a,d,c,C,NIGHT)}},
tyres(g,x,z,r){for(let i=0;i<4;i++){const y=.0+i*.2,a=r.r(-.04,.04),b=r.r(-.04,.04);g.lathe(x+a,y,z+b,[[.2,.02,.6],[.3,0],[.34,.05],[.34,.15],[.3,.2],[.2,.18]],24,i%2?'#fff6e4':'#d8262a',SOLID,{aob:.7})}},
// street furniture planned here: [size, name]
furn(x,z,r){const S=Street.S;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const t=Street.T.get((floor(x/S)+i)+','+(floor(z/S)+j));if(t)for(const[L,k]of[[t.p,.1],[t.x||[],1]])for(const p of L){const d=World.P[p[0]],q=p[0]==='stop'?2.4:d?max(d[0],d[1]||0):.4;if(hypot(p[1]*k-x,p[2]*k-z)<r+q*.85)return p[0]}}return''},
// nothing in the way here?
ok(x,z,r){return!City.road(x,z)&&!this.furn(x,z,r)&&!City.at(x,z)&&!World.push(x,z,.15,r,2)&&!Nature.T.some(t=>abs(t.x-x)<3&&abs(t.z-z)<3&&hypot(t.x-x,t.z-z)<r+.5)&&!Nature.lamps.some(l=>hypot(l[0]-x,l[1]-z)<r+.35)&&!Cast.L.some(p=>hypot(p.X-x,p.Z-z)<r+.35)},
build(i){const t=Race.T[i],pa=Race.line(i),own='start'+i,w={i,t,x:t.at[0],z:t.at[1]};
// the arch: the first place where a pole fits on both sides
let A=null;for(let s=10;s<34&&!A;s+=.5){const q=pa.at(s),e=Nav.edge(q[0],q[1]);if(!e||abs(e[2])>1.5)continue;const h=e[0].w/2,P=[1,-1].map(d=>{for(const o of[.6,.8,1,1.3,1.6,2]){const x=q[0]+q[3]*(h+o)*d,z=q[1]-q[2]*(h+o)*d;if(this.ok(x,z,.3))return h+o}return 0});if(!P[0]||!P[1]||World.ground(q[0],q[1],12)>.5)continue;let c=0;for(let k=-1;k<=1;k+=.25)if(World.full(q[0]+q[3]*h*k,6.4,q[1]-q[2]*h*k))c=1;if(!c)A={q,h,P}}
const g=new Geo(false,3),s=new Geo(2),d=new Geo(),r=RND(i*7+3);
if(A){const{q,h,P}=A,yw=atan2(q[2],q[3]);w.a=[q[0],q[1],yw];g.at(q[0],0,q[1],yw);s.at(q[0],0,q[1],yw);d.at(q[0],0,q[1],yw);const L=P[0],R=-P[1],Y=5.75,H1=1.5;
for(const x of[L,R]){g.cyl(x,.13,0,.42,.36,.34,16,'#33373d',SOLID,{aob:.7});for(let k=0;k<9;k++)g.cyl(x,.47+k*.6,0,.17,.17,.6,14,k%2?'#fff6e4':'#d8262a',SOLID,{cap:false});g.cyl(x,5.87,0,.17,.17,1.5,14,'#33373d');g.ball(x,7.52,0,.27,.27,.27,12,8,'#ffc93c',GLOW);const p=[q[0]+q[3]*x,q[1]-q[2]*x];World.post(p[0],p[1],.3,0,7,own);this.flag(g,x,7.4,.0,x>0?1:-1,1.15)}
g.box(R+.12,Y,-.14,L-.12,Y+H1,.14,'#33373d',SOLID,{bv:.05});for(const[a,b]of[[Y-.1,Y],[Y+H1,Y+H1+.1]])g.box(R+.1,a,-.2,L-.1,b,.2,'#ffc93c',NIGHT,{skip:'',bv:.03});for(let k=0;k<14;k++)for(const e of[-1,1])g.ball(mix(R+.5,L-.5,k/13),Y-.14,e*.13,.07,.07,.07,7,5,'#fff0b8',GLOW);
for(const e of[1,-1]){const a=R+.16,b=L-.16,z=e*.15;s.pic(...(e>0?[[a,Y+.02,z],[b,Y+.02,z],[b,Y+H1-.02,z],[a,Y+H1-.02,z]]:[[b,Y+.02,z],[a,Y+.02,z],[a,Y+H1-.02,z],[b,Y+H1-.02,z]]),this.R['a'+i],NIGHT)}
// the line on the road
const n=round((h*2-.5)/.55),W=(h*2-.5)/n;for(let a=0;a<n;a++)for(let b=0;b<3;b++){const x=-h+.25+a*W,z=-.8+b*.55;d.q([x,.022,z+.55],[x+W,.022,z+.55],[x+W,.022,z],[x,.022,z],(a+b)%2?'#23262b':'#f4f1e8')}
Gfx.lights.push(w.li=[q[0],q[1],13,.5,.42,.3])}
// beside the ring: a place for each thing along the edge of the pavement
const e=Nav.edge(w.x,w.z),c=e[0].p.at(e[1]),sd=((w.x-c[0])*c[3]-(w.z-c[1])*c[2])>0?1:-1,yo=atan2((c[0]-w.x),(c[1]-w.z)),T=[[w.x,w.z,1.1]],put=(R1,f)=>{for(const o of[.95,1.7,2.5])for(let a=1.6;a<9;a+=.35)for(const m of[1,-1]){const b=e[0].p.at(clamp(e[1]+a*m,0,e[0].p.L)),l=e[0].w/2+o,x=b[0]+b[3]*l*sd,z=b[1]-b[2]*l*sd;if(hypot(x-w.x,z-w.z)<1.1+R1||T.some(q=>hypot(q[0]-x,q[1]-z)<q[2]+R1)||!this.ok(x,z,R1))continue;T.push([x,z,R1]);f(x,z,atan2(-b[3]*sd,b[2]*sd));return true}return false};
put(.42,(x,z,y)=>{w.pp=[x,z,y]});
put(.85,(x,z,y)=>{const h=World.ground(x,z,1);g.at(x,h,z,y);s.at(x,h,z,y);for(const a of[-.72,.72])g.cyl(a,0,-.05,.05,.05,2.25,8,'#d8b25a');g.box(-.86,.78,-.05,.86,2.1,.05,'#33373d',SOLID,{bv:.04});for(const e of[1,-1]){const z=e*.056,a=-.82*e,b=.82*e;s.pic([a,.82,z],[b,.82,z],[b,2.06,z],[a,2.06,z],this.R['b'+i],NIGHT)}World.box(x,z,.86,.12,y,0,2.2,own)});
for(let k=0;k<2;k++){put(.42,(x,z)=>{g.at(x,World.ground(x,z,1),z,0);this.tyres(g,0,0,r);this.flag(g,0,.75,0,k?1:-1,.8);World.post(x,z,.36,0,1.2,own)});put(.95,(x,z,y)=>{const Y=y+(k?.35:-.35);g.at(x,World.ground(x,z,1),z,Y);Props.bike(g,r,{c:['#d8262a','#1f5fb8','#f2b61c'][(i+k)%3]});World.box(x,z,.3,.85,Y,0,1.1,own)})}
g.off();s.off();d.off();for(const[q,m,o]of[[g,M.flat2,{cast:true}],[s,this.mt,{}],[d,M.drape,{cast:false,order:2}]])if(q.n){const k=Gfx.add(q.build(1),m,o);if(q===d){w.ln=k;Gfx.show(k,false)}}return w},
// painted the moment the race starts, gone when it is over
line(){const n=Act.now===Race?Race.i:-1;for(const w of this.L)if(w.ln)Gfx.show(w.ln,w.i===n)},
init(){this.sheet();this.L=Race.T.map((t,i)=>this.build(i));this.cast()},
cast(){this.L.forEach((w,i)=>{if(w.p&&Cast.L.includes(w.p)||!w.pp)return;const P=this.P[i];w.p=Cast.add(Object.assign({X:w.pp[0],Z:w.pp[1],y:w.pp[2],watch:1},P.o));w.p.nm=P.n})},
update(dt){if((this.t-=dt)>0)return;this.t=.4;const on=!World.inside&&!Act.now;for(const w of this.L){const d=hypot(w.x-Me.X,w.z-Me.Z),k='race'+w.i,s=on&&d<130&&Me.H<60;if(s!==!!w.ring){w.ring=s;s?Ring.put(k,w.x,w.z,1.5):Ring.off(k)}if(d>70)w.said=0;if(on&&d<15&&!w.said&&w.p&&Game.state==='play'&&Me.H<3){w.said=1;w.p.wave=1.6;UI.say(w.p,Race.open()?pick(this.P[w.i].hi,random()):'The race starts at eight tonight. Come, you can wait with me!',4)}}}};
Game.when('ready',()=>Start.init());Game.when('begin',()=>{for(const w of Start.L){w.said=0;w.ring=0;Ring.off('race'+w.i)}Start.cast()});Game.when('tick',dt=>{Start.line();if(dt)Median.rustle(dt);if(dt&&Game.state==='play')Start.update(dt)});
