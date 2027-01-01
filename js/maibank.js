'use strict';
// ------------------------------------------------------------------ Maibank: the yellow bank with a tiger that looks straight at you
const Mai={BG:'#ffc91f',INK:'#17171a',
is:n=>/^Maibank/.test(n||''),
// the tiger, seen from the front: one dark shape with the face left open. a,b the middle, s half the height
tiger(x,a,b,s,ink=this.INK,bg=this.BG){x.save();x.translate(a,b);x.scale(s,s);x.lineJoin=x.lineCap='round';
const two=f=>{f();x.save();x.scale(-1,1);f();x.restore()},shape=(c,...p)=>{x.fillStyle=c;x.beginPath();x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=4)x.quadraticCurveTo(p[i],p[i+1],p[i+2],p[i+3]);x.closePath();x.fill()};
// ears, head, fur on the cheeks
two(()=>{x.fillStyle=ink;x.beginPath();x.ellipse(.64,-.66,.3,.32,.35,0,TAU);x.fill();shape(ink,-.02,-.84,.5,-.86,.78,-.45,.93,-.2,.9,.08,1.0,.14,1.03,.27,.9,.27,.84,.36,.95,.44,.95,.56,.8,.54,.72,.62,.74,.74,.7,.84,.56,.78,.44,.8,.3,.97,.12,.98,.05,.985,-.02,.98)});
two(()=>{
x.fillStyle=bg;x.beginPath();x.ellipse(.65,-.68,.145,.17,.35,0,TAU);x.fill();
// eyes
shape(bg,.17,.02,.3,-.2,.58,-.2,.56,.05,.36,.08,.24,.08,.17,.02);x.fillStyle=ink;x.beginPath();x.ellipse(.38,-.05,.062,.075,0,0,TAU);x.fill();
// marks over the eyes and on the forehead
shape(bg,.13,-.28,.32,-.44,.6,-.36,.38,-.33,.13,-.28);shape(bg,.08,-.48,.26,-.62,.46,-.56,.26,-.53,.08,-.48);
// stripes on the cheeks
shape(bg,.92,-.02,.72,-.04,.62,.1,.76,.05,.92,.07);shape(bg,.95,.21,.72,.16,.6,.29,.76,.24,.93,.27);shape(bg,.87,.47,.7,.38,.57,.47,.7,.46,.84,.53)});
// the mark in the middle of the forehead, the long nose, the mouth
shape(bg,0,-.8,.055,-.6,0,-.4,-.055,-.6,0,-.8);
two(()=>{shape(bg,0,-.24,.1,-.2,.09,.1,.09,.2,.14,.27,.0,.3,0,.3);shape(bg,0,.42,.2,.34,.4,.42,.56,.56,.42,.7,.26,.8,.0,.76,0,.76,0,.6)});
x.fillStyle=ink;x.beginPath();x.moveTo(-.19,.27);x.quadraticCurveTo(0,.21,.19,.27);x.quadraticCurveTo(.17,.41,0,.47);x.quadraticCurveTo(-.17,.41,-.19,.27);x.fill();
x.strokeStyle=ink;x.lineWidth=.05;x.beginPath();x.moveTo(0,.44);x.lineTo(0,.56);x.moveTo(-.25,.6);x.quadraticCurveTo(-.08,.68,0,.56);x.quadraticCurveTo(.08,.68,.25,.6);x.stroke();
two(()=>{x.fillStyle=ink;for(const[p,q]of[[.27,.48],[.36,.54],[.28,.56]]){x.beginPath();x.arc(p,q,.018,0,TAU);x.fill()}});x.restore()}};
Object.assign(Mai,{
// ---- the colours of the banks. Only Maibank is yellow
C:{'SIMBA Bank':['#a3191f','#ffffff'],'YOB Bank':['#123a86','#ffffff'],'Publik Bang':['#d2232c','#ffffff'],'HSBZ':['#f6f4ee','#c8102e'],'RHP Bank':['#1667a8','#ffffff'],'Hong Leng Bank':['#173f73','#ffffff'],'EmBank':['#c1272d','#ffffff'],'Bank Muamalad':['#5d2a6b','#ffffff'],'Bank Bembangunan Malaysia':['#2b3f8f','#ffffff'],'ZME Bank':['#d8701c','#ffffff']},
sty(n){return this.is(n)?[this.BG,this.INK]:this.C[n]||[['#0f6b4f','#ffe27a'],['#b8141c','#ffffff'],['#143a8c','#ffffff']][(n||'').length%3]},
// the name with the tiger next to it. a,b,w,h the board
F:'700 #px Fredoka,"Trebuchet MS",Arial',
name(x,n,a,b,w,h,bg,fg,small){if(!this.is(n)){Street.text(x,small?n.toUpperCase():n,a+w/2,b+h*.54,w*.95,h*(small?.8:.7),fg,this.F);return}let f=h*.8;x.font=this.F.replace('#',f);let t=x.measureText('Maibank').width,k=h*.92,all=k+h*.16+t;const z=min(1,w*.94/all);f*=z;t*=z;k*=z;all*=z;const l=a+(w-all)/2;this.tiger(x,l+k*.53,b+h/2,k*.5,fg,bg);x.font=this.F.replace('#',f);x.textAlign='left';x.textBaseline='middle';x.fillStyle=fg;x.fillText('Maibank',l+all-t,b+h*.54)},
// the board over the door and the sign that hangs over the street
board(x,q,r){const[X,Y,w,h]=r,[bg,fg]=q.sty;x.save();x.beginPath();x.rect(X,Y,w,h);x.clip();x.fillStyle=bg;x.fillRect(X,Y,w,h);x.fillStyle=fg;x.fillRect(X,Y+h*.93,w,h*.07);this.name(x,q.name,X+h*.12,Y+h*.05,w-h*.24,h*.86,bg,fg);x.restore()},
vert(x,q,r){const[X,Y,w,h]=r,[bg,fg]=q.sty;x.fillStyle=bg;x.fillRect(X,Y,w,h);x.fillStyle=fg;x.fillRect(X,Y+h-w*.12,w,w*.12);this.tiger(x,X+w/2,Y+w*.58,w*.42,fg,bg);x.save();x.translate(X+w/2,Y+w*1.12+(h-w*1.3)/2);x.rotate(PI/2);Street.text(x,'Maibank',0,0,(h-w*1.3)*.94,w*.62,fg,this.F);x.restore()},
// a round badge
disc(x,a,b,r){x.fillStyle=this.BG;x.beginPath();x.arc(a,b,r,0,TAU);x.fill();x.strokeStyle=this.INK;x.lineWidth=r*.06;x.beginPath();x.arc(a,b,r*.93,0,TAU);x.stroke();this.tiger(x,a,b-r*.02,r*.68)}});
// ------------------------------------------------------------------ cash machines: in the street, in malls, in stations, at some shops. Take out, put in, send
const Atm={L:[],G:new Map(),n:0,
// ---- the machine: it stands on the ground and looks towards z. sty two colours, nm whose machine, pic(w,h,draw,px) gives a place on a sign sheet, q the pen for signs
draw(g,q,pic,sty,nm,back){const[bg,fg]=sty,B=(a,b,c,d,e,f,k,m=SOLID,bv=.012)=>g.box(a,b,c,d,e,f,k,m,{skip:'',bv});
g.box(-.47,0,-.3,.47,.1,.24,'#2b2f34',SOLID,{skip:'b',bv:.01});g.box(-.45,.1,-.3,.45,.84,.18,bg,SOLID,{aob:.75,bv:.02});B(-.45,.36,.175,.45,.46,.19,fg,SOLID,0);B(-.45,.84,-.3,.45,1.74,-.04,'#e6eaec',SOLID,0);for(const s of[-1,1])B(min(s*.44,s*.51),.62,-.3,max(s*.44,s*.51),2.0,.24,bg,SOLID,.025);
B(-.43,.8,-.05,.43,.87,.25,'#aab3b8');for(let i=0;i<4;i++)for(let j=0;j<3;j++)g.box(-.1+j*.068,.87,.17-i*.05,-.05+j*.068,.884,.205-i*.05,i===3&&j!==1?(j?'#3f9f5a':'#c8443a'):'#5a6268',SOLID,{skip:'b',bv:0});
B(-.33,1.06,-.045,.33,1.56,-.02,'#23272c',SOLID,.01);B(-.2,.93,-.045,.2,1.0,-.012,'#9aa4a9',SOLID,.006);B(-.17,.952,-.014,.17,.975,-.008,'#15171a',SOLID,0);B(.24,.93,-.045,.37,1.0,-.005,'#2c3136',SOLID,.006);B(.265,.958,-.006,.345,.97,.0,'#5cf08a',GLOW,0);
B(-.52,1.72,-.31,.52,2.14,.3,fg,SOLID,.03);
const M=Mai.is(nm);let r=pic(.56,.42,(x,a,b,w,h)=>{x.fillStyle=M?'#fff3c4':'#e7f1fb';x.fillRect(a,b,w,h);x.fillStyle=bg;x.fillRect(a,b,w,h*.24);if(M)Mai.tiger(x,a+w*.12,b+h*.12,h*.1,fg,bg);Street.text(x,M?'Maibank':nm,a+w*(M?.45:.5),b+h*.13,w*(M?.5:.9),h*.17,fg,Mai.F);x.fillStyle=M?Mai.INK:bg;for(let i=0;i<4;i++)x.fillRect(a+(i&1?w*.53:w*.05),b+h*(i>1?.68:.4),w*.42,h*.22);['CASH OUT','CASH IN','SEND','BALANCE'].forEach((t,i)=>Street.text(x,t,a+(i&1?w*.74:w*.26),b+h*(i>1?.795:.515),w*.36,h*.12,M?Mai.BG:'#ffffff',Mai.F))},190);
q.pic([-.28,1.1,-.01],[.28,1.1,-.01],[.28,1.52,-.01],[-.28,1.52,-.01],r,GLOW,[225,225,225]);
r=pic(.98,.34,(x,a,b,w,h)=>{x.fillStyle=bg;x.fillRect(a,b,w,h);if(M)Mai.tiger(x,a+h*.62,b+h*.5,h*.44,fg,bg);else Street.icon(x,'bank',a+h*.62,b+h*.5,h*.4,fg);Street.text(x,'ATM',a+h*1.15+(w-h*1.25)/2,b+h*.54,w-h*1.4,h*.86,fg,Mai.F)},150);q.pic([-.49,1.76,.31],[.49,1.76,.31],[.49,2.1,.31],[-.49,2.1,.31],r,NIGHT);
if(back){g.box(-.45,.84,-.31,.45,1.74,-.295,bg,SOLID,{skip:'',bv:0});r=pic(.84,1.36,(x,a,b,w,h)=>{x.fillStyle=bg;x.fillRect(a,b,w,h);if(M)Mai.tiger(x,a+w/2,b+h*.36,w*.42,fg,bg);else Street.icon(x,'bank',a+w/2,b+h*.36,w*.36,fg);Street.text(x,nm,a+w/2,b+h*.76,w*.9,h*.13,fg,Mai.F);Street.text(x,'cash machine',a+w/2,b+h*.88,w*.7,h*.07,fg,'600 #px Fredoka,Arial')},90);q.pic([.42,.3,-.32],[-.42,.3,-.32],[-.42,1.66,-.32],[.42,1.66,-.32],r,SOLID)}},
// one inside a room
room(R,x,z,yaw,sty=[Mai.BG,Mai.INK],nm='Maibank',back,y=0){R.g.at(R.x+x,y,R.z+z,yaw);R.s.g.at(R.x+x,y,R.z+z,yaw);this.draw(R.g,R.s.g,(w,h,f,px)=>R.s.uv(R.s.txt(w,h,null,f,px)),sty,nm,back);R.g.at(R.x,0,R.z);R.s.g.at(R.x,0,R.z);R.solid(x-sin(yaw)*.03,z-cos(yaw)*.03,.5,.29,y,y+2.2,{yaw});const s=R.spot({lx:x+sin(yaw)*.82,lz:z+cos(yaw)*.82,r:.8,t:'Use the cash machine',go:()=>this.use(nm,sty,yaw)});if(y)s.y=y;return s},
off1:u=>{const lw=u.ga&&u.gz?hypot(u.ga[0]-u.gz[0],u.ga[1]-u.gz[1]):u.L;return u.at*(lw/2-.66)},
IN:{eks:[[10.6,43.66,PI],[11.8,43.66,PI]],pav:[[6.72,24.9,-PI/2,5.6],[-6.72,24.9,PI/2,5.6]],suria:[[5.72,19.3,-PI/2,5.6],[-5.72,19.3,PI/2,5.6]],pasar:[[10.4,29.66,PI]],times:[[6.72,47.4,-PI/2,5.6],[-6.72,47.4,PI/2,5.6]],kosmik:[[-10,41.62,PI],[-11.3,41.62,PI]],lrt:[[0,3.9,PI,1.1,1]],mrt:[[0,5.52,PI,1.1,1]]},
inside(R){for(const[x,z,y,h,b]of this.IN[R.id]||[])this.room(R,x,z,y,undefined,undefined,b,h||0)},
// ---- where they stand in the street
add(x,z,yaw,nm,sty,back,u){const o={x,z,yaw,nm,sty,back,u,fx:x+sin(yaw)*.85,fz:z+cos(yaw)*.85};this.L.push(o);const k=floor(x/40)*4096+floor(z/40);let l=this.G.get(k);if(!l)this.G.set(k,l=[]);l.push(o);const q=Street.key(x,z);let t=Street.T.get(q);if(!t)Street.T.set(q,t={k:q,u:[],p:[]});(t.x=t.x||[]).push(['atm',x,z,yaw,o]);
// nothing else may stand in front of it
const X=x+sin(yaw)*1.1,Z=z+cos(yaw)*1.1,c=q.split(',').map(Number);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const n=Street.T.get((c[0]+i)+','+(c[1]+j));if(n&&n.x)n.x=n.x.filter(m=>m[0]==='atm'||hypot(m[1]-X,m[2]-Z)>1.75)}return o},
ok(x,z,r=.5){if(!Street.free(x,z,r)||City.wet(x,z))return false;const t=Street.T.get(Street.key(x,z));return!t||!t.p||!t.p.some(p=>p[0]!=='atm'&&hypot(p[1]/10-x,p[2]/10-z)<.75)},
// next to a shop door: which side has room. m the middle of the door, dw half its width
beside(u,m=0,dw=0,nm,sty){const lw=u.ga&&u.gz?hypot(u.ga[0]-u.gz[0],u.ga[1]-u.gz[1]):u.L,a=lw/2-.66;if(a<.5)return 0;for(const s of H(u.id,9)<.5?[1,-1]:[-1,1]){if(dw&&abs(s*a-m)<dw+.75)continue;const at=z=>[u.m[0]+u.ux*s*a+u.nx*z,u.m[1]+u.uz*s*a+u.nz*z],p=at(.36),q=at(1.2);if(!this.ok(...p,.35)||!this.ok(...q,.35))continue;this.add(...p,atan2(u.nx,u.nz),nm,sty,0,u);u.at=s;return s}return 0},
// a free place near a point, back to back with nothing: it looks at the point
near(x,z,r0,r1,nm='Maibank',sty=[Mai.BG,Mai.INK]){for(let r=r0;r<=r1;r+=.5)for(let i=0;i<14;i++){const a=i*TAU/14+r,X=x+sin(a)*r,Z=z+cos(a)*r;let ok=1;for(const[p,q]of[[0,0],[.9,0],[1.8,0],[-.8,0],[0,.8],[0,-.8]]){const yw=a+PI,c=cos(yw),s=sin(yw);if(!this.ok(X+s*p+c*q,Z+c*p-s*q,.45)||World.push(X+s*p+c*q,Z+c*p-s*q,.3,.2,1.5)){ok=0;break}}if(ok)return this.add(X,Z,a+PI,nm,sty,1)}return null},
// the ones that really stand there come first: against the wall behind them, looking the way that is open
real(){let n=0;for(const t of Street.T.values())if(t.p&&t.p.some(p=>p[0]==='atm')){const L=t.p.filter(p=>p[0]==='atm');t.p=t.p.filter(p=>p[0]!=='atm');for(const p of L){const x=p[1]/10,z=p[2]/10;let b=null,bs=1e9;for(let i=0;i<16;i++){const y=p[3]/100+i*PI/8,s=sin(y),c=cos(y);for(let d=-3;d<=3;d+=.1){if(!City.at(x+s*(d-.5),z+c*(d-.5))||City.at(x+s*(d-.32),z+c*(d-.32))||City.at(x+s*(d-.32)+c*.5,z+c*(d-.32)-s*.5)||City.at(x+s*(d-.32)-c*.5,z+c*(d-.32)+s*.5))continue;let ok=1;for(const[e,a]of[[0,0],[.9,0],[1.7,0],[.6,.5],[.6,-.5]])if(!this.ok(x+s*(d+e)+c*a,z+c*(d+e)-s*a,.25)||World.push(x+s*(d+e)+c*a,z+c*(d+e)-s*a,.22,.2,1.4))ok=0;const v=abs(d)+min(i,16-i)*.12;if(ok&&v<bs){bs=v;b=[x+s*d,z+c*d,y]}}}if(b&&!this.by(b[0],b[1],8)){this.add(...b,'Maibank',[Mai.BG,Mai.INK],0);n++}}}return n},
by(x,z,r){return this.L.some(o=>hypot(o.x-x,o.z-z)<r)},
place(){for(const s of[-1,1]){const h=Mai.hall;this.add(h.m[0]+h.nx*.36+h.ux*3*s,h.m[1]+h.nz*.36+h.uz*3*s,atan2(h.nx,h.nz),'Maibank',h.sty,0)}const c={real:this.real(),bank:0,shop:0,stop:0};for(const u of City.units){if(!u.m||u.shut||u.cw||this.by(u.m[0],u.m[1],u.cat==='bank'?6:22))continue;if(Doors.kind(u)==='bank'){const lw=u.ga&&u.gz?hypot(u.ga[0]-u.gz[0],u.ga[1]-u.gz[1]):u.L;if(lw>=5.1&&this.beside(u,0,0,u.name,u.sty))c.bank++}else if(/^(7-Sebelas|KakaK|FamiliMat|88 Speedy|CiYu|yourNEWS)/.test(u.name||'')&&H(u.id,41)<.62){const p=Walk.plan(u);if(p&&this.beside(u,p.dx,p.dw/2,'Maibank',[Mai.BG,Mai.INK]))c.shop++}}
for(const l of[Rail,...Line.L])for(const S of l.st||[]){const f=(S.up||[])[0];if(f&&this.near(f[1][0]+f[2]*2,f[1][2]+f[3]*2,2.6,9))c.stop++}for(const s of Under.S)if(s.out&&this.near(s.out[0],s.out[1],2.8,8))c.stop++;for(const s of Mrt.S)if(s.out){const[x,z,y]=s.out,q=[-5.4,5.4].some(d=>this.near(x+cos(y)*d-sin(y)*.8,z-sin(y)*d-cos(y)*.8,0,2));if(q)c.stop++}this.n=this.L.length;return this.c=c},
// ---- standing in front of one
at(x,z){let b=null,bd=.75;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const o of this.G.get((floor(x/40)+i)*4096+floor(z/40)+j)||[]){const d=hypot(o.fx-x,o.fz-z);if(d<bd){bd=d;b=o}}return b&&{d:bd*.8,t:'Use the cash machine',go:()=>this.use(b.nm,b.sty,b.yaw)}},
// the nearest one, for the phone
find(){let b=null,bd=1e9;const X=World.inside?World.room.out[0]:Me.X,Z=World.inside?World.room.out[1]:Me.Z;for(const o of this.L){const d=hypot(o.x-X,o.z-Z);if(d<bd){bd=d;b=o}}return b&&[b,bd]},
// ---- the screen
use(nm,sty,yaw){this.ph=0;this.nm=nm;this.sy=sty;Me.p.v=0;Me.p.y=yaw+PI;Me.cy=yaw+PI;Sound.beep();if(!Bank.o)this.join();else this.main()},
head(){const w=430,h=74,c=cv(w*2,h*2),x=c.getContext('2d');x.scale(2,2);const[bg,fg]=this.sy;x.fillStyle=bg;x.beginPath();x.roundRect(0,0,w,h,16);x.fill();Mai.name(x,this.nm,14,6,w-28,h-12,bg,fg);c.style.cssText='width:100%;display:block;border-radius:16px;margin-bottom:4px';return c},
show(o){Game.go('menu');UI.menu(Object.assign({cls:'atm'},o));const m=$('#scr .menu');m.prepend(this.head());if(Bank.o)m.append(this.sum())},
// the same on the phone
top(){const h=$('#scr .menu h2');if(Bank.o&&h)h.after(this.sum())},
// the amount in the account, big, and the cash next to it
sum(){const L=Bank.h.filter(h=>h[1]==='Interest'&&Sky.day-h[0]<1),g=L.reduce((a,h)=>a+h[2],0);return el('div',{class:'bal'},el('small',{},'IN YOUR ACCOUNT'),el('b',{},'RM '+RMS(Bank.b)),el('div',{},el('i',{html:'Cash with you <em>RM '+RMS(Game.money)+'</em>'}),...(g>0?[el('i',{html:'Today’s interest <em>+ RM '+RMS(g)+'</em>'})]:[])))},
ph:0,box(o,back){if(this.ph){Game.go('phone');UI.menu(Object.assign({cls:'msg'},o,{back}));this.top()}else this.show(Object.assign(o,{back}))},
join(){this.show({title:'Welcome',note:'You need a savings account to use the machine. It is free, it works at every bank, and your money grows 1% a day.',items:[{t:'Open a free account',go:()=>{Bank.open();this.main()}},{t:'Not now',go:()=>UI.play()}],back:()=>UI.play()})},
main(i=0){this.show({title:'What would you like to do?',i,note:Bank.note(),items:[{t:'Take money out',go:()=>this.cash(-1)},{t:'Put money in',go:()=>this.cash(1)},{t:'Send money to someone',go:()=>Pals.pick(()=>this.main(2))},{t:'Last payments',go:()=>this.last()},{t:'Take your card',go:()=>this.off()}],back:()=>this.off()})},
off(){Sound.beep();UI.play()},
cash(s,i=0){const have=()=>s>0?Game.money:Bank.b,go=n=>()=>{const v=n?n:round(have()*100)/100;if(v<=0||v>have()+1e-6){UI.toast(s>0?'You do not have that much with you':'There is not that much in your account');Sound.nay();return}Bank.move(v*s,s>0?'Put in':'Taken out');this.whirr(s);UI.toast(s>0?'RM '+RMS(v)+' is in your account':'Take your cash: RM '+RMS(v));this.cash(s,UI.nav.i)};
this.show({title:s>0?'Put money in':'Take money out',i,note:Bank.note(),items:[...[10,20,50,100,200,500].filter(n=>n<200||have()>=n).map(n=>({t:'RM '+n,go:go(n)})),{t:'Everything',v:()=>'RM '+RMS(have()),go:go(0)},{t:'Back',go:()=>this.main(s>0?1:0)}],back:()=>this.main(s>0?1:0)})},
last(){const L=Bank.h.slice().reverse();this.show({title:'Last payments',note:L.length?'':'Nothing yet.',items:[...L.slice(0,8).map(h=>({t:h[1],v:()=>'Day '+h[0]+' · '+(h[2]<0?'− ':'+ ')+'RM '+RMS(abs(h[2])),go:()=>{}})),{t:'Back',go:()=>this.main(3)}],back:()=>this.main(3)})},
// the sound of notes being counted
whirr(s){for(let i=0;i<9;i++)Sound.hiss(.035,'bandpass',s>0?2600-i*60:2100+i*60,1.4,.09,.12+i*.055);setTimeout(()=>Sound.coin(),620)}};
Props.atm=function(g,o){const t=Street.cur,d=Street.pen;if(!d)return;d.s.at(...d.at);Atm.draw(g,d.s,(w,h,f,px)=>{const r=d.slot(w,h,px/60);if(!r)return[0,0,0,0];d.x.save();d.x.beginPath();d.x.rect(...r);d.x.clip();f(d.x,...r);d.x.restore();return d.uv(r)},o.sty,o.nm,o.back)};
World.P.atm=[.5,.29,2.2];
Spots.F.push((x,z,h,foot)=>foot&&!World.inside&&Atm.n?Atm.at(x,z):null);
// ------------------------------------------------------------------ the Maibank tower on Jalan Tun Perak: two white blocks pushed into each other, dark slits, skirts at the foot, two roofs that slope away from each other
Object.assign(Mai,{K:null,
C1:[[-1299.2,-86.7],[-1270.3,-59],[-1298.1,-30],[-1327.2,-57.5]],A1:[[-1278.7,-87.1],[-1249.5,-59.3],[-1277.8,-30],[-1307,-57.8]],// north, east, south, west corner
before(){City.d.b.forEach((b,i)=>{if(b[3]!=='Dun Perak Tower')return;b[3]='Maibank Tower';if(b[1]<40||b[1]>2000)City.skip.add(i)})},
tower(){const cx=-1288.5,cz=-58.4,F=City.flat(cx,cz),W=City.wall(cx,cz),w='#efede4',w2='#dcd9cd',LO=200,HI=244,O=12,Y1=52,Y2=60,Y3=150,Y4=156,{C1:C,A1:A}=this;F.bv=0;F.X=null;W.X=null;
const mixp=(p,q,t)=>[mix(p[0],q[0],t),mix(p[1],q[1],t),mix(p[2],q[2],t)],nrm=(a,b,d)=>{const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=hypot(...n);return n.map(t=>t/l)};
// a slope or a wall with dark slits between white ribs: corners at the bottom left, bottom right, top right, top left
const ribs=(a,b,c,d,fl,seed,N=12)=>{const n=nrm(a,b,d),dp=.95,P=(u,v,o=0)=>{const p=mixp(mixp(a,b,u),mixp(d,c,u),v);return[p[0]-n[0]*o,p[1]-n[1]*o,p[2]-n[2]*o]},L=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),h=hypot(d[0]-a[0],d[1]-a[1],d[2]-a[2]);W.wq(P(0,0,dp),P(1,0,dp),P(1,1,dp),P(0,1,dp),n,0,N,0,max(1,round(h/fl)),'#42505b','curtain',seed,{f:1,aob:.9});
for(let i=0;i<=N;i++){const hw=(i%N?.62:1.15)/L,u0=max(0,i/N-hw),u1=min(1,i/N+hw);F.q(P(u0,0),P(u1,0),P(u1,1),P(u0,1),w,FLOOD);if(i)F.q(P(u0,0,dp),P(u0,0),P(u0,1),P(u0,1,dp),w2,SOLID,.8);if(i<N)F.q(P(u1,0),P(u1,0,dp),P(u1,1,dp),P(u1,1),w2,SOLID,.8)}};
const V=(p,y)=>[p[0],y,p[1]],out=(p,q,o)=>{const l=hypot(q[0]-p[0],q[1]-p[1]);return[-(q[1]-p[1])/l*o,(q[0]-p[0])/l*o]};
// a face with slits: left and right corner, how high it is at both, and at which end the skirt goes round the corner
const face=(L,R,hl,hr,el,er,seed)=>{const n=out(L,R,1),dx=[(R[0]-L[0]),(R[1]-L[1])],ln=hypot(...dx),ux=dx.map(t=>t/ln),B0=[L[0]+n[0]*O-ux[0]*el,L[1]+n[1]*O-ux[1]*el],B1=[R[0]+n[0]*O+ux[0]*er,R[1]+n[1]*O+ux[1]*er];
ribs(V(B0,-.05),V(B1,-.05),V(R,Y1),V(L,Y1),4,seed);ribs(V(L,Y2),V(R,Y2),V(R,Y3),V(L,Y3),4,seed+1);ribs(V(L,Y4),V(R,Y4),V(R,hr),V(L,hl),4,seed+2);
for(const[p,q]of[[L,B0],[R,B1]])if(p===L?!el:!er){const t=[V(q,-.05),V(p,-.05),V(p,Y1)];F.tri(...t,w,FLOOD);F.tri(t[0],t[2],t[1],w,FLOOD)}
// the two belts with a zigzag
const at=(u,y,o=0)=>[L[0]+dx[0]*u+n[0]*o,y,L[1]+dx[1]*u+n[1]*o],belt=(y0,y1,o)=>F.q(at(0,y0,o),at(1,y0,o),at(1,y1,o),at(0,y1,o),w,FLOOD);for(const[a,b]of[[Y1,Y2],[Y3,Y4]]){F.q(at(0,a,-.7),at(1,a,-.7),at(1,b,-.7),at(0,b,-.7),'#46545d',SOLID);const e=(b-a)*.16;belt(a,a+e,.12);belt(b-e,b,.12);for(const s of[a+e,b])F.q(at(0,s===b?b-e:s,s===b?-.7:.12),at(1,s===b?b-e:s,s===b?-.7:.12),at(1,s===b?b-e:s,s===b?.12:-.7),at(0,s===b?b-e:s,s===b?.12:-.7),w2,SOLID,.75);const Z=12;for(let i=0;i<Z;i++){F.bar(at(i/Z,a+e,-.2),at((i+.5)/Z,b-e,-.2),.42,4,w,FLOOD);F.bar(at((i+.5)/Z,b-e,-.2),at((i+1)/Z,a+e,-.2),.42,4,w,FLOOD)}}
// the white edge under the roof
F.q(at(0,hl-2.4,.14),at(1,hr-2.4,.14),at(1,hr+.5,.14),at(0,hl+.5,.14),w,FLOOD)};
const blank=(L,R,hl,hr)=>{F.q(V(L,-.05),V(R,-.05),V(R,hr+.5),V(L,hl+.5),w,FLOOD,.8,1)};
const[CN,CE,CS,CW]=C,[AN,AE,AS,AW]=A;face(CW,CS,LO,HI,O,0,11);face(CN,CW,LO,LO,0,O,23);face(AE,AN,LO,HI,O,0,37);face(AS,AE,LO,LO,0,O,51);blank(CS,CE,HI,HI);blank(CE,CN,HI,LO);blank(AN,AW,HI,HI);blank(AW,AS,HI,LO);
// the roofs: slits run up the slope
ribs(V(CW,LO),V(CN,LO),V(CE,HI),V(CS,HI),4,61);ribs(V(AE,LO),V(AS,LO),V(AW,HI),V(AN,HI),4,67);
// what stands between the two slopes
const nN=[-1288.8,-76.7],nS=[-1288.5,-40.1],M=inset([nN,AW,nS,CE],.5)||[nN,AW,nS,CE];if(area2(M)<0)M.reverse();F.skirt(M,212,HI-1.2,w,FLOOD);F.face(M,HI-1.2,'#c9c6ba');
// the glass strip in both corners
for(const[c,p,q]of[[nS,CS,AS],[nN,AN,CN]]){const d=(e,o)=>{const l=hypot(e[0]-c[0],e[1]-c[1]);return[c[0]+(e[0]-c[0])/l*o,c[1]+(e[1]-c[1])/l*o]},a=d(p,4.6),b=d(q,4.6),n=out(a,b,1);W.wq(V(a,46),V(b,46),V(b,197),V(a,197),[n[0],0,n[1]],0,2,0,38,'#8a7a58','curtain',5,{f:1,aob:1});for(const e of[a,b])F.bar([e[0]+n[0]*.1,45,e[1]+n[1]*.1],[e[0]+n[0]*.1,198,e[1]+n[1]*.1],.4,6,'#6b5a3c');for(const y of[45,198]){F.q(V(a,y),V(b,y),[c[0],y,c[1]],[c[0],y,c[1]],'#6b5a3c');F.q(V(b,y),V(a,y),[c[0],y,c[1]],[c[0],y,c[1]],'#6b5a3c')}}
// the red roofs over the two halls
for(const[P,y,h]of[[[[-1290.4,-141.3],[-1257.1,-110.2],nN,[-1321.8,-108.2]],14,11],[[nS,[-1273.2,-25.7],[-1287.4,-10.6],[-1302.6,-25.2]],10.5,6.5]]){const m=[0,0];for(const p of P){m[0]+=p[0]/4;m[1]+=p[1]/4}const Q=P.map(p=>[m[0]+(p[0]-m[0])*1.05,m[1]+(p[1]-m[1])*1.05]);for(let i=0;i<4;i++){const a=Q[i],b=Q[(i+1)%4],s=(b[0]-a[0])*(m[1]-a[1])-(b[1]-a[1])*(m[0]-a[0])<0,[p,q]=s?[b,a]:[a,b];F.tri(V(q,y+.3),V(p,y+.3),[m[0],y+h,m[1]],'#a8492f');F.tri(V(p,y+.28),V(q,y+.28),[m[0],y+.1,m[1]],'#7a3a28');F.bar(V(a,y+.35),[m[0],y+h+.1,m[1]],.28,6,'#8f3b26')}F.ball(m[0],y+h+.4,m[1],.7,.9,.7,8,6,'#e8c05a')}
// the yellow sign on both sides, with the tiger
this.S=1024;const K=this.K=Object.create(Marks);K.S=1024;K.sh=null;const r=K.txt(36,7.2,null,(x,a,b,ww,h)=>{x.fillStyle=this.BG;x.fillRect(a,b,ww,h);this.name(x,'Maibank',a,b+h*.04,ww,h*.92,this.BG,this.INK)},22),U0=K.uv(r);for(const[a,b]of[[CS,CE],[AN,AW]]){const n=out(a,b,1),x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,yaw=atan2(n[0],n[1]);F.at(x,0,z,yaw);F.box(-18.6,230.6,.05,18.6,238.6,.9,this.INK,SOLID,{skip:'',bv:.12});F.box(5,240,.05,17,241.8,.4,'#4a5860',SOLID,{skip:'',bv:0});F.off();K.g.at(x,0,z,yaw);K.g.pic([-18,231,1.0],[18,231,1.0],[18,238.2,1.0],[-18,238.2,1.0],U0,NIGHT);K.g.off()}
F.X=null;
// the front hall: a door into the bank, with a name board and two machines
{const x=-1278.2,z=-12.5,s=.7223,c=.6916,yaw=atan2(s,c),u=this.hall={name:'Maibank',cat:'bank',dk:'bank',gk:'',sty:[this.BG,this.INK],id:2508*61,m:[x,z],o:[x,z,s,c],nx:s,nz:c,ux:c,uz:-s,L:5,shut:false};F.at(x+s*.05,0,z+c*.05,yaw);F.bv=.03;F.box(-3.1,3.15,-.1,3.1,4.5,.35,this.INK,SOLID,{skip:''});F.box(-3.4,2.95,-.1,3.4,3.15,1.5,'#dcd9cd',SOLID,{skip:''});F.off();const r=K.txt(6,1.2,null,(x,a,b,ww,h)=>{x.fillStyle=this.BG;x.fillRect(a,b,ww,h);this.name(x,'Maibank',a,b+h*.04,ww,h*.92,this.BG,this.INK)},64);K.g.at(x+s*.05,0,z+c*.05,yaw);K.g.pic([-3,3.22,.37],[3,3.22,.37],[3,4.42,.37],[-3,4.42,.37],K.uv(r),NIGHT);K.g.off();Gate.add({x:x+s*.08,z:z+c*.08,yaw,w:3.9,h:2.7,k:'bank',n:'Maibank',go:()=>Doors.enter(u)})}
F.X=null;Places.add('Maibank Tower',-1288,-18,{big:1})},
flush(){Marks.flush.call(this.K)}});
