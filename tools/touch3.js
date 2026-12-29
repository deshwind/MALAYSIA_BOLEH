// removes the two buildings that were cut by hand and came back whole, and keeps the rest: node touch3.js map.js
const fs=require('fs');const f=process.argv[2];let M;(new Function('MAP',fs.readFileSync(f,'utf8')))(d=>{M=d});
const dec=o=>{let x=o[0],z=o[1];const P=[[x/10,z/10]];for(let i=2;i<o.length;i+=2){x+=o[i];z+=o[i+1];P.push([x/10,z/10])}return P},cen=P=>{let x=0,z=0,s=0;for(let i=1;i<P.length;i++){const p=P[i-1],q=P[i],c=p[0]*q[1]-q[0]*p[1];s+=c;x+=(p[0]+q[0])*c;z+=(p[1]+q[1])*c}return[x/3/s,z/3/s,Math.abs(s/2)]};
const N0=+process.argv[3],O=[-2175,-1545,945,825],bad=[];M.b.forEach((b,i)=>{if(i<N0)return;const c=cen(dec(b[4]));if(c[0]>O[0]&&c[0]<O[2]&&c[1]>O[1]&&c[1]<O[3]){bad.push(i);console.log(i,b[0],b[3],c.map(v=>Math.round(v)).join())}});
if(process.argv[4]==='go'){for(const i of bad.sort((a,b)=>b-a)){M.b.splice(i,1);for(const s of M.shops)if(s[4]===i)s[4]=-1;else if(s[4]>i)s[4]--}fs.writeFileSync(f,'MAP('+JSON.stringify(M)+');\n');console.log('left',M.b.length)}
const T=M.b.slice(N0).reduce((o,b)=>(o[b[0]]=(o[b[0]]||0)+1,o),{});console.log(T);
