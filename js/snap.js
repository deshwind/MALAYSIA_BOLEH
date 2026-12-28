'use strict';
// ------------------------------------------------------------------ the photo hunt: thirty things worth a picture
const Snap={got:{},
// name, hint, points to look for [x, height, z, size in metres, how far inside something solid it may be], farthest distance, when
T:{
towers:['The Twin Towers','Stand anywhere you can see both of them.',()=>[[88,300,-1229,170,60],[88,180,-1229,150,60],[128,330,-1264,150,40],[47,330,-1194,150,40]],1500],
bridge:['The sky bridge','Between the Twin Towers, about half way up. Use the zoom.',()=>[[88,171,-1229,26,14]],420],
kltower:['KL Tower','On its own green hill, with a round head and a long mast.',()=>[[-789,250,-642,90,30],[-789,180,-642,90,30],[-789,320,-642,60,20]],1300],
lake:['The lake show','Dancing water in KLCC Park.',()=>[[267,6,-1058,14,6],[250,5,-1070,14,6],[285,5,-1046,14,6]],110],
suria:['Suria KayElCC','The mall at the feet of the Twin Towers.',()=>[[163,12,-1134,22,16]],150],
fountain:['The crystal fountain','Three glass bowls in front of Pavillian.',()=>[[220,4,-153,7,4]],60],
times:['Berjalan Times Square','Two tall towers over a very long mall.',()=>[[-80,30,440,20,14],...City.blds.filter(b=>b.name==='Berjalan Times Square'&&b.h>200).map(b=>[b.cx,b.h*.8,b.cz,80,40])],700],
crossing:['Bukit Bintang at night','The big crossing after dark, when all the screens are on.',()=>[[27,3,12,16,5]],75,()=>U.uNight.value>.5],
trx:['The Eksceng tower','The tallest thing in the south. The top is easy to spot.',()=>[[862,380,555,110,95],[862,250,555,110,95]],1500],
mono:['The monorail','A train on its beam above the street.',()=>Rail.trains.flatMap(t=>t.cars.map(c=>[c.position.x,c.position.y+2.4,c.position.z,4.5,30])),75],
lrt:['An LRT station','A street entrance to the trains underground.',()=>Under.S.filter(s=>s.x!==undefined).map(s=>[s.x,2.4,s.z,5,5]),45],
lantern:['Lanterns at Jalan Alor','Come after sunset and look along the street.',()=>{const a=Street.al[0],[s,d]=a.near(View.x,View.z),O=[];if(d<8)for(const k of[-34,-24,24,34]){const q=a.at(s+k);if(s+k>0&&s+k<a.L)O.push([q[0],5.4,q[1],9,3])}return O},60,()=>U.uNight.value>.5],
cook:['A busy cook','Somebody cooking at a street stall.',()=>Snap.who(p=>p.pose==='serve'),9],
eaters:['Friends eating together','People enjoying a meal outside.',()=>Snap.who(p=>p.pose==='sit'&&p.act==='eat'),9],
songkok:['Baju Melayu','Somebody in a songkok and sampin.',()=>Snap.who(p=>LOOKS[p.k].n==='melayu'),12],
kurung:['Baju kurung','Somebody in a baju kurung and tudung.',()=>Snap.who(p=>LOOKS[p.k].n==='kurung'),12],
tourist:['A happy tourist','Cap, beard, backpack, phone. You cannot miss one.',()=>Snap.who(p=>LOOKS[p.k].n==='tourist'),12],
wave:['Somebody waving at you','Say hi to a person, then be quick with the camera.',()=>Snap.who(p=>p.wave>0),9],
brolly:['Umbrellas in the storm','It rains most afternoons, around three or four.',()=>Snap.who(p=>Sky.up(p)),20],
flag:['The Jalur Gemilang','Our flag, somewhere along the street.',()=>Snap.prop('flag',2.4,1.6),16],
taxi:['A red and white taxi','They wait in every traffic jam.',()=>Cars.list.concat(Cars.parked).filter(c=>c.k==='taxi'||c.k==='teksi').map(c=>[c.x,.9,c.z,1.6,3]),18],
bus:['A pink bus','The city buses, pink and purple.',()=>Cars.list.filter(c=>c.k==='bus').map(c=>[c.x,1.7,c.z,3,6]),32],
kapcai:['Your own motorbike','Call it, get off, and make it look good.',()=>Kap.c&&Me.car!==Kap.c?[[Kap.c.x,.7,Kap.c.z,1.2,2]]:[],9],
sunset:['Sunset','Look west just before seven thirty in the evening.',()=>{const c=Gfx.cam.position;return[[c.x-400,46,c.z-60,60,400]]},900,()=>Sky.hour>18.5&&Sky.hour<19.5&&Sky.rain<.2]},
who(f){const O=[];const go=p=>{if(!p.hide&&!p.gone&&abs(p.X-View.x)<22&&abs(p.Z-View.z)<22&&f(p))O.push([p.X,p.h+(p.pose==='sit'?.8:p.pose==='serve'?1.3:1),p.Z,1.1,p.pose==='serve'?1.9:1.2])};for(const p of Folk.list)go(p);for(const t of Street.on.values())if(t.folk)for(const p of t.folk)go(p);for(const p of Cast.L)go(p);return O},
prop(k,y,s){const O=[],S=Street.S;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const t=Street.T.get((floor(View.x/S)+i)+','+(floor(View.z/S)+j));for(const m of t&&t.x||[])if(m[0]===k&&hypot(m[1]-View.x,m[2]-View.z)<18)O.push([m[1],y,m[2],s,1])}return O},
extra:{},
// is this thing in the picture, big enough, and not behind something?
see(t){if(t[4]&&!t[4]())return 0;const c=Gfx.cam.position,W=innerWidth,H1=innerHeight,f=H1/2/Math.tan(Gfx.cam.fov*PI/360);let best=0;for(const[x,y,z,s,m]of t[2]()){const d=hypot(x-c.x,y-c.y,z-c.z);if(d>t[3])continue;const q=UI.proj(x,y,z);if(!q||q[0]<W*.13||q[0]>W*.87||q[1]<H1*.09||q[1]>H1*.91)continue;const k=s*f/q[2]/H1;if(k<.06)continue;const r=World.ray(c.x,c.y,c.z,x,y,z,d>120?1.6:.35);if((1-r)*d>m)continue;best=max(best,k)}return best},
all(){const L=[];if(World.inside)return L;for(const G of[this.T,this.extra])for(const id in G)if(this.see(G[id]))L.push(id);return L},
t:0,update(dt){if(!Game.photo){if(this.e){this.e.remove();this.e=null}return}if(!this.e)$('#cam').append(this.e=el('div',{class:'see'}));if((this.t-=dt)>0)return;this.t=.22;const L=this.all(),n=L.filter(i=>!this.got[i]);this.e.textContent=L.length?(n.length?'✦ ':'✓ ')+(n.length?n:L).slice(0,3).map(i=>(this.T[i]||this.extra[i])[0]).join(' · '):''},
TI:[[6,'Selfie Taker',40],[12,'Sharp Eyes',80],[18,'Street Photographer',140],[24,'EYES OF KUALA LUMPUR',400],[30,'MALAYSIA BOLEH!',600]],
title(){const n=Object.keys(this.got).length;let t='';for(const q of this.TI)if(n>=q[0])t=q[1];return t},
taken(){const L=this.all();for(const i of L)Game.on('snap',i);const n=L.filter(i=>this.T[i]&&!this.got[i]);if(!n.length)return;const c=cv(208,117);try{c.getContext('2d').drawImage(Photo.L[0].c,0,0,208,117)}catch(e){}const src=c.toDataURL('image/jpeg',.62);for(const i of n)this.got[i]=src;const N=Object.keys(this.got).length,A=Object.keys(this.T).length;Game.pay(8*n.length);Sound.star();UI.pop({img:src,k:'Photo hunt · '+N+' of '+A,t:n.map(i=>this.T[i][0]).join(' + '),s:'Added to your photo book.',d:4});const w=this.TI.find(t=>N>=t[0]&&N-n.length<t[0]);if(w)setTimeout(()=>{UI.banner(w[1],N+' photos found',4);Sound.yay();Game.pay(w[2])},2400)},
list(i=0){const I=Object.keys(this.T),n=Object.keys(this.got).length;Game.go('phone');const cells=I.map((id,j)=>{const g=this.got[id];return{go:()=>this.one(id,j),el:el('div',{class:'cell sm ph'},g?el('img',{src:g}):el('div',{class:'q'},'?'),el('b',{},this.T[id][0]))}});UI.page('Photo hunt',[el('p',{class:'soft'},n+' of '+I.length+' found'+(this.title()?' · '+this.title():'')+'. Pick one for a hint.'),el('div',{class:'cells c6'},...cells.map(c=>c.el))],[{t:'Back',go:()=>Phone.open()}],()=>Phone.open(),{cells,cols:6,i,cls:'wide'})},
WH:{towers:[58,-1252],bridge:[58,-1252],kltower:[-700,-600],lake:[262,-1072],suria:[170,-1120],fountain:[222,-164],times:[-80,440],crossing:[38,24],trx:[640,470],lantern:[-200,76],cook:[-200,76],eaters:[-200,76]},
one(id,j){const T=this.T[id],g=this.got[id],w=this.WH[id];UI.page(T[0],[el('div',{class:'big'},g?el('img',{src:g}):el('div',{class:'cell ph',style:'cursor:default'},el('div',{class:'q'},'?')),el('div',{},el('p',{},T[1]),el('p',{class:'soft'},g?'You have this one.':'Press '+In.key('photo')+' for the camera. A star shows when something new is in the picture.')))],[...(w?[{t:'Show me where',go:()=>{UI.play();Nav.go(w[0],w[1],T[0])}}]:[]),{t:'Back',go:()=>this.list(j)}],()=>this.list(j))}};
Game.when('photo',()=>Snap.taken());Game.when('tick',dt=>Snap.update(dt));
Game.when('begin',()=>{Snap.got=Object.assign({},Game.save.snap)});Game.when('save',s=>{s.snap=Snap.got});
Phone.apps.push({t:'Photo hunt',v:()=>Object.keys(Snap.got).length+' / '+Object.keys(Snap.T).length,go:()=>Snap.list()});
