'use strict';
// ------------------------------------------------------------------ keyboard, mouse and controller
const In={k:{},hits:new Set(),mx:0,my:0,wheel:0,lock:false,pad:null,pb:[],usePad:false,sens:1,inv:false,
B:{fwd:['KeyW'],back:['KeyS'],left:['KeyA'],right:['KeyD'],run:['ShiftLeft','ShiftRight'],jump:['Space'],use:['KeyE'],car:['KeyF'],map:['KeyM'],phone:['ArrowUp','KeyP','Tab'],taxi:['KeyT'],photo:['KeyC'],pause:['Escape'],horn:['KeyH'],radio:['KeyR'],bike:['KeyB'],skip:['KeyK'],light:['KeyL'],ok:['Enter','KeyE','Space'],no:['Escape','Backspace'],up:['ArrowUp','KeyW'],down:['ArrowDown','KeyS'],prev:['ArrowLeft','KeyA'],next:['ArrowRight','KeyD'],shoot:['Mouse0','Enter'],k1:['Digit1','Numpad1'],k2:['Digit2','Numpad2'],k3:['Digit3','Numpad3'],k4:['Digit4','Numpad4'],zoomin:['Equal'],zoomout:['Minus'],camera:['KeyV']},
// controller buttons: 0 A 1 B 2 X 3 Y 4 LB 5 RB 6 LT 7 RT 8 back 9 start 10 LS 11 RS 12-15 cross
G:{jump:[0],use:[2],car:[3],map:[8],pause:[9],phone:[12],photo:[13],horn:[10],radio:[15],bike:[14],run:[5],ok:[0],no:[1],up:[12],down:[13],prev:[14],next:[15],shoot:[7],skip:[1],camera:[11],taxi:[2],k1:[2],k2:[3],k3:[0],k4:[1]},
init(c){this.c=c;const h=e=>{if(e.code==='Tab'||e.code==='Space'||/^Arrow/.test(e.code))e.preventDefault();if(e.repeat||e.ctrlKey&&e.code!=='ControlLeft')return;this.usePad=false;this.k[e.code]=1;this.hits.add(e.code);Sound.wake()};addEventListener('keydown',h);addEventListener('keyup',e=>{this.k[e.code]=0});addEventListener('blur',()=>{this.k={};if(Game.state==='play')UI.pause()});
c.addEventListener('mousedown',e=>{Sound.wake();this.usePad=false;this.k['Mouse'+e.button]=1;this.hits.add('Mouse'+e.button);if(Game.state==='play'&&!document.pointerLockElement)this.grab()});addEventListener('mouseup',e=>{this.k['Mouse'+e.button]=0});
addEventListener('mousemove',e=>{if(this.lock){this.mx+=clamp(e.movementX,-250,250);this.my+=clamp(e.movementY,-250,250)}});addEventListener('wheel',e=>{this.wheel+=sign(e.deltaY)},{passive:true});
document.addEventListener('pointerlockchange',()=>{const was=this.lock;this.lock=document.pointerLockElement===c;if(was&&!this.lock&&Game.state==='play'&&!this.free)UI.pause()});addEventListener('contextmenu',e=>e.preventDefault())},
grab(){try{const p=this.c.requestPointerLock();if(p&&p.catch)p.catch(()=>{})}catch(e){}},
let(){if(document.pointerLockElement){this.free=true;document.exitPointerLock();setTimeout(()=>this.free=false,80)}},
poll(){let g=null;try{for(const p of navigator.getGamepads())if(p&&p.connected&&p.mapping==='standard'){g=p;break}}catch(e){}this.pad=g;if(!g)return;const b=g.buttons.map(q=>q.pressed||q.value>.5?1:0);b.forEach((v,i)=>{if(v&&!this.pb[i]){this.hits.add('P'+i);this.usePad=true;Sound.wake()}});this.pb=b;if(hypot(g.axes[0],g.axes[1])>.4||hypot(g.axes[2],g.axes[3])>.4)this.usePad=true},
on(a){for(const c of this.B[a]||[])if(this.k[c])return true;if(this.pad)for(const i of this.G[a]||[])if(this.pb[i])return true;return false},
hit(a){for(const c of this.B[a]||[])if(this.hits.has(c))return true;for(const i of this.G[a]||[])if(this.hits.has('P'+i))return true;return false},
eat(a){for(const c of this.B[a]||[])this.hits.delete(c);for(const i of this.G[a]||[])this.hits.delete('P'+i)},
ax(i,d=.16){if(!this.pad)return 0;const v=this.pad.axes[i]||0;return abs(v)<d?0:sign(v)*(abs(v)-d)/(1-d)},
trig(i){return this.pad&&this.pad.buttons[i]?this.pad.buttons[i].value:0},
move(){const A=Game.state==='map'||Me.keys,a1=c=>A&&this.k[c];let x=(this.on('right')||a1('ArrowRight')?1:0)-(this.on('left')||a1('ArrowLeft')?1:0),y=(this.on('fwd')||a1('ArrowUp')?1:0)-(this.on('back')||a1('ArrowDown')?1:0);const l=hypot(x,y);if(l>1){x/=l;y/=l}const a=this.ax(0),b=-this.ax(1);if(hypot(a,b)>hypot(x,y)){x=a;y=b}return[x,y]},
look(dt){const s=.0022*this.sens,x=this.mx*s+this.ax(2)*2.9*dt*this.sens,y=(this.my*s+this.ax(3)*1.9*dt*this.sens)*(this.inv?-1:1);this.mx=this.my=0;return[x,y]},
end(){this.hits.clear();this.wheel=0},
// what to press, in words
key(a){if(this.usePad){const i=(this.G[a]||[])[0];return['A','B','X','Y','LB','RB','LT','RT','Back','Start','L3','R3','↑','↓','←','→'][i]||'?'}const c=(this.B[a]||[''])[0];return c.replace(/^Key|^Digit/,'').replace('Escape','Esc').replace('ShiftLeft','Shift').replace('Mouse0','Click').replace(/^Arrow/,'')}};
