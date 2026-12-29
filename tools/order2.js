// after post.js: railway lines, stations and street names keep their old numbers: node post2.js old.js new.js
const fs=require('fs');const L=f=>{let d;const MAP=x=>{d=x};eval(fs.readFileSync(f,'utf8'));return d};const[,,fa,fb]=process.argv,a=L(fa),b=L(fb);
const used=new Set(),out=[];for(const r of a.rail){const s=JSON.stringify(r);let i=b.rail.findIndex((q,i)=>!used.has(i)&&JSON.stringify(q)===s);if(i<0){// the line was cut at another place: take the longest one that shares its first or last points
const n=r[1].length;i=b.rail.findIndex((q,i)=>!used.has(i)&&q[0]===r[0]&&(q[1][0]===r[1][0]&&q[1][1]===r[1][1]));console.log('rail',a.rail.indexOf(r),'not the same, start match',i,n,i>=0?b.rail[i][1].length:'')}if(i>=0){used.add(i);out.push(b.rail[i])}else{out.push(r);console.log('kept the old line',a.rail.indexOf(r))}}
b.rail.forEach((r,i)=>{if(!used.has(i))out.push(r)});b.rail=out;
const key=s=>s[2]+s[3],have=new Set(a.stn.map(key));b.stn=[...a.stn,...b.stn.filter(s=>!have.has(key(s)))];
console.log('names same',a.names.filter((n,i)=>b.names[i]===n).length,'of',a.names.length,'new',b.names.length,'edges',a.edges.length,b.edges.length,'same edges',a.edges.filter((e,i)=>JSON.stringify(e.slice(2))===JSON.stringify((b.edges[i]||[]).slice(2))).length);
console.log('stn',JSON.stringify(b.stn.map(s=>s.slice(0,4))));console.log('buildings',a.b.length,b.b.length,'trees',a.trees.length,b.trees.length,'props',a.props.length,b.props.length,'tiles',Object.keys(a.tiles).length,Object.keys(b.tiles).length);
fs.writeFileSync(fb,'MAP('+JSON.stringify(b)+');\n');console.log((fs.statSync(fb).size/1e6).toFixed(2),'MB')
