// packs the solved hill into data/hill.js: one letter per 2 m, steps of 1.25 cm
const fs=require('fs'),[w,h,x0,z0,C]=JSON.parse(fs.readFileSync('../osm8/hl/new.json'));const b=fs.readFileSync('../osm8/hl/new.bin'),A=new Float32Array(b.buffer,b.byteOffset,w*h);
let s='',q=0;const fl=()=>{while(q>0){const n=Math.min(q,90);s+=n===1?'0':'~'+String.fromCharCode(33+n+(n+33>=92?1:0));q-=n}};
for(const v of A){const k=Math.round(v/.0125);if(k<=0){q++;continue}fl();if(k>1840)throw k;s+=String.fromCharCode(0xA1+k)}fl();
if(/['\\\n]/.test(s.replace(/~./g,'')))throw 'bad';s=s.replace(/~'/g,"~\\'").replace(/~\\(?!')/g,()=>{throw 'esc'});
fs.writeFileSync('data/hill.js',"'use strict';\n// the shape of Bukit Nanas: heights every 2 m (made by tools/hill), so streets climb gently and buildings stand level\nconst HILLD={x:"+x0+",z:"+z0+",w:"+w+",h:"+h+",c:"+C+",s:'"+s+"'};\n");
// read it back
const vm=require('vm');const c=vm.createContext({});vm.runInContext(fs.readFileSync('data/hill.js','utf8')+';globalThis.D=HILLD',c);const D=c.D,O=[];for(let i=0;i<D.s.length;i++){const k=D.s.charCodeAt(i);if(k===126){let n=D.s.charCodeAt(++i)-33;if(n+33>92)n--;while(n--)O.push(0)}else O.push(k<161?0:(k-161)*.0125)}
let m=0;for(let i=0;i<A.length;i++)m=Math.max(m,Math.abs(O[i]-A[i]));console.log('letters',D.s.length,'cells',O.length,w*h,'max error',m,'bytes',fs.statSync('data/hill.js').size);
