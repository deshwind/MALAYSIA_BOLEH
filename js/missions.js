'use strict';
// ------------------------------------------------------------------ everything you can do in KL, in one list on the left of the map
const Quest={wait:null,car:null,
TABS:['Story','Jobs','Races','Sky','Fun','Cars'],
AREA:[['Bukit Bintang',30,2],['Jalan Alor',-118,-14],['Twin Towers',50,-1238],['KL Tower',-774,-642],['Times Square',-80,440]],
// starting places for work that can begin anywhere
any(){const H=World.inside&&World.room.out;return[['Where I am now',H?H[0]:Me.X,H?H[1]:Me.Z,null,1],...this.AREA]},
hr:h=>{const m=round((h%24)*60),k=floor(m/60);return(k%12||12)+(m%60?':'+String(m%60).padStart(2,'0'):'')+(k<12?' am':' pm')},
// [title, letter, colour, words, places, status, what happens there, more]
list(tab){const S=Job.S,o=[],A=(t,ic,col,d,at,s,go,x={})=>o.push(Object.assign({t,ic,col,d,at,s,go},x));
if(tab==='Story'){const R=Story.re,n=R?R.ch:Story.ch,c=Story.C[Story.ch],g=Story.g,G=k=>g?typeof g[k]==='function'?g[k]():g[k]||'':'';
if(R)A('Stop playing it again','✕','#8d9499','Go back to where you were in the story.',null,'Back to '+(Story.C[n]?Story.C[n].n:'the city'),()=>Story.main(),{now:'Stop'});
if(c)A((R?'Again: ':'')+c.n,'★','#7b3fa0',G('t')?G('t')+(G('s')?'. '+G('s'):''):'Mak Timah and her friends will call you on the phone.',g&&g.to?[[g.to[2]||'The next step',g.to[0],g.to[1]]]:null,'Chapter '+(Story.ch+1)+' of '+Story.C.length,()=>{},{now:'Carry on',keep:1,pre:()=>{Story.hush=false}});
for(let i=n-1;i>=0;i--)if(!R||i!==Story.ch)A(Story.C[i].n,'✓','#1f9a8f','You finished this chapter. Play it again whenever you like. Your real place in the story is kept.',null,'Finished · play again',()=>Story.replay(i),{now:'Play it again'});
if(n<Story.C.length-1)A((Story.C.length-1-n)+(n<Story.C.length-2?' more chapters':' more chapter'),'?','#8d9499','They open one after the other as you play the story.',null,'Still a secret',null)}
else if(tab==='Jobs'){A('Food delivery','D','#e8602c','Pick up hot food and ride it to the customer before it gets cold. Your motorbike comes to you.',this.any(),(S.food||0)+' delivered',()=>Act.go(Deliver,{}));
A('Taxi driver','T','#c8202a','Drive people where they want to go. Stop gently and they pay more. A taxi waits for you at the start.',this.any(),(S.taxi||0)+' trips',()=>{if(!Taxi.car)this.cab();this.seat(()=>Taxi.car,()=>Act.go(Taxi),'Get into the red taxi. Your shift starts by itself')});
const B=k=>Bays.L.filter(l=>l[0]===k);A('Ambulance','A','#e8344e','Somebody needs help. Drive there fast, bring them to the hospital, and use the siren.',[['The hospital',B('ambu')[0][1],B('ambu')[0][2],B('ambu')[0][3]]],(S.amb||0)+' helped',()=>this.seat(()=>AMB.car,()=>Act.go(AMB),'Get into the ambulance. Your shift starts by itself'));
A('Fire engine','F','#d8261c','A stall is burning! Drive the big red engine there and put the fire out with the hose.',[['Fire station, Jalan Hang Tuah',B('bomba')[0][1],B('bomba')[0][2],B('bomba')[0][3]]],(S.fire||0)+' fires out',()=>this.seat(()=>FIRE.car,()=>Act.go(FIRE),'Get into the fire engine. Your shift starts by itself'));
A('Mak Timah’s Stall','W','#7b3fa0','Work behind the counter on Jalan Alor and serve everybody before they run out of patience.',[['Mak Timah’s Stall',...Warung.at(-.5,2.4),Warung.y+PI]],S.rush?'best '+S.rush:'not tried yet',()=>Act.go(Rush,{}))}
else if(tab==='Races')Race.T.forEach((r,i)=>A(r.n,'R','#e8602c','A street race after dark against three riders. First place pays RM '+r.p[0]+'. It costs RM 10 to enter.',[[['Bukit Bintang','the start line'][i?1:0]==='the start line'?'The start line':'The start line, Bukit Bintang',r.at[0],r.at[1]]],S['race'+i]?'best '+['','1st','2nd','3rd','4th'][S['race'+i]]:'not tried yet',()=>Race.ask(i),{h:[20,5]}));
else if(tab==='Sky'){const J=(k,n,c,id,f,X)=>A('Parachute from '+n,'P','#2f8fd0','Jump from '+X+' metres, lean forward to dive, then open your parachute and land on the ring.',[['Top deck',...High.to(k).slice(0,3),0,High.to(k)[3]],['Front door',...High.to(k+'x').slice(0,3)]],High.paid(id)?'ticket is paid':'ticket RM '+c,s=>s[0]==='Top deck'?Jump.menu(k):UI.toast('Take the lift up',2.6),{need:s=>s[0]!=='Top deck'||High.pay(id,c)});
J('top','the Twin Towers',20,'tt',0,361);o[0].at[1]=['Front door',...High.to('ttx').slice(0,3)];J('kl','KL Tower',15,'kl',0,300);
A('Skydive over KLCC','S','#2f8fd0','A small plane takes you up to 800 metres. Fly through the hoops and land in the park.',null,'RM '+Dive.cost,()=>Dive.menu(),{now:'Go now'});
const f=Food.front(Street.SP.heli,1.9);A('Helicopter','H','#1f4a7c','Take the city tour, or fly it yourself. The lift goes up to the helicopter pad.',[['KL Heli',f[0],f[1]]],'tour or fly yourself',()=>UI.toast('Go in here and take the lift to the roof',3));
A('Balloon ride','B','#ef7aa6','Float slowly over KLCC Park in a hot-air balloon.',[['KL Sky Club',Loon.CT[0],Loon.CT[1],Loon.CT[2]+PI]],'RM '+Loon.cost,()=>Loon.menu(),{h:[6.6,11.4]})}
else if(tab==='Fun'){A('Photo hunt','C','#e0a92e','Thirty things to photograph all over the city. Each one has a hint.',null,Object.keys(Snap.got).length+' of '+Object.keys(Snap.T).length+' found',()=>Snap.list(),{now:'Open the list',page:1});
A('Food hunt','N','#e08a1f','Thirty Malaysian dishes to find and taste. The book shows you where.',null,Object.keys(Food.book).length+' of '+Object.keys(Dish.D).length+' tasted',()=>Food.list(),{now:'Open the food book',page:1});
const p=Land.td;if(p)A('Kosmik World','K','#7b3fa0','An indoor theme park with a roller coaster and claw machines, inside Berjalan Times Square.',[['Berjalan Times Square',p[0]+sin(p.yaw)*2.4,p[1]+cos(p.yaw)*2.4,p.yaw+PI]],'roller coaster and claw machines',()=>UI.toast('Go in through this door',2.6));
A('Monorail ride','M','#5fb63a','Ride above the traffic and look out of the window, or skip to the end.',this.nearest(Rail.st),Rail.st.length+' stations',()=>UI.toast('Go up to the platform',2.6));
const L=Under.S.filter(s=>s.x!==undefined);if(L.length)A('LRT ride','L','#e8344e','The train under the city. Quick and cool.',this.nearest(L),L.length+' stations',()=>UI.toast('Go down the stairs',2.6))}
else{A('My cars','G','#33475b','The cars you own or rent. Choose one and it drives to you.',null,(n=>n?n+(n>1?' cars':' car'):'none yet')(Object.keys(Garage.own).length),()=>Garage.page(),{now:'Open my garage',page:1});
A('Rent a car','G','#33475b','Any car, brought to you, for one whole day.',null,'from RM 20',()=>Garage.rents(),{now:'Choose a car',page:1});for(const b of['per','pro']){const B=Garage.BR[b],u=Street.SP[B.u],f=Food.front(u);A(B.n+' showroom','G',B.c,'Walk around the cars, choose a colour and buy one. '+B.s[0].toUpperCase()+B.s.slice(1)+'.',[[B.n,f[0],f[1],atan2(-u.nx,-u.nz)]],'5 cars to choose from',()=>Garage.door(b))}
A('My motorbike','B','#d8261c','Paint it, or make it faster.',null,Kap.c?'engine '+['standard','fast','faster','fastest'][Kap.lv]:'press '+In.key('bike')+' near a road',()=>Kap.page(),{now:'Open',page:1})}
return o},
nearest:L=>L.map(s=>[s.name,s.x,s.z]).sort((a,b)=>hypot(a[1]-Me.X,a[2]-Me.Z)-hypot(b[1]-Me.X,b[2]-Me.Z)),
can(){return Me.mode==='ride'||Me.mode==='coaster'?'Finish your ride first':Me.mode==='heli'||Me.mode==='sky'?'Land first':Me.mode==='chute'||Me.air&&Me.H>4||Dive.on?'Land first':Cab.st==='ride'?'You are in a taxi':Me.lockMove&&!Act.now?'Finish what you are doing first':''},
open:(h,t=Sky.hour)=>!h||(h[0]<h[1]?t>=h[0]&&t<h[1]:t>=h[0]||t<h[1]),
// go there at once and begin
async start(it,s){if(it.page){UI.play();Game.go('menu');it.go(s);return}const why=this.can();if(why){UI.toast(why);Sound.nay();return why}if(it.need&&s&&!it.need(s))return 'money';UI.play();this.wait=null;if(it.pre)it.pre();if(this.busy)return;this.busy=1;try{const act=Act.now;if(act&&!it.keep)Act.stop();
if(s||World.inside||!this.open(it.h)){Game.go('fade');await UI.fade(1);if(World.inside&&!(it.keep&&!s)){const o=World.room.out;World.leave(true);Me.put(o[0],o[1],o[2]||0)}if(s){if(Me.car){Me.car.v=0;Me.leave()}if(Cab.st)Cab.clear();const h=s[5];if(h)Me.put(s[1],s[2],s[3],h);else if(!s[4]){const q=Story.near(s[1],s[2],.45,14);Me.put(q[0],q[1],s[3]??atan2(s[1]-q[0],s[2]-q[1]))}}
if(!this.open(it.h)){const to=it.h[0]+.1;if(to<Sky.hour){Sky.day++;Sky.plan();Game.on('day')}Sky.hour=to;Sky.rain=Sky.wet=0;if(to>17)Sky.at=99}
Me.snap=1;Me.cp=.12;Sky.update(0);Me.update(0);View.set();Street.all(Me.X,Me.Z);Folk.fill(Me.X,Me.Z);UI.T.place=null;Game.go('play');In.grab();await UI.fade(0)}
if(!it.keep){Nav.clear();Story.show()}if(it.at)UI.banner(it.t,s&&!s[4]?s[0]:'',2.2);it.go(s)}finally{this.busy=0}},
// follow the marker: it begins when you arrive
way(it,s){const e=Nav.to;UI.play();if(it.pre)it.pre();if(it.keep){Story.show();return}Nav.go(s[1],s[2],it.t);this.wait={it,s:[s[0],s[1],s[2]],to:Nav.to};UI.toast(it.t+' · follow the purple line',3);return e},
// waits until you sit in the right car
seat(f,go,t){if(f()){go();return}UI.toast(t,4);this.car={f,go,x:Me.X,z:Me.Z}},
cab(){const q=Garage.spot(Cars.K.taxi)||Kap.spot();if(!q)return;const c={v:0,k:'taxi',K:Cars.K.taxi,left:1,w:0,pt:0,rl:0,st:0,x:q[0],z:q[1],y:q[2],h:World.ground(q[0],q[1],1),c:Cars.paint('taxi',.3)};Cars.parked.push(c);UI.pin({k:'qcab',x:c.x,z:c.z,t:'Your taxi',col:'#c8202a'});this.pinned=1},
update(){const w=this.wait,c=this.car;if(w&&w.cab&&Cab.st);else if(w){if(Nav.to!==w.to)this.wait=null;else if(!Act.now&&!World.inside&&hypot(Me.X-w.s[1],Me.Z-w.s[2])<(w.r||(Me.car?16:9))&&Me.H<4){this.wait=null;if(this.open(w.it.h)){const g=w.it;Nav.clear();Story.show();UI.banner(g.t,w.s[0],2.2);g.go(w.s)}else UI.toast(w.it.t+' opens at '+this.hr(w.it.h[0]),3.5)}}
if(c){if(c.f()){this.car=null;c.go()}else if(Act.now||hypot(Me.X-c.x,Me.Z-c.z)>150)this.car=null}if(!this.car&&this.pinned){this.pinned=0;UI.unpin('qcab')}}};
Game.when('tick',dt=>{if(dt&&Game.state==='play'&&!UI.busy&&!Quest.busy)Quest.update()});Game.when('arrive',()=>{const w=Quest.wait;if(w&&w.cab){Nav.go(w.s[1],w.s[2],w.it.t);w.to=Nav.to;w.cab=0;w.r=40}});Game.when('begin',()=>{Quest.wait=Quest.car=null;UI.unpin('qcab')});
// ------------------------------------------------------------------ the list itself
{const map0=UI.map,mark0=UI.mark,card0=UI.card,draw0=UI.txDraw,up0=UI.mapUp,km=L=>L>950?(L/1000).toFixed(1)+' km':round(L/10)*10+' m';
Object.assign(UI,{qm:{tab:'Story',it:null,s:0,i:-1},
map(o={}){const m=this.qm;m.it=null;m.i=-1;m.hot=null;map0.call(this,o);const k=$('#mapk'),r=el('div',{id:'mapr'});k.replaceWith(r);r.append(k);this.missions();this.card()},
card(msg){card0.call(this,msg);const e=$('#mapt'),p=$('#mapm'),r=$('#mapr');if(p)p.hidden=!!this.tx;if(e&&r)(this.tx?$('#scr'):r).append(e)},
// put the map over a place, beside the list
qlook(x,z){const v=this.mv,Z=clamp(v.tz,1.1,2.2),l=$('#mapm').offsetWidth+40;this.fit2=[x-l/2/Z,z,Z]},
missions(){let e=$('#mapm');if(!e){e=el('div',{id:'mapm',class:'card'});$('#scr').append(e)}const m=this.qm;m.el=[];const add=(n,go,x)=>{n.classList.add('qi');n.onclick=()=>{Sound.click();go()};if(x){n.onmouseenter=()=>{m.hot=x};n.onmouseleave=()=>{m.hot=null}}m.el.push([n,go,x]);return n};
if(!m.it){m.L=Quest.list(m.tab);e.replaceChildren(el('h3',{},'Missions'),el('div',{class:'tabs'},...Quest.TABS.map(t=>el('div',{class:t===m.tab?'on':'',onclick:()=>{Sound.click();this.qtab(t)}},t))),el('div',{class:'ml'},...m.L.map((q,i)=>{const n=el('div',{class:'mr'+(q.go?'':' off')},el('i',{style:'background:'+q.col},q.ic),el('div',{},el('b',{},q.t),el('small',{},q.s)),q.go?el('span',{},'›'):'');return q.go?add(n,()=>this.qpick(q),q.at&&!q.at[0][4]?q.at[0]:null):n})),el('p',{class:'soft'},'Choose a mission to see where it starts.'))}
else{const q=m.it,s=q.at?q.at[m.s]:null,why=Quest.can(),ok=Quest.open(q.h),note=ok?'':'It becomes '+Quest.hr(q.h[0])+'. ',H=World.inside&&World.room.out,X=H?H[0]:Me.X,Z=H?H[1]:Me.Z;
e.replaceChildren(el('div',{class:'mh'},add(el('div',{class:'bk'},'‹'),()=>{m.it=null;m.i=-1;Sound.back();this.missions()}),el('h3',{},q.t)),el('p',{},q.d),el('p',{class:'soft'},q.s+(q.h?' · open '+Quest.hr(q.h[0])+' to '+Quest.hr(q.h[1]):'')),
...(q.at&&q.at.length>1?[el('b',{class:'lb'},'Where do you want to start?'),el('div',{class:'chips'},...q.at.map((a,i)=>add(el('div',{class:i===m.s?'on':''},a[0]),()=>{m.s=i;Sound.star();if(!a[4])this.qlook(a[1],a[2]);this.missions()},a)))]:s?[el('p',{},el('b',{},'Starts at: '),s[0]+(s[4]?'':' · '+km(hypot(s[1]-X,s[2]-Z))+' away'))]:[]),
...(why&&!q.page?[el('p',{class:'bad'},why+'.')]:[]),
add(el('div',{class:'opt tb on'+(why&&!q.page?' off':'')},el('span',{class:'key'},In.key('use')),el('div',{},el('b',{},q.now||'Start now'),el('small',{},s?note+(s[4]?'Begin right here':'Takes you there at once'):note||(q.page?'':'Begin right away')))),()=>Quest.start(q,s)),
...(s&&!s[4]&&!s[5]?[add(el('div',{class:'opt tb'},el('span',{class:'key'},'➤'),el('div',{},el('b',{},'Show me the way'),el('small',{},'Follow the purple line. It begins when you arrive'))),()=>Quest.way(q,s)),add(el('div',{class:'opt tb'},el('span',{class:'key'},'T'),el('div',{},el('b',{},'Take a taxi there'),el('small',{},'Enjoy the views, or skip the trip'))),()=>{Nav.go(s[1],s[2],s[0]);if(!q.keep)Quest.wait={it:q,s:[s[0],s[1],s[2]],to:Nav.to,cab:1};this.cabHere()})]:[]))}
e.onmousedown=v=>v.stopPropagation();if(m.i>=0)this.qhi(m.i,1)},
qtab(t){const m=this.qm;m.tab=t;m.it=null;m.i=-1;m.hot=null;this.missions();$('#mapm').scrollTop=0},
qpick(q){const m=this.qm;m.it=q;m.s=0;m.i=-1;m.hot=null;Sound.star();const s=q.at&&q.at[0];if(s&&!s[4])this.qlook(s[1],s[2]);this.missions();$('#mapm').scrollTop=0},
qhi(i,q){const m=this.qm;for(const e of m.el)e[0].classList.remove('hi');i=clamp(i,0,m.el.length-1);m.i=i;const e=m.el[i];if(!e)return;e[0].classList.add('hi');e[0].scrollIntoView({block:'nearest'});if(!q)Sound.click();m.hot=e[2]||null},
// keys and controller on the map
mapUp(dt){const m=this.qm;if(!this.tx&&$('#mapm')){const H=In.hits;const n=(H.has('P13')||H.has('PageDown')?1:0)-(H.has('P12')||H.has('PageUp')?1:0),t=(H.has('P5')||H.has('Tab')?1:0)-(H.has('P4')?1:0);if(t)this.qtab(Quest.TABS[(Quest.TABS.indexOf(m.tab)+t+6)%6]);if(n){this.qhi(m.i<0?(n>0?(m.it?1:0):m.el.length-1):m.i+n)}
if(H.has('KeyE')||H.has('P2')||H.has('Enter')){H.clear();const e=m.i>=0?m.el[m.i]:m.it?m.el.find(e=>e[0].classList.contains('on')&&e[0].classList.contains('opt')):null;if(e){e[1]();return}}
if(m.it&&(H.has('Escape')||H.has('P1'))){H.clear();m.it=null;m.i=-1;m.hot=null;Sound.back();this.missions()}}up0.call(this,dt)},
txDraw(x,T){draw0.call(this,x,T);if(this.tx)return;const m=this.qm,q=m.it,b=abs(sin(performance.now()/420))*5,pin=(s,c,r,o)=>{const[X,Y]=T(s[1],s[2]);x.fillStyle='rgba(23,50,63,.35)';x.beginPath();x.ellipse(X,Y,9*r,4*r,0,0,TAU);x.fill();for(const[k,f]of[[1,'#fff'],[.74,c]]){x.fillStyle=f;x.beginPath();x.arc(X,Y-30*r-o,19*r*k,0,TAU);x.fill();x.beginPath();x.moveTo(X-13*r*k,Y-18*r-o);x.lineTo(X,Y-o-(k<1?6*r:0));x.lineTo(X+13*r*k,Y-18*r-o);x.fill()}return[X,Y-30*r-o]},tag=(P,t)=>{x.font='600 16px Fredoka';const w=x.measureText(t).width+22;x.fillStyle='#17323f';x.beginPath();x.roundRect(P[0]-w/2,P[1]-54,w,28,9);x.fill();x.fillStyle='#fff7e6';x.textAlign='center';x.textBaseline='middle';x.fillText(t,P[0],P[1]-39)};
if(q&&q.at){q.at.forEach((s,i)=>{if(i!==m.s&&!s[4]&&s!==m.hot)pin(s,'#8d9499',.62,0)});if(m.hot&&m.hot!==q.at[m.s]&&!m.hot[4])tag(pin(m.hot,q.col,.8,0),m.hot[0]);const s=q.at[m.s];tag(pin(s,q.col,1,b),s[0])}else if(m.hot&&!m.hot[4])tag(pin(m.hot,'#e8344e',1,b),m.hot[0])}})}
