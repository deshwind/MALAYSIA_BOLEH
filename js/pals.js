'use strict';
// ------------------------------------------------------------------ friends: people whose number you have. You can send them money, they write to you, and some of them even pay it back
const Pals={L:[],no:1,Q:[],MAX:12,
// how the people of the story behave: b sends it straight back, d after how many days it comes back, x a little extra, never: it is gone
ST:{mak:{b:['Zul! What is this? I am not poor, I am busy. I sent it back. Come and eat.','I sent it back. Buy vegetables. You look like noodles.']},
lim:{d:1,x:.4,ok:['Money? Since when? Okay. I will write it in the book.'],pb:['Here is your money. And forty cents interest. I am a man of honour.']},
raju:{d:2,x:3,ok:['Boss! This goes straight into the engine.'],pb:['Your money, boss, plus three ringgit for teh tarik. The engine says thank you.']},
mei:{d:1,x:0,ok:['You are an angel. A hungry angel. I will pay it back tomorrow!'],pb:['Paid back! I also gave you a shout-out. My mother liked it.']},
ricky:{never:1,ok:['Smart move. See it as an investment in speed.','Bro. You will not regret it. You will also not see it again.']},
max:{never:1,ok:['A tip? For ME? I own fifty-eight malls. … Thank you.','I will name a parking space after you. Level B4.']},
sal:{b:['An inspector cannot take money, Zul. I sent it back. I also did not see it.']}},
AT:{mak:s=>s.ch>=1,lim:s=>s.ch>=4,raju:s=>s.ch>=4,mei:s=>s.ch>=3,ricky:s=>s.ch>=8,max:s=>s.ch>=8,sal:s=>s.ch>=9},
WHY:['My motorbike has a flat tyre and I am in Cheras. Can you help me with RM {n}?','I left my wallet on the monorail. Could you send me RM {n} for the week?','It is my mother’s birthday and the cake costs more than I thought. RM {n}, please?','My phone screen broke. I am writing this on half a phone. RM {n}?','The landlord wants the rent today. I am only RM {n} short!','I promised to buy dinner for ten people. It was meant to be a joke. RM {n}?','My cat ate something and the vet wants RM {n}. The cat is fine. I am not.','The laundry shrank my work shirts. All of them. RM {n} for new ones?'],
WHY2:{raju:['Boss, the race bike needs a new chain. RM {n}? You will hear the difference.'],mei:['My camera bag fell into the river. The camera was not in it. RM {n} for a new bag?'],ricky:['Bro. Small thing. My petrol card is resting. RM {n}?']},
TY:['You are the best! I will pay you back, promise.','Thank you, thank you! I owe you a big one.','You saved my day. I will not forget it.'],
NO:['No problem. Teh tarik soon?','I understand. I will ask my brother. Pray for me.','Okay, okay. Next time maybe!'],
PB:['I sent your money back. Thank you again!','Money is back with you. You are a good friend.','Here is what I owed you. Dinner soon?'],
PX:['Your money is back, with a little extra for teh tarik.','Paid back, plus something small. Do not argue.'],
EX:['About your money… my cousin has it. Long story. Next week, okay?','I did not forget you! My salary did.'],
HF:['I only have half of it. Better than nothing, right?'],
HI:['It is me, {p}! Save my number. We talked in {w}.','Hello from {p}! Nice to meet you in {w} today.'],
get(id){return this.L.find(p=>p.id===id)},
add(id,n,w,c){let p=this.get(id);if(!p){p={id,n,w:w||'',c:c||0,m:[],ow:0,due:0,ask:0,ad:0,nw:0};this.L.push(p)}return p},
// somebody from the story you have met
meet(id){const n=Story.WHO[id];if(n&&!this.get(id))this.add(id,n,'Your friend')},
friends(){return this.L.filter(p=>typeof p.id==='number').length},
// a new friend from the street
swap(n,w,o){const id=this.no++,r=random(),p=this.add(id,n,w,r<.4?0:r<.78?1:2);p.f=10;if(o)p.lk=Mates.pack(o);this.later(p,pick(this.HI,random()).replace('{p}',n).replace('{w}',w),6);return p},
drop(p){this.L=this.L.filter(q=>q!==p);Game.store()},
later(p,t,s,v=0){this.Q.push([Game.t+s,p,t,v])},
// a message from them (0) or from you (1)
write(p,t,me=0){p.m.push([Sky.day,me,t]);if(p.m.length>14)p.m.shift();if(!me){p.nw=1;this.told=this.told||p;if(this.see===p&&Game.state==='phone'){p.nw=0;this.told=null;this.open(p,UI.nav.i)}}},
pay(p,v,t){if(v>0)Bank.move(round(v*100)/100,'From '+p.n,1);this.write(p,t)},
// ---- sending money: who, then how much
pick(back,i=0){const L=this.L.slice().sort((a,b)=>b.ask-a.ask||b.nw-a.nw);if(!L.length){Atm.box({title:'Send money',note:'You have nobody to send money to yet. Say hi to people in the street, have a chat and swap numbers.',items:[{t:'Back',go:back}],back});return}const n=8,pg=this.pg=min(this.pg||0,floor((L.length-1)/n));Atm.box({title:'Send money to…',i,note:Bank.note(1),items:[...L.slice(pg*n,pg*n+n).map(p=>({t:p.n,v:()=>p.ask?'needs RM '+p.ask:p.ow?'owes you RM '+RMS(p.ow):p.w,go:()=>this.much(p,()=>this.pick(back))})),...(L.length>n?[{t:'More people',go:()=>{this.pg=(pg+1)%ceil(L.length/n);this.pick(back)}}]:[]),{t:'Back',go:back}],back})},
much(p,back,i=0){const A=[...new Set([...(p.ask?[p.ask]:[]),10,20,50,100,200])];Atm.box({title:'How much for '+p.n+'?',i,note:Bank.note(1),items:[...A.map(n=>({t:'RM '+n,v:()=>n===p.ask?'just what is needed':'',go:()=>{if(this.send(p,n))back()}})),{t:'Back',go:back}],back})},
send(p,n){if(Bank.b<n){UI.toast('There is not that much in your account');Sound.nay();return false}Bank.move(-n,'To '+p.n,1);Sound.beep();setTimeout(()=>Sound.coin(),240);UI.toast('RM '+n+' sent to '+p.n);const S=this.ST[p.id];this.write(p,'You sent RM '+n,1);p.ask=0;
if(S&&S.b){const t=pick(S.b,random());this.later(p,t,7,n)}else if(S){this.later(p,pick(S.ok,random()),6);if(!S.never){p.ow=round((p.ow+n)*100)/100;p.due=Sky.day+S.d}}else{this.later(p,pick(this.TY,random()),6);p.ow=round((p.ow+n)*100)/100;p.due=Sky.day+1+floor(random()*2);p.late=0}Game.store();return true},
// ---- every new day: money comes back, or somebody needs help
day(){if(!Bank.o)return;const D=Sky.day;for(const p of this.L){if(p.ow>0&&D>=p.due){const S=this.ST[p.id],w=p.ow;if(S){this.pay(p,w+S.x,pick(S.pb,random()));p.ow=0}else if(p.c===2&&!p.late){p.late=1;p.due=D+3;this.write(p,pick(this.EX,random()))}else{p.ow=0;if(p.c===2)this.pay(p,round(w*50)/100,this.HF[0]);else if(p.c===0)this.pay(p,w+min(5,max(1,round(w*.1))),pick(this.PX,random()));else this.pay(p,w,pick(this.PB,random()))}}
if(p.ask&&D-p.ad>=3){p.ask=0;this.write(p,'Never mind about the money! My sister helped me.')}}
if(!this.L.some(p=>p.ask)&&random()<.4){const L=this.L.filter(p=>!p.ow&&p!==this.la&&(typeof p.id==='number'||this.WHY2[p.id]));if(L.length)this.beg(pick(L,random()))}},
beg(p){this.la=p;p.ask=pick([15,20,25,30,40,50,60],random());p.ad=Sky.day;this.write(p,pick(this.WHY2[p.id]||this.WHY,random()).replace('{n}',p.ask))},
// ---- on the phone
news(){return this.L.filter(p=>p.nw).length},
phone(i=0){this.see=null;Game.go('phone');const L=this.L.slice().sort((a,b)=>b.nw-a.nw||(b.m.length?b.m[b.m.length-1][0]:0)-(a.m.length?a.m[a.m.length-1][0]:0)),n=8,pg=this.pg=min(this.pg||0,max(0,floor((L.length-1)/n)));UI.menu({cls:'msg',title:'Messages',i,note:L.length?'':'Nobody here yet. Say hi to people in the street, have a chat and swap numbers.',items:[...L.slice(pg*n,pg*n+n).map((p,j)=>({t:p.n,v:()=>p.nw?'New message':p.w,go:()=>this.open(p)})),...(L.length>n?[{t:'More people',go:()=>{this.pg=(pg+1)%ceil(L.length/n);this.phone()}}]:[]),{t:'Back',go:()=>Phone.open()}],back:()=>Phone.open()})},
open(p,i=0){Atm.ph=1;this.see=p;p.nw=0;if(this.told===p)this.told=null;Game.go('phone');const T=el('div',{class:'thr'},...(p.m.length?p.m.slice(-7).map(m=>el('div',{class:m[1]?'me':''},el('small',{},m[0]===Sky.day?'Today':'Day '+m[0]),m[2])):[el('div',{},'No messages yet.')]));
const own=typeof p.id==='number',back=()=>this.phone(),bk=()=>this.open(p);UI.menu({cls:'msg',title:p.n,i:min(i,1),html:[T],note:[Mates.show(p),(p.w&&own?'You met in '+p.w+'. ':'')+(p.ow?p.n+' owes you RM '+RMS(p.ow)+'.':''),Bank.o?'':'Open a savings account at a bank or a cash machine to send money.'].filter(Boolean).join('\n'),items:[...(p.ask?[{t:'Send RM '+p.ask,go:()=>{if(!Bank.o)Bank.need();else if(this.send(p,p.ask))bk()}},{t:'Sorry, not today',go:()=>{p.ask=0;this.write(p,'Sorry, not today.',1);this.later(p,pick(this.NO,random()),4);bk()}}]:[]),...Mates.rows(p,bk),{t:'Send money',go:()=>{if(!Bank.o)Bank.need();else this.much(p,bk)}},...(own?[{t:'Delete the number',go:()=>UI.sure('Delete '+p.n+'?',p.ow?'You will not get your RM '+RMS(p.ow)+' back.':'',()=>{this.drop(p);this.phone()},bk)}]:[]),{t:'Back',go:back}],back})},
tick(dt){for(let i=this.Q.length-1;i>=0;i--)if(Game.t>=this.Q[i][0]){const[,p,t,v]=this.Q.splice(i,1)[0];if(v)Bank.move(v,'From '+p.n,1);if(this.L.includes(p))this.write(p,t)}
if(this.told&&Game.state==='play'&&!UI.busy&&!Act.now&&!Game.photo){const p=this.told;this.told=null;if(p.nw){Sound.ding();UI.toast('New message from '+p.n+' · '+In.key('phone')+' opens your phone',3.4)}}}};
Phone.apps.push({t:'Messages',on:()=>Pals.L.length>0,v:()=>{const n=Pals.news();return n?n+(n>1?' new messages':' new message'):Pals.L.length+(Pals.L.length>1?' people':' person')},go:()=>Pals.phone()});
Game.when('day',()=>Pals.day());Game.when('tick',dt=>Pals.tick(dt));
Game.when('begin',()=>{const s=Game.save.pals||{};Pals.L=(s.L||[]).map(p=>Object.assign({},p,{m:(p.m||[]).slice()}));Pals.no=s.no||1;Pals.Q=[];Pals.told=null;for(const id in Pals.AT)if(Pals.AT[id](Story))Pals.meet(id)});
Game.when('save',s=>{for(const q of Pals.Q)if(s.bank)s.bank.b=round((s.bank.b+q[3])*100)/100;s.pals={L:Pals.L,no:Pals.no}});
