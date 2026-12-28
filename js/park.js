'use strict';
// ------------------------------------------------------------------ open car parks: painted bays, and parked cars that are only there when you are near
const Park={C:new Map(),on:new Map(),t:0,S:60,X:1e6,Z:0,
KIND:['sedan','myvi','saga','hatch','axia','suv','bezza','sedan','alza','van','wira','x70','myvi','ativa','hatch','saga','saga85','x50','suv','myvi'],
paint(){const WH='#e9e7de';MAPBAYS.forEach(([X,Z,A,n,s],r)=>{const x=X/10,z=Z/10,a=A/1000,u=[cos(a),sin(a)],v=[-u[1],u[0]],P=(p,q)=>[x+u[0]*p+v[0]*q,z+u[1]*p+v[1]*q],y=.158,g=City.pg(...P(n*1.25,2.5)),bar=(p0,q0,p1,q1)=>{const a=P(p0,q0),b=P(p1,q0),c=P(p1,q1),d=P(p0,q1);g.q([d[0],y,d[1]],[c[0],y,c[1]],[b[0],y,b[1]],[a[0],y,a[1]],WH)};
for(let i=0;i<=n;i++)bar(i*2.5-.055,.1,i*2.5+.055,4.95);const b=s>0?4.95:.05;bar(-.055,b-.055,n*2.5+.055,b+.055);
const full=.2+.5*H(r,3);for(let i=0;i<n;i++){if(H(r,i,5)>full)continue;const q=P(i*2.5+1.25+(H(r,i,6)-.5)*.3,2.5+(H(r,i,7)-.5)*.35),k=floor(q[0]/this.S)+','+floor(q[1]/this.S);let l=this.C.get(k);if(!l)this.C.set(k,l=[]);const w=s*(H(r,i,8)<.72?1:-1);l.push({x:q[0],z:q[1],y:atan2(v[0]*w,v[1]*w)+(H(r,i,9)-.5)*.05,r:H(r,i,4)})}})},
make(o){const k=pick(this.KIND,o.r);return{lot:1,v:0,k,K:Cars.K[k],x:o.x,z:o.z,y:o.y,c:Cars.paint(k,fract(o.r*173))}},
// a square of parked cars comes and goes with you; a car you took stays yours
update(dt,x,z,now){now=now||hypot(x-this.X,z-this.Z)>70;this.X=x;this.Z=z;if((this.t-=dt)>0&&!now)return;this.t=.3;const S=this.S,R=165;for(const[k,l]of this.on){const[i,j]=k.split(',').map(Number),d=hypot(max(i*S-x,0,x-i*S-S),max(j*S-z,0,z-j*S-S));if(d<R+45)continue;const G=new Set();for(const o of l){const c=o.car;o.car=null;if(!c)continue;if(c.left||Me.car===c||hypot(c.x-o.x,c.z-o.z)>1)o.gone=1;else G.add(c)}if(G.size)Cars.parked=Cars.parked.filter(c=>!G.has(c));this.on.delete(k)}
let n=0;for(let i=floor((x-R)/S);i<=floor((x+R)/S);i++)for(let j=floor((z-R)/S);j<=floor((z+R)/S);j++){const k=i+','+j,l=this.C.get(k);if(!l||this.on.has(k))continue;if(hypot(max(i*S-x,0,x-i*S-S),max(j*S-z,0,z-j*S-S))>R)continue;if(n&&!now){this.t=0;return}this.on.set(k,l);n++;for(const o of l)if(!o.gone&&!Cars.parked.some(c=>c.left&&hypot(c.x-o.x,c.z-o.z)<4)){o.car=this.make(o);Cars.parked.push(o.car)}}}};
Game.when('tick',dt=>{if(Game.state!=='load'&&!World.inside)Park.update(dt,View.x,View.z)});
