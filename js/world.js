'use strict';
// ------------------------------------------------------------------ what is solid, what you can stand on
const World={C:new Map(),own:new Map(),inside:null,
key:(i,j)=>(i+2000)*8192+j+2000,
put(x0,z0,x1,z1,it,own){for(let i=floor(x0/10);i<=floor(x1/10);i++)for(let j=floor(z0/10);j<=floor(z1/10);j++){const k=this.key(i,j);let l=this.C.get(k);if(!l)this.C.set(k,l=[]);l.push(it);if(own){let o=this.own.get(own);if(!o)this.own.set(own,o=[]);o.push([l,it])}}return it},
clear(own){const o=this.own.get(own);if(o)for(const[l,it]of o){const i=l.indexOf(it);if(i>=0)l.splice(i,1)}this.own.delete(own)},
// a post, trunk or other round thing
post(x,z,r,y0=0,y1=3,own){return this.put(x-r,z-r,x+r,z+r,{t:0,x,z,r,y0,y1},own)},
bb(P){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const p of P){a=min(a,p[0]);b=min(b,p[1]);c=max(c,p[0]);d=max(d,p[1])}return[a,b,c,d]},
// a block with any outline
block(P,y0,y1,own,o){const b=this.bb(P);if(area2(P)<0)P=P.slice().reverse();return this.put(...b,Object.assign({t:1,P,b,y0,y1},o),own)},
// a block given by its middle, half sizes and direction
box(x,z,w,d,yaw,y0,y1,own,o){const c=cos(yaw),s=sin(yaw);return this.block([[-w,-d],[w,-d],[w,d],[-w,d]].map(([a,b])=>[x+a*c+b*s,z-a*s+b*c]),y0,y1,own,o)},
// something to stand on: f is a height or a function of x,z
floor(P,f,own,o){const b=this.bb(P);return this.put(...b,Object.assign({t:2,P,b,f},o),own)},
// a sloping floor from A to B ([x,y,z]) of half width w: stairs and ramps
ramp(A,B,w,own,o){const dx=B[0]-A[0],dz=B[2]-A[2],l=hypot(dx,dz)||1,ux=dx/l,uz=dz/l,e=.35;const P=[[A[0]-ux*e-uz*w,A[2]-uz*e+ux*w],[B[0]+ux*e-uz*w,B[2]+uz*e+ux*w],[B[0]+ux*e+uz*w,B[2]+uz*e-ux*w],[A[0]-ux*e+uz*w,A[2]-uz*e-ux*w]];return this.floor(P,(x,z)=>mix(A[1],B[1],clamp(((x-A[0])*ux+(z-A[2])*uz)/l)),own,o)},
at(x,z){return this.C.get(this.key(floor(x/10),floor(z/10)))},
hill:(x,z)=>0,
// buildings around a spot
near(x,z,r,f){const i0=floor((x-r)/25),i1=floor((x+r)/25),j0=floor((z-r)/25),j1=floor((z+r)/25);if(i0===i1&&j0===j1){const l=City.grid.get(i0*4096+j0);if(l)for(const o of l)if(x+r>=o.bb[0]&&x-r<=o.bb[2]&&z+r>=o.bb[1]&&z-r<=o.bb[3])f(o);return}const S=new Set();for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const l=City.grid.get(i*4096+j);if(l)for(const o of l)if(!S.has(o)&&x+r>=o.bb[0]&&x-r<=o.bb[2]&&z+r>=o.bb[1]&&z-r<=o.bb[3]){S.add(o);f(o)}}},
court(o,x,z){if(!o.holes||!o.holes.length)return false;if(!o.HP)o.HP=o.holes.map(h=>{const p=dec(h);p.pop();return p});return o.HP.some(h=>inside(h,x,z))},
// height of the ground (or floor, or roof) under a spot, for someone whose feet are at y
ground(x,z,y=1){let g=-1e3;if(!this.inside){g=City.wet(x,z)?Water.floor(x,z):this.hill(x,z)+(City.road(x,z)?.01:.15);if(y>3)this.near(x,z,0,o=>{if(!o.ghost&&o.h<=y+.7&&o.h>g&&inside(o.P,x,z)&&!this.court(o,x,z))g=o.h})}const l=this.at(x,z);if(l)for(const f of l)if(f.t===2&&x>=f.b[0]&&x<=f.b[2]&&z>=f.b[1]&&z<=f.b[3]){if((f.in||null)!==this.inside)continue;const v=typeof f.f==='number'?f.f:f.f(x,z);if(v>g&&v<=y+.62&&inside(f.P,x,z))g=v}return g},
// pushes a round thing out of whatever it has run into; returns the new place and how hard it was pushed
nx:0,nz:0,hit:null,
poly(P,x,z,r){let bd=1e9,bx=0,bz=0,n=P.length;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz;let t=l?((x-a[0])*dx+(z-a[1])*dz)/l:0;t=t<0?0:t>1?1:t;const px=a[0]+dx*t,pz=a[1]+dz*t,d=(x-px)*(x-px)+(z-pz)*(z-pz);if(d<bd){bd=d;bx=px;bz=pz}}const inn=inside(P,x,z);bd=sqrt(bd);if(!inn&&bd>=r)return null;let nx=x-bx,nz=z-bz;const l=hypot(nx,nz)||1e-6;nx/=l;nz/=l;if(inn){nx=-nx;nz=-nz}return[bx+nx*r,bz+nz*r,nx,nz]},
through(...a){this.thru=1;const q=this.push(...a);this.thru=0;return q},thru:0,
push(x,z,y,r,H=1.45,skip){let any=false;this.hit=null;for(let k=0;k<3;k++){let m=false;const go=(q,o)=>{if(!q)return;const d=hypot(q[0]-x,q[1]-z);if(d<1e-4)return;x=q[0];z=q[1];this.nx=q[2];this.nz=q[3];this.hit=o;m=any=true};
const N=!this.inside&&y<2.6&&Walk.n?Walk.at(x,z,r+.12):null;if(!this.inside)this.near(x,z,r,o=>{if(o.ghost||y>=o.h-.4||y+H<=o.m||N&&N.u.b===o)return;if(this.court(o,x,z)){for(const h of o.HP)if(inside(h,x,z)){const q=this.poly(h,x,z,-r);}return}go(this.poly(o.gh&&y<o.gh-1.2&&o.G?o.G:o.P,x,z,r),o)});
for(let i=floor((x-r)/10);i<=floor((x+r)/10);i++)for(let j=floor((z-r)/10);j<=floor((z+r)/10);j++){const l=this.C.get(this.key(i,j));if(l)for(const f of l){if(f.t===2||f.off||f.soft&&this.thru||(f.in||null)!==this.inside||y>=f.y1-.35||y+H<=f.y0||skip&&f===skip)continue;if(f.t===0){const dx=x-f.x,dz=z-f.z,d=hypot(dx,dz)||1e-6,R=f.r+r;if(d<R)go([f.x+dx/d*R,f.z+dz/d*R,dx/d,dz/d],f)}else if(x+r>f.b[0]&&x-r<f.b[2]&&z+r>f.b[1]&&z-r<f.b[3])go(this.poly(f.P,x,z,r),f)}}
if(!m)break}return any?[x,z]:null},
// is this point inside something solid (for the camera)?
full(x,y,z){if(y<this.ground(x,z,y+.3)+.12)return true;if(y<.8&&!this.inside){const w=Water.at(x,z);if(w&&y<w.y+.16)return true}let r=false;const N=!this.inside&&y<4&&Walk.n?Walk.at(x,z,.05):null;if(N&&y>N.H+.08)return true;if(!this.inside)this.near(x,z,0,o=>{if(!r&&!o.ghost&&!(N&&N.u.b===o)&&y<o.h&&y>o.m&&inside(o.gh&&y<o.gh-.1&&o.G?o.G:o.P,x,z)&&!this.court(o,x,z))r=true});if(r)return true;const l=this.at(x,z);if(l)for(const f of l)if((f.in||null)===this.inside&&!f.off){if(f.t===1&&!f.see&&y>f.y0&&y<f.y1&&inside(f.P,x,z))return true;if(f.t===2&&f.under){const v=typeof f.f==='number'?f.f:f.f(x,z);if(y<v+.1&&y>v-f.under&&inside(f.P,x,z))return true}}return false},
// how far you can go from a towards b before something is in the way
ray(ax,ay,az,bx,by,bz,st=.22){const L=hypot(bx-ax,by-ay,bz-az),n=ceil(L/st);for(let i=1;i<=n;i++){const t=i/n;if(this.full(mix(ax,bx,t),mix(ay,by,t),mix(az,bz,t)))return max(0,(i-1)/n)}return 1},
// ---- things that stand on the pavement: sizes as [round r] or [half width, half depth, height]
P:{bench:[.85,.3,.6],bin:[.28],bollard:[.12],planter:[1.6,.5,.75],table:[.5],stall:[1.15,.5,1.2],rack:[.8,.25,1.4],crates:[.6,.25,.6],durian:[.9,.4,.8],freezer:[.6,.33,.9],aframe:[.3],pot:[.26],bike:[.25,.85,1],box:[.45,.25,1.4],flag:[.08],sig:[.16],parasol:[.06],hydrant:[.18],post:[.27,.23,1.3],ad:[.74,.15,2.6],bowl:[.55],dsign:[.95,.06,3.9],gantry:[.24],plate:[.8,.05,1],stop:0,lamp:[.18]},
hook(){for(const k in this.P){const d=this.P[k],f=Props[k];if(!f)continue;Props[k]=function(g,...a){const X=g.X,r=f.call(this,g,...a),t=Street.cur;if(t&&X&&k!=='lamp'){const y=X[1],yaw=atan2(X[4],X[3]);if(k==='stop')for(const s of[-1.9,1.9])World.post(X[0]+cos(yaw)*s-sin(yaw)*.6,X[2]-sin(yaw)*s-cos(yaw)*.6,.08,y,y+2.6,t);else if(d.length===1)World.last=World.post(X[0],X[2],d[0],y,y+(k==='table'||k==='bollard'||k==='bin'||k==='pot'?.85:3),t);else World.last=World.box(X[0],X[2],d[0],d[1],yaw,y,y+d[2],t)}return r}}},
trees(){for(const t of Nature.T)if(t.k!==2||t.s>.6)this.post(t.x,t.z,.26*t.s,t.e||0,(t.e||0)+4);for(const l of Nature.lamps)this.post(l[0],l[1],.17,0,8).kd={k:'lamp',l,x:l[0],y:.14,z:l[1]}}};
