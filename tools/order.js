// puts the buildings of the bigger map in the old order: node post.js old.js new.js out.js
const fs=require('fs');const L=f=>{let d;const MAP=x=>{d=x};eval(fs.readFileSync(f,'utf8'));return d};const[,,fa,fb,fo]=process.argv,a=L(fa),b=L(fb);
const dec=o=>{let x=o[0],z=o[1];const P=[[x/10,z/10]];for(let i=2;i<o.length;i+=2){x+=o[i];z+=o[i+1];P.push([x/10,z/10])}return P},cen=P=>{let x=0,z=0,s=0;for(let i=1;i<P.length;i++){const p=P[i-1],q=P[i],c=p[0]*q[1]-q[0]*p[1];s+=c;x+=(p[0]+q[0])*c;z+=(p[1]+q[1])*c}return[x/3/s,z/3/s,Math.abs(s/2)]};
const used=new Set(),at=new Array(a.b.length).fill(-1),K=new Map();b.b.forEach((q,i)=>{const k=JSON.stringify(q[4])+q[2];(K.get(k)||K.set(k,[]).get(k)).push(i)});
a.b.forEach((q,i)=>{const l=K.get(JSON.stringify(q[4])+q[2]);if(l&&l.length){at[i]=l.shift();used.add(at[i])}});
const C=b.b.map(q=>cen(dec(q[4])));let far=[];a.b.forEach((q,i)=>{if(at[i]>=0)return;const c=cen(dec(q[4]));let m=-1,d=6;C.forEach((p,j)=>{if(used.has(j))return;const e=Math.hypot(p[0]-c[0],p[1]-c[1])+Math.abs(Math.sqrt(p[2])-Math.sqrt(c[2]))+Math.abs(b.b[j][2]-q[2])*.3;if(e<d){d=e;m=j}});if(m>=0){at[i]=m;used.add(m)}else far.push([i,q[0],q[3],c.map(v=>Math.round(v)).join(',')])});
console.log('old',a.b.length,'matched',at.filter(v=>v>=0).length,'without a match',far.length,JSON.stringify(far.slice(0,12)));
let hd=0,sd=0,nd=0;a.b.forEach((q,i)=>{if(at[i]<0)return;const n=b.b[at[i]];if(n[1]!==q[1])hd++;if(n[0]!==q[0])sd++;if(n[3]!==q[3]){nd++;if(nd<9)console.log('name',q[3],'|',n[3])}n[0]=q[0];n[1]=q[1];if(q[3])n[3]=q[3]});console.log('other height',hd,'style',sd,'name',nd);
const rest=b.b.map((q,i)=>i).filter(i=>!used.has(i)),order=[],pos=new Map();for(let i=0;i<at.length;i++)order.push(at[i]>=0?at[i]:null);for(const i of rest)order.push(i);
// a place whose building is gone is filled with a tiny one far below, so that numbers do not move
order.forEach((o,i)=>{if(o!==null)pos.set(o,i)});b.b=order.map((o,i)=>o===null?a.b[i]:b.b[o]);for(const s of b.shops)if(s[4]>=0)s[4]=pos.get(s[4]);
// shops keep their old names
const S=new Map(a.shops.map(s=>[s[0]+','+s[1]+','+s[2],s]));let sn=0;for(const s of b.shops){const o=S.get(s[0]+','+s[1]+','+s[2]);if(o&&o[3]!==s[3]){s[3]=o[3];sn++}}console.log('shops renamed back',sn,'of',b.shops.length);
fs.writeFileSync(fo,'MAP('+JSON.stringify(b)+');\n');console.log('written',(fs.statSync(fo).size/1e6).toFixed(2),'MB, buildings',b.b.length)
