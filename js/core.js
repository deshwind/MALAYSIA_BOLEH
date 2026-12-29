'use strict';
// small helpers used everywhere
const {sin,cos,abs,min,max,floor,ceil,round,sqrt,atan2,hypot,pow,random,sign,exp}=Math,PI=Math.PI,TAU=PI*2;
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const wrap=a=>{a=(a+PI)%TAU;return a<0?a+PI:a-PI},turn=(a,b,k)=>a+wrap(b-a)*k,damp=(a,b,k,dt)=>b+(a-b)*exp(-k*dt);
const H=(a,b=0,c=0)=>{let h=Math.imul(a|0,374761393)^Math.imul(b|0,668265263)^Math.imul(c|0,1274126177);h=Math.imul(h^h>>>13,1274126177);h=Math.imul(h^h>>>16,2246822519);return((h^h>>>13)>>>0)/4294967296};
const RND=s=>{s=s|0;const f=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};f.r=(a,b)=>a+(b-a)*f();f.i=(a,b)=>floor(a+(b-a+1)*f());f.p=l=>l[floor(f()*l.length)];return f};
const pick=(l,h)=>l[floor(h*l.length)%l.length],$=s=>document.querySelector(s);
const dec=(a,m=10,o=0)=>{let x=a[o],z=a[o+1];const Q=[[x/m,z/m]];for(let i=o+2;i<a.length;i+=2){x+=a[i];z+=a[i+1];Q.push([x/m,z/m])}return Q};
const RGBC=new Map(),rgb=h=>{if(typeof h!=='string')return rgb0(h);let c=RGBC.get(h);if(!c)RGBC.set(h,c=Object.freeze(rgb0(h)));return c},rgb0=h=>typeof h==='number'?[h>>16&255,h>>8&255,h&255]:h[0]==='#'?(h=h.length===4?h.replace(/#(.)(.)(.)/,'#$1$1$2$2$3$3'):h,[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]):h;
const cmix=(a,b,t)=>{a=rgb(a);b=rgb(b);return[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)]},cmul=(a,k)=>{a=rgb(a);return[min(255,a[0]*k),min(255,a[1]*k),min(255,a[2]*k)]};
const css=c=>typeof c==='string'?c:(c=rgb(c),`rgb(${c[0]|0},${c[1]|0},${c[2]|0})`);
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
// polygons are lists of [x,z]; the ground is y=0, metres
const area2=P=>{let a=0;for(let i=0,j=P.length-1;i<P.length;j=i++)a+=P[j][0]*P[i][1]-P[i][0]*P[j][1];return a/2};
const inside=(P,x,z)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if(a[1]>z!==b[1]>z&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
const segd=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz,t=l?clamp(((x-a[0])*dx+(z-a[1])*dz)/l):0;return[hypot(x-a[0]-dx*t,z-a[1]-dz*t),t]};
const plen=P=>{let l=0;for(let i=1;i<P.length;i++)l+=hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);return l};
// a line you can walk along: at(s) gives [x,z,heading x,heading z]
class Path{constructor(P){this.P=P;this.S=[0];for(let i=1;i<P.length;i++)this.S.push(this.S[i-1]+hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));this.L=this.S[P.length-1]}
seg(s){let a=0,b=this.S.length-2;while(a<b){const m=a+b+1>>1;if(this.S[m]<=s)a=m;else b=m-1}return a}
at(s){s=clamp(s,0,this.L);const i=this.seg(s),a=this.P[i],b=this.P[i+1]||a,l=this.S[i+1]-this.S[i]||1,t=(s-this.S[i])/l;return[mix(a[0],b[0],t),mix(a[1],b[1],t),(b[0]-a[0])/l,(b[1]-a[1])/l]}
near(x,z,s0=0,s1=1e9){let bd=1e9,bs=0;for(let i=1;i<this.P.length;i++){if(this.S[i]<s0||this.S[i-1]>s1)continue;let[d,t]=segd(x,z,this.P[i-1],this.P[i]),s=mix(this.S[i-1],this.S[i],t);if(s<s0||s>s1){s=clamp(s,s0,s1);const l=(this.S[i]-this.S[i-1])||1,k=(s-this.S[i-1])/l;d=hypot(mix(this.P[i-1][0],this.P[i][0],k)-x,mix(this.P[i-1][1],this.P[i][1],k)-z)}if(d<bd){bd=d;bs=s}}return[bs,bd]}}
// moves every edge of a polygon inwards by its own distance; returns null when it cannot be done cleanly
function inset(P,D){const n=P.length,O=[],E=[];for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],l=hypot(b[0]-a[0],b[1]-a[1])||1e-6,dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l,d=typeof D==='number'?D:D[i];E.push([a[0]-dz*d,a[1]+dx*d,dx,dz,l])}
for(let i=0;i<n;i++){const p=E[(i+n-1)%n],q=E[i],c=p[2]*q[3]-p[3]*q[2];if(abs(c)<.05){const d=typeof D==='number'?D:(D[i]+D[(i+n-1)%n])/2;O.push([P[i][0]-q[3]*d,P[i][1]+q[2]*d]);continue}const t=((q[0]-p[0])*q[3]-(q[1]-p[1])*q[2])/c;O.push([p[0]+p[2]*t,p[1]+p[3]*t])}
for(let i=0;i<n;i++){const a=O[i],b=O[(i+1)%n],e=E[i];if(((b[0]-a[0])*e[2]+(b[1]-a[1])*e[3])<e[4]*.12)return null;if(hypot(a[0]-P[i][0],a[1]-P[i][1])>9)return null}return O}
