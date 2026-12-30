'use strict';
// ------------------------------------------------------------------ the family business: stalls with Mak Timah’s name all over the city, what they earn every day, and how to make them earn more
const Boss={
// n name, x z where, y the way it looks, h floor, b takings a day, p what it costs to open it by yourself
PL:{alor:{n:'Jalan Alor',b:60},
pasar:{n:'Pasar Seni',b:130,x:-1796.53,z:50.3,y:3.142,p:1500},
park:{n:'KLCC Park',b:150,x:296.48,z:-992.01,y:1.571,p:1800},
chow:{n:'Kampung Baru',b:140,x:-958,z:-1501.5,y:4.712,p:1600},
roof:{n:'The Eksceng roof',b:240,x:637.18,z:471.07,y:.785,h:17.53},
india:{n:'Masjid India',b:220,x:-1711.98,z:-376,y:2.356},
merd:{n:'Merdeka Square',b:280,x:-1942.5,z:-310,y:3.142,p:4000},
kitchen:{n:'Mak Timah’s Kitchen',b:900}},
// who can run a stall: look, how good they are, what they say
MAN:{mak:{n:'Mak Timah'},
kit:{n:'Kit',o:{k:'tee',tc:'#2d8fd0',b:'#2b2f36',hc:'#17131a',sk:'#f0c8a0'},f:1.1,s:['I cook the way I dance. Front legs first.','A man asked for ketchup. I closed my eyes until he left.','Fast hands, small mistakes. Mostly small.']},
sock:{n:'Sock Seller',o:{k:'gal',tc:'#ffc93c',b:'#2c3a55',sk:'#c48a5e'},f:1.2,s:['Nasi lemak, nasi lemak! Three packets, no socks!','I can sell anything. Rice is easier than socks. Rice does not come in pairs.','I told them it is the last packet. It is always the last packet.']},
chest:{n:'Chestnut Uncle',o:{k:'uncle',tc:'#f4f2ea',b:'#5a4a3a',hc:'#cfcfca',sk:'#e0ac7c'},f:1.0,s:['Hot, hot, hot! And today it is really hot.','Forty years of chestnuts. Now rice. Rice does not explode. I miss that.','Slowly, slowly. Good food is never late.']},
selvam:{n:'Uncle Selvam',o:{k:'mamak',tc:'#2f9a68',b:'#3a3a40',sk:'#6a4028'},f:1.1,s:['The view is free. The coconut is not.','Up here even my coconuts are calm.','A bird took a prawn cracker. I respect it.']},
fauzi:{n:'Encik Fauzi',o:{k:'pakcik',tc:'#7b3fa0',b:'#2b2f36',sk:'#b97a50'},f:1.15,s:['The moustache stays. It is good for business.','One letter, Zul. One letter changed my life.','No ketchup. I threw the ketchup far, far away.']},
aina:{n:'Aina',o:{k:'hijabi',tc:'#e8784a',b:'#3a2f4a',hc:'#ffe2b0',sk:'#d9a578'},f:1.1,s:['I studied four years to be an accountant. I like this more.','Every packet is written down. EVERY packet.']},
muthu:{n:'Muthu',o:{k:'mamak',tc:'#d8a02e',b:'#2c3a55',sk:'#6a4028'},f:1.1,s:['My brother pulls tea. I pull customers.','You know what goes with nasi lemak? Another nasi lemak.']}},
UP:['A second wok','More chairs','A sign with lights'],F:[1,1.6,2.4,3.6],C:[1.6,3.6,8],
// what each stall sells: dish, seconds to cook, price
D:{pasar:[['nasilemak',3.0,8],['satay',3.4,11],['charkueyteow',3.8,12],['longan',1.7,5]],park:[['nasilemak',3.0,9],['rojak',2.6,10],['meegoreng',3.6,12],['cendol',1.9,7]],chow:[['nasilemak',3.0,8],['tomyam',3.6,13],['charkueyteow',3.8,12],['kopi',1.7,4]],roof:[['nasilemak',3.0,12],['nasikerabu',3.4,15],['satay',3.8,16],['bandung',1.8,7]],india:[['nasilemak',3.0,12],['nasikandar',3.5,16],['roticanai',2.4,8],['tehtarik',1.7,6]],merd:[['nasilemak',3.0,14],['ikanbakar',4.0,22],['rojak',2.6,12],['cendol',1.9,9]],kitchen:[['nasilemak',3.0,18],['ikanbakar',3.9,28],['nasikerabu',3.4,22],['tehtarik',1.7,8]]},
L:{},S:{},hid:{},due:0,sum:0,yes:null,
look(m){return(this.MAN[m]||this.MAN.kit).o},nm(m){return(this.MAN[m]||{n:'Helper'}).n},
rate(id){const q=this.L[id];return q?round(this.PL[id].b*this.F[q.lv]*(this.MAN[q.man]?.f||1)):0},
get n(){return Object.keys(this.L).filter(k=>!this.L[k].tmp).length},get all(){let t=0;for(const k in this.L)if(!this.L[k].tmp)t+=this.rate(k);return t},
// ---- a stall that stands in the city. One shape for all of them
geo(){return this.G||(this.G=Object.assign(Object.create(Warung),{x:0,z:0,y:0}).make())},
make(id,o={}){const P=this.PL[id],G=this.geo(),h=P.h||0,w=Object.assign(Object.create(Warung),{id,x:P.x,z:P.z,y:P.y,h0:h,own:'stall-'+id+(o.k||''),n:P.n,M:[],C:[],busy:0,t:0},o.w);const put=m=>{m.position.set(w.x,h,w.z);m.rotation.y=w.y;m.updateMatrixWorld(true);w.M.push(m);return m};put(Gfx.add(G[0],M.flat,{move:true,cast:true,near:true}));put(Gfx.add(G[1],G[2],{move:true}));w.li=w.solid(h,w.own);
const a=w.at(-.75,-.35),b=w.at(-.5,1.5);if(o.man){w.man=Cast.add(Object.assign({X:a[0],Z:a[1],y:w.y,h:h+.06,pose:'serve'},this.look(o.man)));const c=w.at(.25,1.85);w.man.cam=[c[0],c[1],h+1.5];w.sp=Spots.add({x:b[0],z:b[1],y:h,r:1.9,t:()=>'Talk to '+this.nm(o.man),go:()=>this.talk(w),map:'Mak Timah’s Stall · '+P.n,ic:'W',col:'#7b3fa0',on:()=>!w.busy})}
for(const f of Folk.list)if(hypot(f.X-w.x,f.Z-w.z)<3.4&&abs(f.h-h)<2)f.gone=1;return w},
drop(w){for(const m of w.M)Gfx.drop(m,false);for(const m of w.X||[])Gfx.drop(m);World.clear(w.own);const i=Gfx.lights.indexOf(w.li);if(i>=0)Gfx.lights.splice(i,1);if(w.man)Cast.drop(w.man);if(w.sp)Spots.drop(w.sp);for(const p of w.C)Cast.drop(p);w.C=[]},
// what stands in the city is what is on the list
sync(){for(const id in this.S)if(!this.L[id]||this.hid[id]||this.S[id].mk!==this.L[id].man){this.drop(this.S[id]);delete this.S[id]}for(const id in this.L)if(!this.S[id]&&!this.hid[id]&&this.PL[id].x!==undefined){const w=this.S[id]=this.make(id,{man:this.L[id].man});w.mk=this.L[id].man}if(typeof Kitchen!=='undefined')Kitchen.front()},
open(id,man,tmp){if(!this.L[id]||tmp&&this.L[id].tmp)this.L[id]={lv:0,man,got:0,hot:0,tmp:tmp?1:0};this.sync();return this.S[id]},
hide(id,v=1){if(v)this.hid[id]=1;else delete this.hid[id];this.sync()},
clean(){for(const id in this.L)if(this.L[id].tmp)delete this.L[id];this.hid={};this.sync()},
// ---- customers: a few people at the counter whenever you are near
life(dt){if((this.lt=(this.lt||0)-dt)>0)return;this.lt=.6;for(const id in this.S){const w=this.S[id],d=hypot(w.x-Me.X,w.z-Me.Z),on=!World.inside&&d<80&&!w.busy&&!Story.quiet&&Game.state!=='title'&&(Sky.hour>7||Sky.hour<1.5);if(!on){if(w.C.length&&(d>100||w.busy||Story.quiet)){for(const p of w.C)Cast.drop(p);w.C=[]}continue}const n=2+(this.L[id]?this.L[id].lv:0);if(w.C.length<n&&d>(w.C.length?0:0)){const k=w.C.length,q=[[-1.6,1.75],[1.5,1.75],[-1.1,2.75],[.6,2.9],[1.9,2.8]][k],a=q&&w.at(...q);if(!a){continue}if(World.push(a[0],a[1],w.h0+.15,.24)||hypot(a[0]-Me.X,a[1]-Me.Z)<1){w.C.push(null);w.C=w.C.filter(Boolean);continue}const p=Cast.add({X:a[0],Z:a[1],y:w.y+PI+(random()-.5)*.5,h:w.h0||World.ground(a[0],a[1],1),pose:k>1&&random()<.5?'talk':'idle',arm:k>1&&random()<.4?'phone':''});w.C.push(p)}}},
// ---- at the counter
async talk(w){const m=this.MAN[w.mk]||this.MAN.kit,q=this.L[w.id],r=await UI.ask(w.man,m.n,pick(m.s,random()),['Work behind the counter','How is business?','Eat something (on the house)','Bye']);if(r===0)this.work(w);else if(r===1){const v=this.rate(w.id),b=q.lv<3;await UI.talk(w.man,m.n,['About RM '+RMS(v)+' a day. '+(q.got?'All together RM '+RMS(q.got)+' so far.':'We only just opened.'),b?this.UP[q.lv]+' would bring more people. Phone → My business.':'Every chair is full, every evening. I have nothing left to ask for.'])}else if(r===2){Sound.sizzle();Me.freeze=.9;setTimeout(()=>{Sound.eat();Food.eat('nasilemak',5,'Mak Timah’s Stall')},850)}},
work(w,o){Act.go(Rush,Object.assign({at:w,D:this.D[w.id],share:.6+.1*(this.L[w.id]?this.L[w.id].lv:0)},o))},
// ---- the money: every night at twelve the tills are counted
day(){const o=[];let t=0;for(const id in this.L){const q=this.L[id];if(q.tmp)continue;const v=round(this.rate(id)*(.88+random()*.24)*(q.hot?1.3:1));q.hot=0;q.got+=v;t+=v;o.push([id,v])}if(!t)return;this.due+=t;this.sum+=t;this.yes=o},
pay(){const v=this.due;if(!v)return;this.due=0;Game.pay(v,1);Sound.coin();setTimeout(()=>Sound.coin(),160);const Y=(this.yes||[]).slice().sort((a,b)=>b[1]-a[1]);UI.pop({k:'My business',t:'+ RM '+RMS(v),s:Y.slice(0,3).map(([id,n])=>this.PL[id].n+' RM '+RMS(n)).join(' · ')+(Y.length>3?' · and '+(Y.length-3)+' more':''),d:6});Game.on('earned',v)},
update(dt){this.life(dt);if(this.due&&Game.state==='play'&&!Act.now&&!UI.busy&&!World.inside&&!(Story.sb>0)&&!Story.quiet&&(this.pt=(this.pt||0)+dt)>2.5){this.pt=0;this.pay()}},
// ---- on the phone
page(i=0){Game.go('phone');const K=Object.keys(this.PL).filter(k=>this.L[k]&&!this.L[k].tmp),X=this.more();UI.menu({title:'My business',i,note:(K.length===1?'One stall':K.length+' places')+', about RM '+RMS(this.all)+' a day. The money comes every night at twelve.'+(this.sum?' So far: RM '+RMS(this.sum)+'.':''),items:[...K.map((k,j)=>({t:this.PL[k].n,v:()=>'RM '+RMS(this.rate(k))+' a day  '+'●'.repeat(this.L[k].lv+1)+'○'.repeat(3-this.L[k].lv),go:()=>this.one(k,j)})),...(X.length?[{t:'Open a new stall',v:()=>'from RM '+RMS(min(...X.map(k=>this.PL[k].p))),go:()=>this.fresh()}]:[]),{t:'Back',go:()=>Phone.open()}],back:()=>Phone.open()})},
spot(k){return k==='alor'?Warung.at(-.5,2.4):k==='kitchen'?Kitchen.at(1.8):this.S[k]?this.S[k].at(-.5,2.4):[this.PL[k].x,this.PL[k].z]},
one(k,j=0){Game.go('phone');const q=this.L[k],P=this.PL[k],c=q.lv<3?round(P.b*this.C[q.lv]/10)*10:0,nx=q.lv<3?round(P.b*this.F[q.lv+1]*(this.MAN[q.man]?.f||1)):0;UI.menu({title:P.n,note:'Run by '+this.nm(q.man)+'. About RM '+RMS(this.rate(k))+' a day.'+(q.got?' All together RM '+RMS(q.got)+'.':''),items:[...(c?[{t:this.UP[q.lv],v:()=>'RM '+RMS(c)+'  →  RM '+RMS(nx)+' a day',go:()=>{if(Game.money<c){UI.toast('You need RM '+RMS(c));Sound.nay();return}Game.pay(-c);q.lv++;Sound.yay();UI.toast(P.n+' earns RM '+RMS(nx)+' a day now',3);this.one(k,j)}}]:[{t:'This place has everything',v:()=>'★★★★',go:()=>Sound.star()}]),{t:'Show me the way',go:()=>{const p=this.spot(k);UI.play();Nav.go(p[0],p[1],P.n)}},{t:'Back',go:()=>this.page(j)}],back:()=>this.page(j)})},
// the places nobody has yet, once Mak Timah’s name is known
more(){return(Story.re||Story).ch>=16?Object.keys(this.PL).filter(k=>this.PL[k].p&&!this.L[k]):[]},
fresh(){Game.go('phone');UI.menu({title:'Open a new stall',note:'City Hall says yes to all of these. You pay for the stall and the first rice.',items:[...this.more().map(k=>({t:this.PL[k].n,v:()=>'RM '+RMS(this.PL[k].p)+'  →  RM '+this.PL[k].b+' a day',go:()=>{const P=this.PL[k];if(Game.money<P.p){UI.toast('You need RM '+RMS(P.p));Sound.nay();return}const used=Object.values(this.L).map(q=>q.man),man=['aina','muthu','sock','kit','chest'].find(m=>!used.includes(m))||'aina';Game.pay(-P.p);this.open(k,man);Game.store();UI.play();const p=this.spot(k);Nav.go(p[0],p[1],'Your new stall');UI.pop({k:'My business',t:'A new stall: '+P.n,s:this.nm(man)+' is already cooking. Go and say hello!',d:5});Sound.yay()}})),{t:'Back',go:()=>this.page()}],back:()=>this.page()})}};
Game.when('begin',()=>{const s=Game.save.boss||{};for(const id in Boss.S)Boss.drop(Boss.S[id]);Boss.S={};Boss.L={};Boss.hid={};Boss.pt=0;for(const id in s.L||{})if(Boss.PL[id]){const[lv,man,got,hot]=s.L[id];Boss.L[id]={lv:clamp(lv|0,0,3),man,got:got||0,hot:hot||0}}Boss.due=s.due||0;Boss.sum=s.sum||0;Boss.yes=null;Boss.sync()});
Game.when('save',s=>{const L={};for(const id in Boss.L){const q=Boss.L[id];if(!q.tmp)L[id]=[q.lv,q.man,q.got,q.hot]}s.boss={L,due:Boss.due,sum:Boss.sum}});
Game.when('day',()=>Boss.day());Game.when('tick',dt=>{if(dt&&Game.state!=='title'&&Game.state!=='free')Boss.update(dt)});
// a really good evening behind the counter: people talk about it
Game.when('rush',(n,s,w)=>{const q=w&&w.id&&Boss.L[w.id];if(q&&s>=4&&!q.hot){q.hot=1;setTimeout(()=>UI.toast('Everybody talks about '+Boss.PL[w.id].n+': 30% more in the till tonight',3.4),3400)}});
Phone.apps.push({t:'My business',on:()=>Boss.n>0,v:()=>'RM '+RMS(Boss.all)+' a day',go:()=>Boss.page()});
Phone.IC['My business']=['#7b3fa0','<path d="M8 20l3-10h26l3 10z"/><path d="M8 20a4 4 0 0 0 8 0 4 4 0 0 0 8 0 4 4 0 0 0 8 0 4 4 0 0 0 8 0z" fill="#ffc93c"/><path d="M11 27h26v12H11z"/><circle cx="24" cy="33" r="3.600" fill="#7b3fa0"/>'];
{const c0=Story.clean;Story.clean=function(){Boss.clean();c0.call(this)}}
