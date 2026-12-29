// second round of hand corrections on data/map.js: the LRT stations. Run once, from the game folder
const fs=require('fs');let M,F='data/map.js';global.MAP=d=>{M=d};const src=fs.readFileSync(F,'utf8');eval(src);
const dec=(a,m=10,o=0)=>{let x=a[o],z=a[o+1];const P=[[x/m,z/m]];for(let i=o+2;i<a.length;i+=2){x+=a[i];z+=a[i+1];P.push([x/m,z/m])}return P};
const enc=P=>{const o=[];let x=0,z=0;P.forEach((p,i)=>{const a=Math.round(p[0]*10),b=Math.round(p[1]*10);o.push(i?a-x:a,i?b-z:b);x=a;z=b});return o};
if(M.stn.some(s=>s[2]==='Plaza Rakyat'))throw 'already done';
// Plaza Rakyat: the railway runs where the unfinished mall stood; only the round front of it stays
{const P=dec(M.b[16][4]);P.pop();const a=[-1057,214],t=[127,134],l=Math.hypot(...t),n=[-t[1]/l,t[0]/l],D=13,d=p=>(p[0]-a[0])*n[0]+(p[1]-a[1])*n[1]-D;const O=[];for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length],A=d(p),B=d(q);if(A>=0)O.push(p);if((A>=0)!==(B>=0)){const k=A/(A-B);O.push([p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k])}}
// the largest connected piece
const far=O.filter(p=>p[0]>-1012);console.log(O.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' '));far.push(far[0]);M.b[16][4]=enc(far);M.b[16][3]='Plaza Rakyat';M.b[16][1]=140;M.b[16][5]=far.slice(1).map((q,i)=>Math.hypot(q[0]-far[i][0],q[1]-far[i][1])>6?60:0)}
M.b[2020][0]='station';
M.stn.push([-7700,5670,'Hang Tuah','l',66],[-9920,2820,'Plaza Rakyat','l',76]);
const i=src.indexOf('MAP(');fs.writeFileSync(F,src.slice(0,i)+'MAP('+JSON.stringify(M)+')'+(/\);\s*$/.test(src)?';\n':'\n'));
const f=fs.readFileSync('data/fix.js','utf8'),j=f.indexOf('{'),k=f.lastIndexOf('}'),X=JSON.parse(f.slice(j,k+1));for(const b of[2893,2894,2637,2638])if(!X.skip.includes(b))X.skip.push(b);delete X.h[16];fs.writeFileSync('data/fix.js',f.slice(0,j)+JSON.stringify(X)+f.slice(k+1));console.log('ok',X.h[16],X.m[16],M.b[16]);
