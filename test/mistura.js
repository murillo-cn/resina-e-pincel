// mistura: teoria de cor, aceitação pelo cliente, consumo, salvamento
const fs=require('fs'),s=fs.readFileSync(__dirname+'/play.js','utf8'),cab=s.slice(0,s.indexOf("await s('0capa')"));
const corpo=`await p.click('#capa button');
console.log(await p.evaluate(()=>{const L=[],ok=(n,v)=>L.push((v?'ok   ':'FALHA ')+n),cor=r=>Mix.cor(r);UI.fecharModal();
 const v=cor({azul:1,amarelo:2});ok('azul+amarelo serve como verde '+v.hex+' '+Mix.perto(v,PAINT.verde).toFixed(2),Mix.maisPerto(v,Mix.alvos()).id==='verde'||Mix.serve(v,PAINT.verde));
 ok('vermelho+amarelo puxa laranja '+cor({vermelho:1,amarelo:3}).hex,Mix.maisPerto(cor({vermelho:1,amarelo:3}),Mix.loja()).id==='laranja');
 L.push('tons: '+PAINTS.filter(p=>p.tom).map(p=>p.id+' '+p.hex+' ~'+p.prox).join(', '));
 const T=PAINTS.filter(p=>p.tom);ok('tons não se confundem com a loja',T.every(t=>!Mix.loja().some(l=>Mix.serve(t,l))||L.push('   perto demais: '+t.id+'/'+t.prox)&&0));
 G.pedidos=[{id:77,cli:0,modelo:'slime',exig:40,cores:{corpo:'verde',olhos:'branco',coroa:'ceu'},preco:100,venc:5}];const m=getMesh('slime'),j={id:78,modelo:'slime',pedido:77,resina:'padrao',camada:1,incl:35,dens:1,stage:'pintar',det:0,cortes:[]};G.jobs=[j];UI.banca(78);return L.join('\\n')}));
await A('mistura');for(const d of['azul','branco','branco','branco'])await p.click('[data-a="mx:'+d+':1"]');await p.click('[data-a="mxa:ceu"]');await p.screenshot({path:out+'/x'+(mob?'m':'')+'.png'});
await p.click('[data-a=mxok]');await A('fecha');await p.waitForTimeout(600);await p.screenshot({path:out+'/xb'+(mob?'m':'')+'.png'});
console.log(await p.evaluate(()=>{const L=[],ok=(n,v)=>L.push((v?'ok   ':'FALHA ')+n),j=B.S.job,F=j.F,m=B.S.m;ok('consumo',Math.round(G.tintas.azul)===93&&Math.round(G.tintas.mix100)===30&&B.S.paint==='mix100');
 for(let i=0;i<m.n;i++){const r=m.regs[m.reg[i]],c=r==='coroa'?PAINT.mix100:r==='olhos'?PAINT.branco:PAINT.azul;F.cov[i]=1;F.pid[i]=c.i}const n=Jogo.nota(j);ok('mistura vale como pedido; cor errada não: '+n.notas,!n.notas.some(x=>x.startsWith('Coroa'))&&n.notas.some(x=>x.startsWith('Corpo')));
 G.rep=50;let t=0;for(let i=0;i<300;i++)if(Jogo.criar().tom)t++;ok('pedidos com tom especial '+t+'/300',t>20&&t<150);Mix.fazer({azul:2,branco:6},30);ok('mesma proporção reaproveita receita',G.mix.length===1);save();return L.join('\\n')}));
await p.waitForFunction(()=>!DB.busy);await p.reload();await p.waitForFunction(()=>UI.dirty===false);await p.waitForTimeout(500);console.log(await p.evaluate(()=>(G.mix.length===1&&PAINT.mix100?.hex?'ok   ':'FALHA ')+'receita sobrevive ao recarregar'));await b.close();srv.close()})().catch(e=>{console.log('FALHA',e);process.exit(1)});`;
const f=__dirname+'/_m'+process.argv[3]+'.js';fs.writeFileSync(f,cab+corpo);require(f);process.on('exit',()=>fs.unlinkSync(f));
