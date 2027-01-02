'use strict';
// ------------------------------------------------------------------ bus stops: the real name, the number of the stop and the buses that call there
const Halte={C:{G:['#2f9e4f','GREEN'],P:['#7b3fa0','PURPLE'],R:['#d8342c','RED'],B:['#1f6fc4','BLUE'],O:['#ee7d1e','ORANGE']},
// where there is no shelter in the real street only the pole stands
before(){this.cut=[0,0];const d=City.d,F=this.F=[];for(const k in HALTE){const h=HALTE[k],[X,Z]=k.split(',').map(Number);d.props.push([h[4]?'halt':'stop',X,Z,h[6]])}for(const p of d.props)if(p[0]==='stop'||p[0]==='halt'){const s=p[0]==='stop',x=p[1]/10,z=p[2]/10,a=p[3]/100;F.push([x,z,sin(a),cos(a),s?3:.6,s?1.3:.6,s?1.6:.6])}
// nothing else may stand where people wait
const in_=(x,z,m)=>F.some(f=>{const u=x-f[0],v=z-f[1];if(abs(u)>6||abs(v)>6)return false;const a=u*f[3]-v*f[2],b=u*f[2]+v*f[3];return abs(a)<f[4]+m&&b>-f[5]-m&&b<f[6]+m});
for(const t of d.trees)if(t[3]&&in_(t[0]/10,t[1]/10,.25)){t[3]=0;this.cut[0]++}const n=d.props.length;d.props=d.props.filter(p=>/^(stop|halt|taxi)$/.test(p[0])||!in_(p[1]/10,p[2]/10,p[0]==='lamp'?-.25:.1));this.cut[1]=n-d.props.length;
},
// later things on the pavement (planters, signs, stalls) keep away too
keep(){for(const f of this.F)for(let a=-f[4]-.4;a<=f[4]+.4;a+=.5)for(let b=-f[5]-.4;b<=f[6]+.4;b+=.5)Street.K.add(floor(f[0]+a*f[3]+b*f[2])*8192+floor(f[1]-a*f[2]+b*f[3]))},
// colours of the bus lines by their first figure
K:{1:'#8a6d3b',2:'#6d9e2f',3:'#c8322b',4:'#7a4a9e',5:'#1b8f93',6:'#2b6cb8',7:'#e0761f',8:'#4d6277'},
// the red pin with a bus in it; on the tour stops it is a flag
pin(x,a,b,s,c){x.fillStyle=c;x.beginPath();x.arc(a,b,s*.5,0,TAU);x.fill();x.beginPath();x.moveTo(a-s*.4,b+s*.28);x.lineTo(a,b+s*.95);x.lineTo(a+s*.4,b+s*.28);x.closePath();x.fill();x.fillStyle='#ffffff';x.beginPath();x.arc(a,b,s*.4,0,TAU);x.fill();x.fillStyle=c;x.beginPath();x.roundRect(a-s*.24,b-s*.24,s*.48,s*.42,s*.07);x.fill();x.fillRect(a-s*.19,b+s*.15,s*.1,s*.12);x.fillRect(a+s*.09,b+s*.15,s*.1,s*.12);x.fillStyle='#ffffff';x.fillRect(a-s*.18,b-s*.15,s*.36,s*.15);for(const k of[-.13,.13]){x.beginPath();x.arc(a+k*s,b+s*.09,s*.035,0,TAU);x.fill()}},
L(h){return[...h[2].split(' ').filter(Boolean).map(v=>[v,this.K[v[0]]||'#1f5fae','every '+(8+H1(v)%5*3)+' min']),...[...h[3]].map(v=>[this.C[v][1],this.C[v][0],'free city bus'])]},
// the white sign on the pole: pin, number of the stop, lines
flag(x,r,h){const[X,Y,w,H]=r,t=h[5],F='700 #px Arial,Helvetica',c=t?'#c8322b':'#c62f3a';x.fillStyle='#fbfbf8';x.fillRect(X,Y,w,H);this.pin(x,X+w*.5,Y+w*.33,w*.5,c);if(t){Street.text(x,'TOUR BUS',X+w*.5,Y+w*1.02,w*.86,w*.19,c,F);x.fillStyle=c;x.fillRect(X,Y+w*1.15,w,H-w*1.15);Street.text(x,t,X+w*.5,Y+w*1.15+(H-w*1.15)*.54,w*.7,(H-w*1.15)*.8,'#ffffff',F);return}
Street.text(x,h[1]||'BUS STOP',X+w*.5,Y+w*.98,w*.84,w*.22,c,F);const L=this.L(h),n=L.length;if(!n){x.fillStyle=c;x.fillRect(X,Y+w*1.15,w,H-w*1.15);Street.text(x,'BUS STOP',X+w*.5,Y+w*1.15+(H-w*1.15)*.54,w*.86,w*.2,'#ffffff',F);return}
const k=n>6?3:n>1?2:1,R=Math.ceil(min(n,12)/k),cw=w*.92/k,y1=Y+w*1.12,ch=min(w*.26,(Y+H-w*.03-y1)/R),y0=y1+(Y+H-w*.03-y1-R*ch)/2;L.slice(0,12).forEach((v,i)=>{const a=X+w*.04+(i%k+.5)*cw,b=y0+(floor(i/k)+.5)*ch;x.fillStyle=v[1];x.fillRect(a-cw*.46,b-ch*.44,cw*.92,ch*.88);Street.text(x,v[0],a,b+ch*.04,cw*.84,ch*.72,'#ffffff',F)})},
// the board in its frame at the end of the shelter: every line and how often it comes
list(x,r,h){const[X,Y,w,H]=r,F='700 #px Arial,Helvetica';x.fillStyle='#fbfbf8';x.fillRect(X,Y,w,H);this.pin(x,X+w*.13,Y+H*.065,H*.085,'#c62f3a');x.textAlign='left';x.textBaseline='middle';x.fillStyle='#c62f3a';Street.fit(x,h[1]||'BUS STOP',F,w*.66,H*.05);x.fillText(h[1]||'BUS STOP',X+w*.26,Y+H*.05);x.fillStyle='#23262e';Street.fit(x,h[0],F,w*.68,H*.066);x.fillText(h[0],X+w*.26,Y+H*.115);x.fillStyle='#d9d5ca';x.fillRect(X+w*.06,Y+H*.17,w*.88,H*.006);
const L=this.L(h).slice(0,12);if(!L.length){Street.text(x,'BUSES STOP HERE',X+w/2,Y+H*.42,w*.8,H*.07,'#23262e',F);Street.text(x,'6 am to 11:30 pm',X+w/2,Y+H*.52,w*.7,H*.05,'#5a6067',F);return}const ch=min(H*.085,H*.79/L.length);L.forEach(([a,k,t],i)=>{const v=Y+H*.19+i*ch;x.fillStyle=k;x.fillRect(X+w*.07,v+ch*.08,w*.32,ch*.82);Street.text(x,a,X+w*.23,v+ch*.52,w*.28,ch*.62,'#ffffff',F);x.textAlign='left';x.fillStyle='#3a4148';Street.fit(x,t,'600 #px Arial,Helvetica',w*.5,ch*.56);x.fillText(t,X+w*.44,v+ch*.52)})},
// the yellow box on the road where the bus stops, with the word in it for the driver
road(){let n=0;const YE='#f2b530',R=(x,z)=>City.road(x,z),W=2.5;for(const f of this.F){const[x,z,s,c]=f,k=(a,b=0)=>{for(let t=0;t<7;t+=.1)if(R(x+s*t+c*a,z+c*t-s*a))return t;return 9},o=k(0),L=6;if(o>6||[-L,-L/2,L/2,L].some(a=>abs(k(a)-o)>.45))continue;const P=(a,b)=>[x+s*(o+.28+b)+c*a,z+c*(o+.28+b)-s*a];let ok=1;for(let a=-L-.5;a<=L+.5&&ok;a+=1)for(const b of[.1,1.2,W+.35])if(!R(...P(a,b)))ok=0;if(!ok||City.d.cross.some(q=>hypot(q[0]/10-x,q[1]/10-z)<L+4.5))continue;n++;
const G=City.pg(x,z),q=(a0,b0,a1,b1)=>{const A=P(a0,b0),B=P(a1,b0),C=P(a1,b1),D=P(a0,b1),y=.0215;G.q([D[0],y,D[1]],[C[0],y,C[1]],[B[0],y,B[1]],[A[0],y,A[1]],YE)};for(let a=-L;a<L-.1;a+=1.5)q(a,W,a+.95,W+.13);for(const a of[-L,L-.13])q(a,0,a+.13,W);
// the letters stand up for somebody who drives on the left: up is where the bus is going
const lw=.56,lh=1.55,T=.12,V=.17,g0=(W-3*lw-.24)/2,bar=(i,x0,y0,x1,y1)=>{const b=g0+i*(lw+.12);q(y0-lh/2,b+x0,y1-lh/2,b+x1)};
for(const[i,l]of[[0,[[0,0,T,lh],[T,0,lw-.07,V],[T,lh/2-V/2,lw-.07,lh/2+V/2],[T,lh-V,lw-.07,lh],[lw-T,V*.6,lw,lh/2-V*.35],[lw-T,lh/2+V*.35,lw,lh-V*.6]]],[1,[[0,V*.6,T,lh],[lw-T,V*.6,lw,lh],[.05,0,lw-.05,V]]],[2,[[.05,0,lw-.05,V],[.05,lh/2-V/2,lw-.05,lh/2+V/2],[.05,lh-V,lw-.05,lh],[lw-T,V*.6,lw,lh/2],[0,lh/2,T,lh-V*.6],[0,V*.6,T,V*1.7],[lw-T,lh-V*1.7,lw,lh-V*.6]]]])for(const e of l)bar(i,...e)}this.boxes=n},
// called for every stop that is close enough to be drawn
put(k,x,g,s,slot,uv,X,Z,yaw){const h=HALTE[round(X*10)+','+round(Z*10)];if(!h)return;s.at(X,.14,Z,yaw);const S=k==='stop',a=S?-2.62:0,z=S?.44:0,r=slot(.56,.94,2.6);if(r){this.flag(x,r,h);const u=uv(r);for(const e of[1,-1])s.pic([a-.28*e,2.05,z+.056*e],[a+.28*e,2.05,z+.056*e],[a+.28*e,2.99,z+.056*e],[a-.28*e,2.99,z+.056*e],u,NIGHT)}
if(!S)return;const b=slot(3.2,.27,1.8);if(b){x.fillStyle='#fbfbf8';x.fillRect(...b);this.pin(x,b[0]+b[3]*.62,b[1]+b[3]*.38,b[3]*.58,'#c62f3a');Street.text(x,h[0],b[0]+b[2]*.53,b[1]+b[3]*.54,b[2]*.8,b[3]*.74,'#23262e','700 #px Arial,Helvetica');const u=uv(b);s.pic([-1.6,2.47,.975],[1.6,2.47,.975],[1.6,2.74,.975],[-1.6,2.74,.975],u,NIGHT)}
const l=slot(.84,1.3,1.7);if(l){this.list(x,l,h);s.pic([.99,.92,-.518],[1.83,.92,-.518],[1.83,2.22,-.518],[.99,2.22,-.518],uv(l),NIGHT)}}};
const H1=s=>{let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h};
// the shelter: steel posts with arms, a curved steel roof, two rails to lean on instead of a wall, a steel bench, the board in its frame and the sign at the left end
Props.stop=g=>{const ST='#b4bbbf',DK='#7c858b';for(const x of[-1.9,0,1.9]){g.cyl(x,0,-.6,.055,.055,2.55,9,ST,SOLID,{aob:.7});g.bar([x,1.95,-.6],[x,2.62,.3],.032,6,ST);g.bar([x,2.55,-.6],[x,2.62,.8],.035,6,ST)}const n=8,P=t=>[2.5+.34*sin(t*PI*.72+.25),-.98+1.9*t];for(let i=0;i<n;i++){const[a,b]=P(i/n),[c,d]=P((i+1)/n);g.q([-2.3,a,b],[-2.3,c,d],[2.3,c,d],[2.3,a,b],'#dfe4e5',SOLID);g.q([-2.3,a-.05,b],[2.3,a-.05,b],[2.3,c-.05,d],[-2.3,c-.05,d],'#c3cacd',SOLID,.8);for(const e of[1,-1]){const x=2.3*e,F=[[x,a-.05,b],[x,c-.05,d],[x,c,d],[x,a,b]];g.q(...(e>0?[F[1],F[0],F[3],F[2]]:F),DK,SOLID)}}
for(const t of[.25,.5,.75]){const[a,b]=P(t);g.bar([-2.28,a+.015,b],[2.28,a+.015,b],.014,4,DK)}{const[a,b]=P(1);g.box(-2.3,a-.05,b-.03,2.3,a+.01,b+.01,DK,SOLID,{skip:''})}g.box(-1.64,2.44,.9,1.64,2.77,.965,DK,SOLID,{skip:''});
for(const y of[.62,1.02])g.bar([-1.9,y,-.6],[.9,y,-.6],.026,7,ST);for(const z of[-.36,-.24,-.12])g.bar([-1.7,.5,z],[.72,.5,z],.034,7,ST);for(const x of[-1.5,.5]){g.cyl(x,0,-.24,.03,.03,.47,7,DK,SOLID,{aob:.7});g.bar([x,.46,-.38],[x,.46,-.1],.02,5,DK)}
g.box(.94,.3,-.6,1.88,2.28,-.53,DK,SOLID,{skip:''});g.cyl(-2.62,0,.44,.045,.04,3.05,8,ST,SOLID,{aob:.7});g.box(-2.93,2.02,.387,-2.31,3.02,.493,'#eef0f0',SOLID,{skip:''})};
Props.halt=g=>{g.cyl(0,0,0,.05,.042,3.05,8,'#b4bbbf',SOLID,{aob:.7});g.lathe(0,0,0,[[.16,0],[.16,.05],[.06,.1]],8,'#7c858b',SOLID,{aob:.7});g.box(-.31,2.02,-.053,.31,3.02,.053,'#eef0f0',SOLID,{skip:''})};
World.P.halt=[.1];Smash.K.halt=[4,.1,8,.06,1];
{const c=Street.clearStairs;Street.clearStairs=function(...a){const r=c.apply(this,a);Halte.keep();return r}}
{const b=West.before;West.before=function(){b.call(this);Halte.before()}}
{const p=City.paint;City.paint=function(){p.call(this);Halte.road()}}
{const i=Cars.init;Cars.init=function(...a){const r=i.apply(this,a),n=this.parked.length;this.parked=this.parked.filter(c=>!Halte.F.some(f=>hypot(f[0]-c.x,f[1]-c.z)<8));Halte.cut.push(n-this.parked.length);return r}}
