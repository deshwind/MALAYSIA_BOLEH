'use strict';
// ------------------------------------------------------------------ rush hour: how full the streets are, slow queues on the big roads, motorbikes between the cars, a blocked lane
const Jam={v:0,t:0,
// the big roads that are famous for it (the rest goes by the size of the road)
W:{'Jalan Sultan Ismail':1,'Jalan Bukit Bintang':1,'Jalan Imbi':1,'Jalan Tun Razak':1,'Jalan Ampang':.95,'Jalan Pudu':.95,'Jalan Raja Chulan':.88,'Jalan Tun Perak':.9,'Jalan Kinabalu':.9,'Jalan Kuching':.9,'Jalan Hang Tuah':.88,'Jalan Tuanku Abdul Rahman':.85,'Jalan Raja Laut':.85,'Jalan Tun Tan Cheng Lock':.85,'Jalan Sultan Hishamuddin':.8,'Jalan Tun Sambanthan':.8,'Jalan P. Ramlee':.7,'Jalan Pinang':.65,'Jalan Parlimen':.7,'Jalan Raja Muda Abdul Aziz':.7,'Jalan Dang Wangi':.7},
// 1 in the middle of rush hour, 0 far away from it
rush(h=Sky.hour){const b=(a,b,c,d)=>smooth(a,b,h)*(1-smooth(c,d,h));return max(b(7,7.5,9.4,10),b(16.6,17.1,19.8,20.5))},
// how many cars there are, against a normal day
full(h=Sky.hour){return keyed([[0,.6],[1.5,.4],[5,.35],[6.4,.75],[7.2,1],[20.5,1],[22.5,.85],[24,.6]],h)},
now(){const h=Sky.hour,r=this.rush(h),w=Sky.rain*(h>6.5&&h<22.5?1:.25);return clamp(r+w*(r>.3?.25:.55))},
// 0 free, 1 stuck: for one direction of one road
at(e,d=1){if(e.jw===undefined){const n=City.d.names[e.nm];e.jw=e.fly?.35:(n&&this.W[n])??[.6,.5,.28,0][min(3,e.k)];const a=e.p.at(0),b=e.p.at(e.p.L),x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,D=hypot(x+300,z+250)||1;e.jc=((b[0]-a[0])*(-300-x)+(b[1]-a[1])*(-250-z))/((e.p.L||1)*D)}if(!e.jw||this.v<.03)return 0;
// in the morning everybody drives into the city, in the evening out of it
const c=e.one?0:e.jc*d*(Sky.hour<13?1:-1);return clamp(this.v*e.jw*(1+.35*clamp(c*1.5,-1,1)))},
more(){return this.full()*(1+2.5*this.v)},
// how many cars fit this side of the road right now
fit(e,d){const j=this.at(e,d),L=max(0,e.p.L-Cars.trim(e,e.a)-Cars.trim(e,e.b)),m=Cars.lanes(e,d);return L*m*([.03,.022,.016,.012][min(3,e.k)]+.075*j)},
update(dt){if((this.t-=dt)<0){this.t=.4;const g=this.force??this.now();this.v=this.set1?g:this.v+clamp(g-this.v,-.04,.06);this.set1=0;Cars.more=this.more();if(abs(Sky.hour-(this.h0??Sky.hour))>.3)this.set1=1,this.t=0;this.h0=Sky.hour}},
clear(){this.set1=1;this.t=0;this.update(0)}};
Object.assign(Cars,{more:1,
goal(){return round(this.want*this.thin*this.more)},
// stop and go: slow waves that run backwards through the queue
crawl(c,vmax){const e=c.e,j=c.lk?0:Jam.at(e,c.d);if(j<.12)return vmax;const w=.5+.5*sin((c.s+Game.t*3.4+e.i*7+c.l*9)*.19),k=1.7+3.6*w*w;return mix(vmax,min(vmax,k+1.6*(1-j)),smooth(.12,.7,j))},
// ---- motorbikes ride between the slow cars and wait in front of them at a red light
// where a lane really is (it bends a little around the pillars), and whether a motorbike fits between two lanes for the next metres
lat(e,d,l,s){return this.off(e,l)+(e.tab?Median.move(e,d,l,s):0)},
slot(c,l){const e=c.e,L=e.p.L;if(!e.tab)return e.lw>2.7;for(let k=-3;k<=12;k+=3){const s=clamp(c.s+k,0,L);if(abs(this.lat(e,c.d,l,s)-this.lat(e,c.d,c.l,s))<2.75)return false}return true},
thread(c,dt,far){const e=c.e,m=this.lanes(e,c.d);let slow=null,sg=1e9;for(const o of e.cars){if(o===c||o.d!==c.d||o.k==='moto'||abs(o.l-c.l)>0)continue;const g=o.s-c.s-o.K.L-c.K.L;if(g>-2*o.K.L-1&&g<15&&o.v<4.2&&g<sg){sg=g;slow=o}}
if(slow)c.fl2=Game.t+1.4;const on=c.fl2>Game.t;if(!on){c.ft=0;return 0}c.r0??(c.r0=random());if(m>1){if(c.ft!==1&&c.ft!==-1||c.l+c.ft<0||c.l+c.ft>=m||!this.slot(c,c.l+c.ft)){const a=[];if(c.l>0&&this.slot(c,c.l-1))a.push(-1);if(c.l<m-1&&this.slot(c,c.l+1))a.push(1);c.ft=a.length?a[floor(c.r0*a.length)]:0}}else c.ft=e.one?-e.lw/2+.35:-e.lw/2-.12;
// at the line there is room in front of the cars
if(far<2.6){if(c.fx===undefined)c.fx=(c.r0*7%1-.5)*e.lw*.62;return c.fx}c.fx=undefined;return m>1?(c.ft?(this.lat(e,c.d,c.l+c.ft,c.s)-this.lat(e,c.d,c.l,c.s))/2:0):c.ft},
// is the space beside me free, so that I can move over by m metres (left is plus)?
room2(c,m){const S=sin(c.y),K=cos(c.y);for(const o of this.list){if(o===c)continue;const dx=o.x-c.x,dz=o.z-c.z;if(abs(dx)>8||abs(dz)>8||abs((o.h||0)-(c.h||0))>2)continue;const fw=dx*S+dz*K,t=dx*K-dz*S,a=abs(cos(o.y-c.y)),w=o.K.W*a+o.K.L*(1-a)+c.K.W+.1,l=o.K.L*a+o.K.W*(1-a)+c.K.L+.3;if(abs(fw)<l&&abs(t-m)<w&&abs(t-m)<abs(t))return false}return true},
// a motorbike that rubs against a car moves away from it
away(c){const S=sin(c.y),K=cos(c.y);let l=0,r=0;for(const o of this.list){if(o===c)continue;const dx=o.x-c.x,dz=o.z-c.z;if(abs(dx)>6||abs(dz)>6||abs((o.h||0)-(c.h||0))>2)continue;const fw=dx*S+dz*K,t=dx*K-dz*S,a=abs(cos(o.y-c.y)),w=o.K.W*a+o.K.L*(1-a)+c.K.W+.06,n=o.K.L*a+o.K.W*(1-a)+c.K.L;if(abs(fw)>n)continue;const d=w-abs(t);if(d>0)t>0?r=max(r,d):l=max(l,d)}return clamp((l-r)*3,-.7,.7)},
// who is in front of me on my own road? only those I would really touch
lead(c,rem){const e=c.e,zip=rem<24&&c.nx,ca=c.as||0;let gap=1e9,lv=0,who=null;for(const o of e.cars){if(o===c||o.d!==c.d||o.rush)continue;const D=o.s-c.s;if(D<=0&&!(D===0&&o.l===c.l&&o.x<c.x)||D>90)continue;const oa=o.as||0;if(zip&&o.l!==c.l&&o.nx===c.nx&&o.nl===c.nl&&o.nd===c.nd&&D<20){const g=D-o.K.L-c.K.L;if(g<gap){gap=max(g,-.4);lv=o.v;who=o}continue}if(o.l!==c.l&&abs(oa)<.3&&abs(ca)<.3)continue;if(o.l===c.l&&abs(oa)<.3&&abs(ca)<.3||abs(this.lat(e,o.d,o.l,o.s)+oa-this.lat(e,c.d,c.l,o.s)-ca)<o.K.W+c.K.W+.04){const g=D-o.K.L-c.K.L;if(g<gap){gap=g;lv=o.v;who=o}}}if(zip)for(const o of this.N[c.d>0?e.b:e.a].on)if(o!==c&&!o.rush&&o.lk.to===c.nx&&o.lk.tl===c.nl&&o.lk.td===c.nd&&o.fe===e){const g=rem+o.s-o.K.L-c.K.L;if(g<gap&&g>-2){gap=max(g,-.4);lv=o.v;who=o}}return[gap,lv,who]},
// ---- a lane that is closed (roadworks, a broken-down car): everybody moves over, one by one
shut:[],
shutAt(e,d,l,s){let b=null;for(const q of this.shut)if(q.e===e&&q.d===d&&q.l===l&&q.s1>s&&(!b||q.s0<b.s0))b=q;return b},
merge(c,dt){const e=c.e,b=this.shutAt(e,c.d,c.l,c.s-2);c.mg=null;if(!b)return[1e9,0];const g=b.s0-c.s-c.K.L-.9;if(g>62)return[1e9,0];const m=this.lanes(e,c.d),L=c.K.L;let to=-1;for(const l of[c.l-1,c.l+1]){if(l<0||l>=m||this.shutAt(e,c.d,l,c.s-2))continue;to=l;let ok=c.v>.25||g>1;for(const o of e.cars){if(o===c||o.d!==c.d||o.l!==l)continue;const f=o.s-c.s,k=o.K.L+L;if(f>=0?f<k+.7:-f<k+.9+max(0,o.v-c.v)*1.3){ok=false;break}}if(ok){c.as=(c.as||0)+this.off(e,c.l)-this.off(e,l);c.l=l;c.lc=1.6;if(c.C){const r=c.C.rs,i=r.indexOf(c);if(i>=0)r.splice(i,1)}c.wy=null;c.C=null;if(!c.cab){c.pn=null;this.pickNext(c)}return[1e9,0]}}c.mg=b;return g<c.v*4+9?[g,0]:[1e9,0]},
// let one car in, then drive on
let1(c){let g=1e9,v=0;if(c.v>7)return[g,v];for(const o of c.e.cars){if(!o.mg||o.d!==c.d||abs(o.l-c.l)!==1)continue;const f=o.s-c.s;if(f<.8||f>c.K.L+o.K.L+7)continue;if(c.li&&c.li!==o)continue;c.li=o;const q=max(.3,f-o.K.L-c.K.L-.4);if(q<g){g=q;v=o.v}}return[g,v]}});
