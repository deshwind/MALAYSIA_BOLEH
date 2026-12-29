'use strict';
// ------------------------------------------------------------------ choosing where to get off, for every train in the city: the list of stops when you board, the small line map while you ride, and the voice that tells you when it is your stop
const Trip={dest:null,o:null,ln:null,
// where you can change to another train
CH:{'KL Monorail':{'Bukit Bintang':'MRT','Hang Tuah':'LRT','Bukit Nanas':'LRT Dang Wangi','Maharajarela':'MRT Merdeka'},'LRT Ampang Line':{'Hang Tuah':'monorail','Plaza Rakyat':'MRT Merdeka','Masjid Jamek':'Kelana Jaya Line'},'LRT Kelana Jaya Line':{'Pasar Seni':'MRT','Masjid Jamek':'Ampang Line','Dang Wangi':'monorail'},'MRT Kajang Line':{'Pasar Seni':'LRT','Merdeka':'LRT Plaza Rakyat','Bukit Bintang':'monorail'}},
// o: label, col, from, L [{n name, k how many stops}], hold (keeps the train at the platform), go(name)
ask(o){this.o=o;Sound.ding();Game.go('menu');const c=this.CH[o.label]||{},stop=()=>{this.o=null},R=o.L.map(s=>({t:el('div',{class:'st'},s.n,...(c[s.n]?[el('small',{},'Change here for the '+c[s.n])]:[])),v:()=>s.k+(s.k>1?' stops':' stop'),go:()=>{stop();UI.play();o.go(s.n)}}));
UI.menu({cls:'trip',title:'Where do you want to go?',note:'RM 2 to any stop. '+(o.note||'For stations the other way, use the other platform.'),items:[...R,{t:'Not now',go:()=>{stop();UI.play()}}],back:()=>{stop();UI.play()}});const s=$('#scr'),m=s.querySelector('.menu');s.style.setProperty('--lc',o.col);const I=m.querySelectorAll('.mi');I[I.length-1].classList.add('no');I[0].classList.add('f');if(I.length>1)I[I.length-2].classList.add('l');m.prepend(el('div',{class:'ln'},el('b',{},o.label),el('span',{},'You are at '+o.from)))},
// ---- on the way
begin(o){this.dest=o.stops[o.stops.length-1];this.label=o.label;this.ln=o;const e=this.box||(this.box=$('#hud').appendChild(el('div',{id:'trip',class:'card'})));e.hidden=false;$('#toasts').classList.add('lo');e.style.setProperty('--lc',o.col);e.replaceChildren(el('b',{},o.label),el('div',{class:'tl'},...o.stops.map((n,i)=>el('div',{class:'ts'+(i===o.stops.length-1?' end':'')},el('i',{}),el('span',{},n)))));this.mark(o.stops[0],0)},
// at: standing there (or not yet left), otherwise on the way to it
mark(n,go){const o=this.ln;if(!o)return;const i=o.stops.indexOf(n);if(i<0)return;[...this.box.querySelectorAll('.ts')].forEach((e,j)=>{e.classList.toggle('on',j<i||!go&&j===i);e.classList.toggle('now',!go&&j===i);e.classList.toggle('next',!!go&&j===i)})},
end(){this.dest=null;this.ln=null;this.told=null;if(this.box){this.box.hidden=true;$('#toasts').classList.remove('lo')}},
// the train leaves for the next station
leave(n){if(this.dest&&this.was===this.dest){this.end();Sound.ding();UI.toast('That was your stop! You can get off at the next one.',4);this.was=null;return}Sound.ding();if(!n)return;UI.toast('Next station: '+n+(this.dest===n?'. This is your stop.':'.'),4);this.mark(n,1);this.told=n===this.dest?n:null},
// it stands at a station
arrive(n,label){this.was=n;this.mark(n,0);Sound.ding();if(this.dest===n){setTimeout(()=>Sound.ding(),900);UI.banner(n,'This is your stop',4)}else UI.banner(n,this.dest?'Stay on. Your stop is '+this.dest:label,2.6)},
say(n){return'Get off at '+n+(this.dest===n?' · your stop':'')}};
Game.when('tick',()=>{const o=Trip.o;if(!o)return;if(Game.state!=='menu')Trip.o=null;else o.hold()});
