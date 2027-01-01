'use strict';
// builds shapes into compact lists of points. Colours are 0-255, the 4th value says what the surface is:
const SOLID=255,NIGHT=254,GLOW=253,GLASS=252,PAINT=250,PAINT2=249,BLINK=248,TAIL=247;
class Buf{constructor(T,n){this.T=T;this.a=new T(n);this.n=0}need(k){if(this.n+k>this.a.length){const b=new this.T(max(this.a.length*2,this.n+k));b.set(this.a);this.a=b}}done(){return this.a.slice(0,this.n)}}
class Geo{constructor(wall,k=1){this.P=new Buf(Float32Array,3072*k);this.N=new Buf(Int8Array,4096*k);this.C=new Buf(Uint8Array,4096*k);this.I=new Buf(Uint32Array,4096*k);this.wall=wall;if(wall)this.U=new Buf(Float32Array,2048*k);if(wall===true)this.S=new Buf(Uint8Array,4096*k);this.X=null;this.ao=1;this.k=0;this.bv=.035}
get n(){return this.P.n/3}
// place what follows at x,y,z, turned by yaw (0 = facing +z), scaled
at(x,y,z,yaw=0,s=1,sy=s){this.X=[x,y,z,cos(yaw),sin(yaw),s,sy];return this}
off(){this.X=null;return this}
v(x,y,z,nx,ny,nz,c,k=SOLID,ao=1){const P=this.P,N=this.N,C=this.C;P.need(3);N.need(4);C.need(4);const X=this.X;if(X){const a=x*X[5],b=z*X[5];x=X[0]+a*X[3]+b*X[4];z=X[2]-a*X[4]+b*X[3];y=X[1]+y*X[6];const n0=nx*X[3]+nz*X[4];nz=-nx*X[4]+nz*X[3];nx=n0}
let i=P.n;P.a[i]=x;P.a[i+1]=y;P.a[i+2]=z;P.n+=3;i=N.n;N.a[i]=nx*127;N.a[i+1]=ny*127;N.a[i+2]=nz*127;N.a[i+3]=clamp(ao*this.ao)*127;N.n+=4;i=C.n;C.a[i]=c[0];C.a[i+1]=c[1];C.a[i+2]=c[2];C.a[i+3]=k;C.n+=4;return P.n/3-1}
t(a,b,c){const I=this.I;I.need(3);I.a[I.n++]=a;I.a[I.n++]=b;I.a[I.n++]=c}
// four corners, anticlockwise seen from outside
q(a,b,c,d,col,k,ao0=1,ao1=ao0){col=rgb(col);const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],wx=d[0]-a[0],wy=d[1]-a[1],wz=d[2]-a[2];let nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx,l=hypot(nx,ny,nz);if(l<1e-9){nx=(c[1]-b[1])*(d[2]-b[2])-(c[2]-b[2])*(d[1]-b[1]);ny=(c[2]-b[2])*(d[0]-b[0])-(c[0]-b[0])*(d[2]-b[2]);nz=(c[0]-b[0])*(d[1]-b[1])-(c[1]-b[1])*(d[0]-b[0]);l=hypot(nx,ny,nz)||1}nx/=l;ny/=l;nz/=l;
const i=this.v(a[0],a[1],a[2],nx,ny,nz,col,k,ao0);this.v(b[0],b[1],b[2],nx,ny,nz,col,k,ao0);this.v(c[0],c[1],c[2],nx,ny,nz,col,k,ao1);this.v(d[0],d[1],d[2],nx,ny,nz,col,k,ao1);this.t(i,i+1,i+2);this.t(i,i+2,i+3);return i}
tri(a,b,c,col,k,ao){this.q(a,b,c,c,col,k,ao)}
// box from corner to corner; sides you do not need can be left out: 'b' bottom, 't' top
box(x0,y0,z0,x1,y1,z1,col,k,o={}){const{skip='b',ao=1,aob=ao,top}=o;const bv=min(o.bv??this.bv,(x1-x0)*.3,(y1-y0)*.3,(z1-z0)*.3);if(bv>.004)return this.soft(x0,y0,z0,x1,y1,z1,col,k,skip,ao,aob,top||col,bv);const Q=(a,b,c,d,c0,p,r)=>this.q(a,b,c,d,c0,k,p,r);
Q([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],col,aob,ao);Q([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],col,aob,ao);Q([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],col,aob,ao);Q([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],col,aob,ao);
if(!skip.includes('t'))Q([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],top||col,ao,ao);if(!skip.includes('b'))Q([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],col,ao*.7,ao*.7);return this}
// a box with rounded edges: 24 points like a plain box, the bevels run between them
soft(x0,y0,z0,x1,y1,z1,col,k,skip,ao,aob,top,b){col=rgb(col);top=rgb(top);const T=!skip.includes('t'),B=!skip.includes('b'),yb=B?y0+b:y0,yt=T?y1-b:y1,V=(x,y,z,nx,ny,nz,c,a)=>this.v(x,y,z,nx,ny,nz,c,k,a),m=this.n,am=ao,ab=aob;
// front, back, right, left: bottom left, bottom right, top right, top left (seen from outside)
V(x0+b,yb,z1,0,0,1,col,ab);V(x1-b,yb,z1,0,0,1,col,ab);V(x1-b,yt,z1,0,0,1,col,am);V(x0+b,yt,z1,0,0,1,col,am);
V(x1,yb,z1-b,1,0,0,col,ab);V(x1,yb,z0+b,1,0,0,col,ab);V(x1,yt,z0+b,1,0,0,col,am);V(x1,yt,z1-b,1,0,0,col,am);
V(x1-b,yb,z0,0,0,-1,col,ab);V(x0+b,yb,z0,0,0,-1,col,ab);V(x0+b,yt,z0,0,0,-1,col,am);V(x1-b,yt,z0,0,0,-1,col,am);
V(x0,yb,z0+b,-1,0,0,col,ab);V(x0,yb,z1-b,-1,0,0,col,ab);V(x0,yt,z1-b,-1,0,0,col,am);V(x0,yt,z0+b,-1,0,0,col,am);
const Q=(a,b,c,d)=>{this.t(m+a,m+b,m+c);this.t(m+a,m+c,m+d)};for(let i=0;i<4;i++){const a=i*4,n=(i+1)%4*4;Q(a,a+1,a+2,a+3);Q(a+1,n,n+3,a+2)}
if(T){const t=16;V(x0+b,y1,z1-b,0,1,0,top,ao);V(x1-b,y1,z1-b,0,1,0,top,ao);V(x1-b,y1,z0+b,0,1,0,top,ao);V(x0+b,y1,z0+b,0,1,0,top,ao);Q(t,t+1,t+2,t+3);for(let i=0;i<4;i++){const a=i*4,n=(i+1)%4,q=n*4;Q(a+3,a+2,t+n,t+i);this.t(m+a+2,m+q+3,m+t+n)}}
if(B){const t=T?20:16;V(x0+b,y0,z1-b,0,-1,0,col,ao*.7);V(x1-b,y0,z1-b,0,-1,0,col,ao*.7);V(x1-b,y0,z0+b,0,-1,0,col,ao*.7);V(x0+b,y0,z0+b,0,-1,0,col,ao*.7);Q(t+3,t+2,t+1,t);for(let i=0;i<4;i++){const a=i*4,n=(i+1)%4,q=n*4;Q(a+1,a,t+i,t+n);this.t(m+a+1,m+t+n,m+q)}}return this}
cbox(x,y,z,w,h,d,col,k,o){return this.box(x-w/2,y,z-d/2,x+w/2,y+h,z+d/2,col,k,o)}
// round post or cone
cyl(x,y0,z,r0,r1,h,n,col,k,o={}){const{cap=true,ao=1,aob=ao,flat,base}=o;col=rgb(col);const sl=(r0-r1)/(h||1),L=hypot(1,sl);
if(flat)for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU;this.q([x+sin(a)*r0,y0,z+cos(a)*r0],[x+sin(b)*r0,y0,z+cos(b)*r0],[x+sin(b)*r1,y0+h,z+cos(b)*r1],[x+sin(a)*r1,y0+h,z+cos(a)*r1],col,k,aob,ao)}
else{let p=-1;for(let i=0;i<=n;i++){const a=i/n*TAU,s=sin(a),c=cos(a),j=this.v(x+s*r0,y0,z+c*r0,s/L,sl/L,c/L,col,k,aob);this.v(x+s*r1,y0+h,z+c*r1,s/L,sl/L,c/L,col,k,ao);if(p>=0){this.t(p,j,j+1);this.t(p,j+1,p+1)}p=j}}
if(cap&&r1>.001){const b=flat?0:min(this.bv,r1*.3,h*.3),m=this.v(x,y0+h+b*.6,z,0,1,0,col,k,ao);for(let i=0;i<n;i++){const a=i/n*TAU;this.v(x+sin(a)*(r1-b),y0+h+b*.6,z+cos(a)*(r1-b),0,1,0,col,k,ao)}for(let i=0;i<n;i++)this.t(m,m+1+i,m+1+(i+1)%n);if(b>.004){const s=m-2*(n+1);for(let i=0;i<n;i++){const p=s+i*2+1,q=p+2,u1=m+1+i,v1=m+1+(i+1)%n;this.t(p,q,v1);this.t(p,v1,u1)}}}
if(base){const m=this.v(x,y0,z,0,-1,0,col,k,ao*.7);for(let i=0;i<n;i++){const a=i/n*TAU;this.v(x+sin(a)*r0,y0,z+cos(a)*r0,0,-1,0,col,k,ao*.7)}for(let i=0;i<n;i++)this.t(m,m+1+(i+1)%n,m+1+i)}return this}
// turned shape: list of [radius,height]
lathe(x,y,z,pr,n,col,k,o={}){const f=o.sx||1,g=o.sz||1,cols=o.cols;const base=this.n;for(let j=0;j<pr.length;j++){const a=pr[max(0,j-1)],b=pr[min(pr.length-1,j+1)];let ny=a[0]-b[0],nr=b[1]-a[1];const l=hypot(ny,nr)||1;ny/=l;nr/=l;const cc=rgb(cols?cols[j]:col);for(let i=0;i<=n;i++){const t=i/n*TAU,s=sin(t),c=cos(t);this.v(x+s*pr[j][0]*f,y+pr[j][1],z+c*pr[j][0]*g,s*nr,ny,c*nr,cc,k,(o.ao||1)*(pr[j][2]??1))}}
for(let j=0;j<pr.length-1;j++)for(let i=0;i<n;i++){const a=base+j*(n+1)+i,b=a+n+1;this.t(a,a+1,b+1);this.t(a,b+1,b)}return this}
ball(x,y,z,rx,ry,rz,n,m,col,k,o={}){const pr=[];for(let j=0;j<=m;j++){const a=-PI/2+PI*j/m;pr.push([cos(a),sin(a)])}const base=this.n,c0=rgb(o.low||col),c1=rgb(col);for(const p of pr)for(let i=0;i<=n;i++){const t=i/n*TAU,s=sin(t)*p[0],c=cos(t)*p[0];const nx=s/rx,ny=p[1]/ry,nz=c/rz,l=hypot(nx,ny,nz);const w=p[1]*.5+.5;this.v(x+s*rx,y+p[1]*ry,z+c*rz,nx/l,ny/l,nz/l,[mix(c0[0],c1[0],w),mix(c0[1],c1[1],w),mix(c0[2],c1[2],w)],k,mix(o.aob||.75,1,w))}
for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=base+j*(n+1)+i,b=a+n+1;if(j)this.t(a,a+1,b+1);if(j<m-1)this.t(a,b+1,b)}return this}
// bar between two points
bar(a,b,r,n,col,k,r1=r){const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],L=hypot(dx,dy,dz)||1,d=[dx/L,dy/L,dz/L],u=abs(d[1])>.9?[1,0,0]:[0,1,0];let e=[u[1]*d[2]-u[2]*d[1],u[2]*d[0]-u[0]*d[2],u[0]*d[1]-u[1]*d[0]];const l=hypot(...e);e=e.map(v=>v/l);const f=[d[1]*e[2]-d[2]*e[1],d[2]*e[0]-d[0]*e[2],d[0]*e[1]-d[1]*e[0]];col=rgb(col);let p=-1;
for(let i=0;i<=n;i++){const t=i/n*TAU+(n===4?PI/4:0),s=sin(t),c=cos(t),nx=e[0]*c+f[0]*s,ny=e[1]*c+f[1]*s,nz=e[2]*c+f[2]*s,j=this.v(a[0]+nx*r,a[1]+ny*r,a[2]+nz*r,nx,ny,nz,col,k);this.v(b[0]+nx*r1,b[1]+ny*r1,b[2]+nz*r1,nx,ny,nz,col,k);if(p>=0){this.t(p,j,j+1);this.t(p,j+1,p+1)}p=j}return this}
// flat polygon (list of [x,z]) at height y, facing up or down
face(P,y,col,k,o={}){col=rgb(col);const f=triangulate(P,o.holes),A=o.holes?P.concat(...o.holes):P,m=this.n,d=o.down?-1:1;for(const p of A)this.v(p[0],typeof y==='function'?y(p[0],p[1]):y,p[1],0,d,0,col,k,o.ao??1);for(const t of f)d>0?this.t(m+t[0],m+t[1],m+t[2]):this.t(m+t[0],m+t[2],m+t[1]);return this}
// upright skin of a polygon from y0 to y1, plain colour
skirt(P,y0,y1,col,k,o={}){const n=P.length;for(let i=0;i<(o.open?n-1:n);i++){if(o.skip&&o.skip(i))continue;const a=P[i],b=P[(i+1)%n];!o.in?this.q([b[0],y0,b[1]],[a[0],y0,a[1]],[a[0],y1,a[1]],[b[0],y1,b[1]],col,k,o.aob??1,o.ao??1):this.q([a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]],col,k,o.aob??1,o.ao??1)}return this}
// flat ring between two polygons with the same number of corners
ring(A,B,y,col,k,o={}){const n=A.length;for(let i=0;i<n;i++){const j=(i+1)%n;!o.down?this.q([A[j][0],y,A[j][1]],[A[i][0],y,A[i][1]],[B[i][0],y,B[i][1]],[B[j][0],y,B[j][1]],col,k,o.ao??1):this.q([A[i][0],y,A[i][1]],[A[j][0],y,A[j][1]],[B[j][0],y,B[j][1]],[B[i][0],y,B[i][1]],col,k,o.ao??1)}return this}
slope(A,B,y0,y1,col,k,o={}){const n=A.length;for(let i=0;i<n;i++){if(o.skip&&o.skip(i))continue;const j=(i+1)%n;this.q([A[j][0],y0,A[j][1]],[A[i][0],y0,A[i][1]],[B[i][0],y1,B[i][1]],[B[j][0],y1,B[j][1]],col,k,o.aob??1,o.ao??1)}return this}
prism(P,y0,y1,col,k,o={}){this.skirt(P,y0,y1,col,k,o);this.face(P,y1,o.top||col,k,o);if(o.under)this.face(P,y0,col,k,{down:true,ao:.6});return this}
// a shape (list of [side,up]) pushed along a line of [x,y,z]
sweep(L,S,col,k,o={}){const n=L.length,m=S.length;let R=[];for(let i=0;i<n;i++){const a=L[max(0,i-1)],b=L[min(n-1,i+1)],l=hypot(b[0]-a[0],b[2]-a[2])||1,dx=(b[0]-a[0])/l,dz=(b[2]-a[2])/l;R.push(S.map(s=>[L[i][0]-dz*s[0],L[i][1]+s[1],L[i][2]+dx*s[0]]))}
const e=o.open?m-1:m;for(let i=0;i<n-1;i++)for(let j=0;j<e;j++){const p=(j+1)%m;this.q(R[i][j],R[i+1][j],R[i+1][p],R[i][p],o.cols?o.cols[j]:col,k,o.ao?o.ao[j]:1)}if(o.caps&&!o.open){const f=triangulate(S.map(s=>[s[0],s[1]]));for(const[R0,s]of[[R[0],1],[R[n-1],-1]])for(const t of f)s<0?this.tri(R0[t[0]],R0[t[1]],R0[t[2]],col,k):this.tri(R0[t[0]],R0[t[2]],R0[t[1]],col,k)}return this}
// painted wall panel on the edge a-b of a building outline; u runs left to right seen from outside
w(a,b,y0,y1,u0,u1,v0,v1,col,mod,seed,o={}){const dx=b[0]-a[0],dz=b[1]-a[1],l=hypot(dx,dz)||1,nx=dz/l,nz=-dx/l;return this.wq([b[0],y0,b[1]],[a[0],y0,a[1]],[a[0],y1,a[1]],[b[0],y1,b[1]],[nx,0,nz],u0,u1,v0,v1,col,mod,seed,o)}
wq(a,b,c,d,n,u0,u1,v0,v1,col,mod,seed,o={}){const m=MOD[mod];if(!m)throw Error('no wall '+mod);col=rgb(col);const ab=o.aob??1,at=o.ao??1,i=this.n,U=this.U,S=this.S,V=o.v||0,A=[a,b,c,d],uu=[u0,u1,u1,u0],vv=o.vv||[v0,v0,v1,v1];for(let j=0;j<4;j++){const p=A[j],q=o.ns?o.ns[j===0||j===3?1:0]:n;this.v(p[0],p[1],p[2],q[0],q[1],q[2],col,V,j<2?ab:at);U.need(2);U.a[U.n++]=uu[j];U.a[U.n++]=vv[j];S.need(4);S.a[S.n++]=m[0];S.a[S.n++]=o.n||m[1];S.a[S.n++]=seed;S.a[S.n++]=o.f||0}this.t(i,i+1,i+2);this.t(i,i+2,i+3)}
// a picture from a sheet: corners bottom left, bottom right, top right, top left; uv = [u0,v0,u1,v1]
pic(a,b,c,d,uv,k=NIGHT,col=[255,255,255]){this.q(a,b,c,d,col,k);const U=this.U;U.need(8);for(const[u,v]of[[uv[0],uv[1]],[uv[2],uv[1]],[uv[2],uv[3]],[uv[0],uv[3]]]){U.a[U.n++]=u;U.a[U.n++]=v}return this}
add(g,x,y,z,yaw=0,s=1,o={}){const X=this.X;this.at(x,y,z,yaw,s,o.sy||s);const m=this.n,p=g.P.a,n=g.N.a,c=g.C.a,t=o.tint;for(let i=0,k=g.n;i<k;i++){const kk=c[i*4+3];const cc=kk===PAINT&&t?t:[c[i*4],c[i*4+1],c[i*4+2]];this.v(p[i*3],p[i*3+1],p[i*3+2],n[i*4]/127,n[i*4+1]/127,n[i*4+2]/127,cc,kk===PAINT&&t?SOLID:kk,n[i*4+3]/127)}for(let i=0;i<g.I.n;i+=3)this.t(m+g.I.a[i],m+g.I.a[i+1],m+g.I.a[i+2]);this.X=X;return this}
build(keep){const g=new THREE.BufferGeometry(),free=keep?null:function(){this.array=null},A=(n,b,s,norm)=>{const a=new THREE.BufferAttribute(b.done(),s,norm);if(free)a.onUpload(free);g.setAttribute(n,a)};A('position',this.P,3);A('aN',this.N,4,true);A('aC',this.C,4,true);if(this.wall)A('aU',this.U,2);if(this.S)A('aS',this.S,4);g.setIndex(new THREE.BufferAttribute(this.n<65536?new Uint16Array(this.I.done()):this.I.done(),1));g.computeBoundingSphere();if(Hill.near(g.boundingSphere)){g.boundingSphere.center.y+=Hill.top/2;g.boundingSphere.radius+=Hill.top/2}if(free)g.index.onUpload(free);return g}}
function triangulate(P,holes){const V=P.map(p=>new THREE.Vector2(p[0],-p[1])),h=(holes||[]).map(h=>h.map(p=>new THREE.Vector2(p[0],-p[1])));const f=THREE.ShapeUtils.triangulateShape(V,h);const A=holes?P.concat(...holes):P;return f.map(t=>{const[a,b,c]=t.map(i=>A[i]);return(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])<0?t:[t[0],t[2],t[1]]})}
