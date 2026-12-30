const fs=require('fs'),vm=require('vm');vm.runInThisContext(['data','sdf','models'].map(f=>fs.readFileSync(__dirname+'/../js/'+f+'.js','utf8')).join('\n')+`
for(const k in MODELS){const t=Date.now(),m=getMesh(k),c={};m.reg.forEach(r=>c[m.regs[r]]=(c[m.regs[r]]||0)+1);
 console.log(k,m.n,Date.now()-t+'ms',JSON.stringify(c),Object.keys(MODELS[k].partes).filter(p=>!c[p]).map(p=>'FALTA '+p).join())}`,{});
