// writes the ground kinds, buildings, roads and pools round Bukit Nanas to a file for the hill solver
const fs=require('fs'),vm=require('vm');
let d=null;const c=vm.createContext({console,Math,performance,MAP:x=>{d=x},window:{},document:{},navigator:{}});
vm.runInContext(fs.readFileSync('data/map.js','utf8'),c);if(!d)d=vm.runInContext('MAPD',c);
const dec=(b,k0=10,at=0)=>{let x=b[at]/k0,z=b[at+1]/k0;return null};
const src=fs.readFileSync('js/core.js','utf8');const m=src.match(/const dec=|dec=\(|function dec/);
console.log('dec',m&&src.slice(m.index,m.index+260));
const R=[-1180,-1110,-450,-240];const K=d.kinds,X0=d.o[0]-45,Z0=d.o[1]-45,W=R[2]-R[0],H=R[3]-R[1],G=new Uint8Array(W*H);
console.log(K,d.ts);
for(const k in d.tiles){const[i,j]=k.split(',').map(Number),ax=X0+i*d.ts,az=Z0+j*d.ts;if(ax>R[2]||ax+d.ts<R[0]||az>R[3]||az+d.ts<R[1])continue;for(const q in d.tiles[k]){const[v,ix]=d.tiles[k][q];for(let a=0;a<ix.length;a+=3){const X=[0,1,2].map(n=>ax+v[ix[a+n]*2]/100-R[0]),Z=[0,1,2].map(n=>az+v[ix[a+n]*2+1]/100-R[1]);for(let z=Math.max(0,Math.ceil(Math.min(...Z)-.5));z<=Math.min(H-1,Math.max(...Z)-.5);z++){const y=z+.5;let lo=1e9,hi=-1e9;for(let e=0;e<3;e++){const f=(e+1)%3;if(Z[e]===Z[f])continue;const t=(y-Z[e])/(Z[f]-Z[e]);if(t<0||t>1)continue;const x=X[e]+(X[f]-X[e])*t;lo=Math.min(lo,x);hi=Math.max(hi,x)}for(let x=Math.max(0,Math.ceil(lo-.5));x<=Math.min(W-1,hi-.5);x++)G[z*W+x]=+q+1}}}}
fs.writeFileSync('../osm8/hl/kinds.bin',G);
const D=(a,m=10,o=0)=>{let x=a[o],z=a[o+1];const Q=[[x/m,z/m]];for(let i=o+2;i<a.length;i+=2){x+=a[i];z+=a[i+1];Q.push([x/m,z/m])}return Q};
const inR=(x,z,m=0)=>x>R[0]-m&&x<R[2]+m&&z>R[1]-m&&z<R[3]+m;
const B=[];d.b.forEach((b,i)=>{const P=D(b[4]);if(P.some(p=>inR(p[0],p[1])))B.push({i,s:b[0],h:b[1]/10,m:b[2]/10,n:b[3],P})});
const E=[];d.edges.forEach((e,i)=>{const P=D(e[7]);if(P.some(p=>inR(p[0],p[1])))E.push({i,a:e[0],b:e[1],k:e[2],w:e[4]/10,P})});
fs.writeFileSync('../osm8/hl/reg.json',JSON.stringify({R,K,B,E}));console.log(B.length,'buildings',E.length,'edges');
