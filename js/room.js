'use strict';
// ------------------------------------------------------------------ indoors: a place is built when you walk in and taken away when you leave
const Rooms={D:{},add(id,d){d.id=id;this.D[id]=d;return d}};
class Room{
constructor(d){Object.assign(this,{id:d.id,d,name:d.name,x:d.x,z:d.z,folk:[],sp:[],lt:d.lt||{},in:[d.x,d.z,0,0]});this.g=new Geo().at(d.x,0,d.z);this.gl=new Geo().at(d.x,0,d.z);const s=this.s=Object.create(Marks);s.S=d.sheet||2048;s.sh=null;s.slot(.05,.05);s.g.at(d.x,0,d.z)}
// solid things; x and z are measured from the middle of the room
solid(x,z,w,d,y0,y1,o={}){return World.box(this.x+x,this.z+z,w,d,o.yaw||0,y0,y1,this.id,Object.assign({in:this.id},o))}
post(x,z,r,y0,y1){const p=World.post(this.x+x,this.z+z,r,y0,y1,this.id);p.in=this.id;return p}
floor(x0,z0,x1,z1,y,o={}){const X=this.x,Z=this.z;return World.floor([[X+x0,Z+z0],[X+x1,Z+z0],[X+x1,Z+z1],[X+x0,Z+z1]],y,this.id,Object.assign({in:this.id},o))}
poly(P,y,o={}){return World.floor(P.map(p=>[this.x+p[0],this.z+p[1]]),y,this.id,Object.assign({in:this.id},o))}
ramp(A,B,w,o={}){return World.ramp([this.x+A[0],A[1],this.z+A[2]],[this.x+B[0],B[1],this.z+B[2]],w,this.id,Object.assign({in:this.id},o))}
spot(s){if(!s.ex&&/^Go out/.test(s.t))s.ex=[0,1];s.in=this.id;if(s.lx!==undefined){s.x=this.x+s.lx;s.z=this.z+s.lz}Spots.add(s);this.sp.push(s);return s}
light(x,z,r,a=.5,b=.46,c=.38){Gfx.lights.push([this.x+x,this.z+z,r,a,b,c])}
prop(k,x,y,z,yaw=0,...a){const X=this.g.X,c=Street.cur;Street.cur=null;this.g.at(this.x+x,y,this.z+z,yaw);Props[k](this.g,...a);this.g.X=X;Street.cur=c}
who(o){const p=Folk.add(Object.assign({pose:'idle',h:0},o,{X:this.x+(o.x||0),Z:this.z+(o.z||0)}));if(o.line){p.W=new Path(o.line.map(q=>[this.x+q[0],this.z+q[1]]));p.s=random()*p.W.L;p.d=random()<.5?1:-1;p.pose='walk';p.off=(p.sd-.5)*.8}this.folk.push(p);return p}
mesh(g,o={}){return Gfx.add(g.build(),o.two?M.flat2:M.flat,Object.assign({cast:true},o))}
// a set of signs of its own, on the same sheet
signs(f){const a=this.s.g;const g=this.s.g=new Geo(2).at(this.x,0,this.z);f(this.s);this.s.g=a;(this.sets=this.sets||[]).push(g);return this.sets.length-1}
done(){Atm.inside(this);if(this.g.n)this.mesh(this.g);if(this.gl.n)this.mesh(this.gl,{cast:false,order:1});const t=new THREE.CanvasTexture(this.s.sh);t.anisotropy=Gfx.ani;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;this.tx=t;const m=M.sign({uT:u(t)});if(this.s.g.n)Gfx.add(this.s.g.build(),m);this.set=(this.sets||[]).map(g=>g.n?Gfx.add(g.build(),m):null);this.sm=m;this.s.sh=null}
// even, warm light from above
light0(){const L=this.lt,S=(n,v)=>U[n].value.set(...v);setTime(12,0);const s=U.uSun.value;s.set(.22,1,.16).normalize();S('uSunC',L.sun||[.34,.32,.28]);S('uAmbS',L.sky||[.50,.49,.47]);S('uAmbG',L.low||[.40,.36,.32]);S('uSkyZ',L.top||[.42,.44,.46]);S('uSkyH',L.hor||[.62,.60,.56]);S('uSkyS',[0,0,0]);U.uFog.value.set(.0004,0,0,0);U.uNight.value=L.glow??1;U.uWet.value=0;U.uFlash.value=0;U.uOccR.value.z=0}
people(dt){for(const p of this.folk){p.t+=dt;if(p.wave>0)p.wave-=dt;if(p.quiet>0)p.quiet-=dt;if(p.stop>0){p.stop-=dt;p.v=damp(p.v,0,9,dt);if(p.face!==undefined&&p.pose!=='sit')p.y=turn(p.y,p.face,1-exp(-8*dt));if(p.W&&p.v<.15)p.pose='idle';continue}if(!p.W)continue;p.pose='walk';p.v=damp(p.v,p.vt,4,dt);p.s+=p.v*dt*p.d;if(p.s<0||p.s>p.W.L){p.d*=-1;p.s=clamp(p.s,0,p.W.L)}const q=p.W.at(p.s),a=p.W.at(p.s+p.d*.9),tx=a[0]-a[3]*p.off,tz=a[1]+a[2]*p.off;p.y=turn(p.y,atan2(tx-p.X,tz-p.Z),1-exp(-7*dt));const l=hypot(tx-p.X,tz-p.Z)||1;p.X+=(tx-p.X)/l*p.v*dt;p.Z+=(tz-p.Z)/l*p.v*dt;p.h=damp(p.h,World.ground(p.X,p.Z,p.h),14,dt);p.ph=(p.ph+p.v*dt/mix(.42+p.v*.34,.7+p.v*.34,smooth(2.1,3.4,p.v))/p.sc)%1}
// nobody stands inside you
if(Me.mode==='foot')for(const p of this.folk){if(p.pose==='sit'||p.hide)continue;const dx=p.X-Me.p.X,dz=p.Z-Me.p.Z,d=hypot(dx,dz);if(d<.6&&d>.001&&abs(p.h-Me.p.h)<1){p.X+=dx/d*(.6-d);p.Z+=dz/d*(.6-d)}}}
update(dt){if(this.d.update)this.d.update(this,dt)}}
Object.assign(World,{
load(id,o={}){const d=Rooms.D[id];this.keep={a:Gfx.scene,b:Gfx.shadow,l:Gfx.lights,f:Folk.list,r:Gfx.casc[0].r,o:U.uOccR.value.z};Gfx.scene=this.rs||(this.rs=new THREE.Scene());Gfx.shadow=this.rh||(this.rh=new THREE.Scene());Gfx.lights=[];Gfx.casc[0].r=d.sr||30;Gfx.fr=0;const A=Gfx.scene.children,B=Gfx.shadow.children;for(const q of Folk.I)for(const i of q){A.push(i.m);B.push(i.sm)}A.push(Blob.I.m,...Chatter.all());this.inside=id;const R=this.room=new Room(d);Game.water=0;R.out=o.out||d.out;d.build(R,o);R.done();Folk.list=R.folk;Me.kx=Me.kz=0;Me.put(...R.in);Me.p.v=0;Me.cp=.1},
leave(fast){if(!this.inside)return;const R=this.room,k=this.keep;if(R.d.end)R.d.end(R);for(const m of Gfx.scene.children.slice()){if(Folk.I.some(q=>q[0].m===m||q[1].m===m)||m===Blob.I.m||Chatter.all().includes(m))continue;m.geometry.dispose()}Gfx.scene.children.length=0;Gfx.shadow.children.length=0;if(R.tx)R.tx.dispose();if(R.sm)R.sm.dispose();Gfx.scene=k.a;Gfx.shadow=k.b;Gfx.lights=k.l;Gfx.casc[0].r=k.r;Gfx.fr=0;Folk.list=k.f;U.uOccR.value.z=k.o;this.clear(this.inside);for(const s of R.sp)Spots.drop(s);this.inside=null;this.room=null;Sky.update(0);if(!fast){const o=R.out;Me.put(o[0],o[1],o[2]??0,o[3]??null)}},
// through a door, with the screen going dark for a moment
async enter(id,o){if(this.busy)return;this.busy=1;Game.go('fade');await UI.fade(1,.12);this.leave(true);this.load(id,o);Me.update(0);View.set();UI.T.place=null;Game.go('play');In.grab();Game.on('enter',id);await UI.fade(0,.16);this.busy=0},
async exit(){if(this.busy||!this.inside)return;this.busy=1;Sound.door();Game.go('fade');await UI.fade(1,.12);const id=this.inside;this.leave();Me.cp=.12;Me.update(0);View.set();Street.all(Me.X,Me.Z);Folk.fill(Me.X,Me.Z);UI.T.place=null;Game.go('play');In.grab();Game.on('exit',id);await UI.fade(0,.16);this.busy=0}});
