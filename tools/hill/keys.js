const fs=require('fs'),vm=require('vm');
const c=vm.createContext({console,Math,performance});
vm.runInContext(fs.readFileSync('data/map.js','utf8')+';this.MAPD=MAPD',c);
const d=c.MAPD;for(const k in d){const v=d[k];console.log(k,Array.isArray(v)?'['+v.length+'] '+JSON.stringify(v[0]).slice(0,160):typeof v==='object'?'{'+Object.keys(v).length+'} '+JSON.stringify(v).slice(0,160):JSON.stringify(v).slice(0,100))}
