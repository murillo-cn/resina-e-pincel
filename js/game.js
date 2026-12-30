// Regras: estado, relógio, pedidos, nota, dinheiro, contas e salvamento
const novo=()=>({v:1,dia:1,min:540,din:320,rep:5,seq:1,tint:0,
 ins:{ipa:1000,primer:100,lixa:100,shade:0},resina:{padrao:500,agua:0,pro:0},tintas:{preto:100,branco:100,vermelho:100,azul:100,amarelo:100,marrom:100,pele:100,prata:100},
 eq:Object.fromEntries(Object.keys(EQUIP).map(k=>[k,0])),packs:['inicio'],ofertas:[],pedidos:[],jobs:[],vitrine:[],mix:[],contas:[],uso:{luz:0,agua:0},bandeira:0,
 chegadas:[],hist:[],hoje:{ganho:0,gasto:0,gorjeta:0},stats:{feitas:0,amou:0},visto:{}});
let G=novo();
const R=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)],brl=v=>(v<0?'−':'')+'R$ '+Math.abs(Math.round(v)).toLocaleString('pt-BR');
const Jogo={
 TAR_LUZ:1.7,TAR_AGUA:.045,ALUGUEL:210,
 modelos:()=>PACKS.filter(p=>G.packs.includes(p.id)).flatMap(p=>p.modelos),
 slots:()=>1+G.eq.slot,
 corte:t=>G.contas.some(c=>c.t===t&&!c.paga&&G.dia>c.venc+3),
 semLuz(){return this.corte('luz')},
 grana(v,why){G.din+=v;if(v>0)G.hoje.ganho+=v;else G.hoje.gasto-=v;G.hist.unshift([G.dia,why,Math.round(v)]);G.hist.length=Math.min(G.hist.length,40)},
 // pedidos
 criar(tut){const cli=tut?CLIENTS[8]:pick(CLIENTS.filter(c=>c.exig<52+G.rep*.7)),mod=tut?'slime':pick(this.modelos()),M=MODELS[mod],livre=!tut&&Math.random()<.27,o={id:G.seq++,cli:cli.i,modelo:mod,exig:cli.exig,cores:{},tema:null};
  if(livre)o.tema=pick(Object.keys(THEMES));else{const ks=Object.keys(M.partes).filter(k=>k!=='base'),n=tut?3:Math.max(2,Math.round(ks.length*R(.55,1)));const sh=ks.slice().sort(()=>Math.random()-.5).slice(0,n);
   for(const k of ks)if(tut||sh.includes(k)){let c=M.partes[k][1];const own=c.filter(x=>Mix.tem(x));if(own.length&&Math.random()<.75)c=own;o.cores[k]=pick(c)}if(tut)o.cores={corpo:'azul',olhos:'branco',coroa:'amarelo'};
   // às vezes o cliente quer um tom que só sai de mistura, e paga mais por isso
   if(!tut&&G.rep>=8&&Math.random()<.35){const op=Object.keys(o.cores).flatMap(k=>PAINTS.filter(p=>p.tom&&M.partes[k][1].includes(p.prox)).map(p=>[k,p.id]));if(op.length){const [k,c]=pick(op);o.cores[k]=c;o.tom=1}}}
  o.preco=Math.round(M.preco*(.95+G.rep/160+R(0,.18)+(cli.exig-50)/220)*(o.tom?1.15:1)/5)*5;o.prazo=tut?3:Math.random()<.2?1:Math.random()<.5?2:3;return o},
 aceitar(id){const i=G.ofertas.findIndex(o=>o.id===id),o=G.ofertas.splice(i,1)[0];o.venc=G.dia+o.prazo;G.pedidos.push(o);Som.clique();save()},
 recusar(id){G.ofertas=G.ofertas.filter(o=>o.id!==id);save()},
 sorteia(){const n=2+Math.floor(G.rep/28);G.chegadas=Array.from({length:n},(_,i)=>Math.round(R(555,1020))).sort((a,b)=>a-b)},
 // impressão
 calc(mod,c){const M=MODELS[mod],e=B.eq('impressora'),t=Math.round(M.min*LAYERS[c.camada].t/e.vel*(c.incl<15?.85:1)),ml=M.ml+DENS[c.dens].ml;let r=e.risco+DENS[c.dens].risco+RESINS[c.resina].risco+Math.max(0,Math.abs(c.incl-38)-10)*.6;return{t,ml,risco:Math.round(B.cl(r,0,60))}},
 imprimir(mod,ped,c){const k=this.calc(mod,c);if(this.semLuz())return UI.toast('Energia cortada. Pague a conta de luz.');if(G.resina[c.resina]<k.ml)return UI.toast('Resina insuficiente. Compre na loja.');const s=[0,1].slice(0,this.slots()).find(i=>!G.jobs.some(j=>j.stage==='imprimindo'&&j.slot===i));if(s==null)return UI.toast('Todas as impressoras estão ocupadas.');
  G.resina[c.resina]-=k.ml;const first=!G.visto.print;G.visto.print=1;const j={id:G.seq++,modelo:mod,pedido:ped,...c,stage:'imprimindo',slot:s,dur:k.t,falta:k.t,det:B.eq('impressora').det,falha:!first&&Math.random()*100<k.risco};if(j.falha)j.quando=R(.3,.9);G.jobs.push(j);save();return j},
 tickPrint(dm){for(const j of G.jobs)if(j.stage==='imprimindo'&&j.falta>0&&!j.falhou){if(this.semLuz())continue;const d=Math.min(dm,j.falta);j.falta-=d;G.uso.luz+=B.eq('impressora').kw*d/60;if(j.falha&&1-j.falta/j.dur>=j.quando){j.falhou=true;Som.ruim();UI.toast('A impressão de '+MODELS[j.modelo].nome+' soltou da mesa.')}else if(j.falta<=0){Som.sino();UI.toast(MODELS[j.modelo].nome+' terminou de imprimir.')}UI.dirty=true}},
 retirar(j){if(j.falhou){G.jobs=G.jobs.filter(x=>x!==j);save();return null}j.stage='suportes';j.slot=null;save();return j},
 avancar(j){const ks=STAGES.map(s=>s[0]),i=ks.indexOf(j.stage);if(j.stage==='primer'&&B.progress(j)<.05)return;j.stage=ks[i+1]||'pronto';save()},
 nota(j){const F=j.F,m=getMesh(j.modelo),o=G.pedidos.find(p=>p.id===j.pedido),cl=B.cl,N=[],ps=B.parts(j),n={};
  n.impressao=cl((LAYERS[j.camada].q+j.det)/100);const b=B.bumps(m,F),sd=B.mean(m,i=>F.sand[i]);n.acabamento=cl(1-b/260-Math.max(0,sd-.04)*2.2);if(b>70)N.push('Dá para ver marcas de suporte.');if(sd>.18)N.push('Lixou demais e perdeu detalhe.');
  const wet=B.mean(m,i=>F.wet[i]);const under=B.mean(m,i=>cl(1-F.cure[i]/.7)),over=B.mean(m,i=>cl((F.cure[i]-1.5)*1.5));n.cura=cl(1-wet*1.4-under*1.2-over*.8);if(wet>.15)N.push('Sobrou resina sem lavar, está pegajosa.');if(under>.2)N.push('Cura incompleta: a peça está mole.');if(over>.2)N.push('Cura em excesso amarelou a resina.');
  const pl=B.mean(m,i=>cl(1-F.prim[i]/.45)),ph=B.mean(m,i=>cl((F.prim[i]-1.4)*1.6));n.primer=cl(1-pl*1.1-ph*.9);if(pl>.25)N.push('Faltou primer: a tinta vai descascar.');if(ph>.2)N.push('Primer grosso demais escondeu detalhes.');
  let sw=0,sa=0,ct=0,cv=0;const used=new Set();for(const k in ps){const p=ps[k],w=Math.sqrt(p.t),al=o?.cores?.[k];ct+=p.t;cv+=p.cov;for(const c in p.c)if(p.c[c]>p.t*.25)used.add(c);let v;if(al){v=Mix.soma(p.c,al)/p.t;if(v<.6)N.push(MODELS[j.modelo].partes[k][0]+': pedi '+PAINT[al].nome.toLowerCase()+'.')}
    else if(o?.tema){let g=0;for(const c in p.c)if(THEMES[o.tema].ok.includes(PAINT[c].prox||c))g+=p.c[c];v=g/p.t}else{const best=Math.max(0,...Object.values(p.c));v=(p.cov*.4+best*.6)/p.t}const ww=k==='base'&&!al?w*.5:w;sw+=ww;sa+=ww*cl(v/.92)}
  n.pintura=sa/sw;if(o?.tema){if(used.size<3){n.pintura*=.8;N.push('Queria mais variedade de cores.')}if(n.pintura<.6)N.push('Fugiu do clima que eu pedi: '+THEMES[o.tema].nome+'.')}if(cv/ct<.85)N.push('Ficaram partes sem tinta.');
  const sh=B.mean(m,i=>F.sh[i]),hl=B.mean(m,i=>F.hl[i]);n.tecnica=cl(sh*1.1)*.5+cl(hl*1.3)*.5;if(sh<.2&&hl<.2&&cv/ct>.7)N.push('Faltou sombra e luz para dar volume.');
  const q=(.5+.5*cl(n.pintura/.7))*100*(n.impressao*.1+n.acabamento*.14+n.cura*.1+n.primer*.1+n.pintura*.42+n.tecnica*.14);return{n,q:Math.round(q),notas:N,sh,hl}},
 entregar(j){const o=G.pedidos.find(p=>p.id===j.pedido),r=this.nota(j),gosto=r.q+R(-7,7),atraso=Math.max(0,G.dia-o.venc);let h,gor=0,rep;
  if(gosto>=o.exig+10){h='amou';gor=Math.round(o.preco*R(.12,.34)/5)*5;rep=4}else if(gosto>=o.exig-4){h='gostou';gor=Math.random()<.25?Math.round(o.preco*.08/5)*5:0;rep=2}else{h='odiou';rep=-3}
  let val=o.preco;if(atraso){val=Math.round(val*.8);rep-=2}this.grana(val,'Entrega: '+MODELS[o.modelo].nome);if(gor){this.grana(gor,'Gorjeta de '+CLIENTS[o.cli].nome);G.hoje.gorjeta+=gor}
  G.rep=B.cl(G.rep+rep,0,100);G.stats.feitas++;if(h==='amou')G.stats.amou++;G.pedidos=G.pedidos.filter(p=>p!==o);G.jobs=G.jobs.filter(x=>x!==j);h==='odiou'?Som.ruim():Som.moeda();save();return{...r,h,gor,val,rep,atraso,o,fala:pick(FALAS[h])}},
 vitrine(j){const r=this.nota(j),pr=Math.round(MODELS[j.modelo].preco*(.35+r.q/100*.75)/5)*5;G.jobs=G.jobs.filter(x=>x!==j);G.vitrine.push({...j,q:r.q,preco:pr});save();return{...r,pr}},
 vende(v,why){G.vitrine=G.vitrine.filter(x=>x!==v);this.grana(v.preco,'Vitrine: '+MODELS[v.modelo].nome);Som.moeda();UI.toast(MODELS[v.modelo].nome+' vendida na vitrine por '+brl(v.preco)+'.');UI.shelf()},
 comprar(t,k){let p;if(t==='ins')p=SUPPLIES[k].preco;if(t==='resina')p=RESINS[k].preco;if(t==='tinta')p=PAINT[k].preco;if(t==='eq')p=EQUIP[k].niveis[G.eq[k]+1].preco;if(t==='pack')p=PACKS.find(x=>x.id===k).preco;if(G.din<p)return UI.toast('Dinheiro insuficiente.');
  let n;if(t==='ins'){G.ins[k]+=SUPPLIES[k].qtd;n=SUPPLIES[k].nome}if(t==='resina'){G.resina[k]+=RESINS[k].ml;n=RESINS[k].nome}if(t==='tinta'){G.tintas[k]=(G.tintas[k]||0)+100;n='Tinta '+PAINT[k].nome}if(t==='eq'){G.eq[k]++;n=B.eq(k).nome}if(t==='pack'){G.packs.push(k);n='Pacote '+PACKS.find(x=>x.id===k).nome}
  this.grana(-p,n);Som.moeda();save();UI.toast(n+' comprado.');UI.equip()},
 previsao(){const f=BANDEIRAS[G.bandeira].f;return{luz:22+G.uso.luz*this.TAR_LUZ*f*B.eq('solar').f,agua:18+G.uso.agua*this.TAR_AGUA*B.eq('reuso').f}},
 fatura(){const p=this.previsao(),v=G.dia+2;for(const [t,n,x] of[['luz','Conta de luz',p.luz],['agua','Conta de água',p.agua],['aluguel','Aluguel do ponto',this.ALUGUEL]])G.contas.unshift({id:G.seq++,t,n,v:Math.round(x),venc:v,paga:false,det:t==='luz'?G.uso.luz.toFixed(1).replace('.',',')+' kWh, bandeira '+BANDEIRAS[G.bandeira].n:t==='agua'?Math.round(G.uso.agua)+' litros':'semanal'});
  G.uso={luz:0,agua:0};G.bandeira=pick([0,0,1,1,2])},
 pagar(id){const c=G.contas.find(c=>c.id===id);if(G.din<c.v)return UI.toast('Dinheiro insuficiente.');c.paga=true;this.grana(-c.v,c.n);Som.clique();save()},
 emprestimo(){this.grana(250,'Empréstimo');G.contas.unshift({id:G.seq++,t:'emp',n:'Empréstimo com juros',v:300,venc:G.dia+7,paga:false,det:'R$ 250 emprestados'});Som.moeda();save()},
 // fim do dia: a noite passa, impressões continuam
 fimDia(){const rel={...G.hoje,dia:G.dia,ev:[]};const noite=(24*60-G.min)+540;this.tickPrint(noite);G.uso.luz+=B.eq('luz').kw*2;G.uso.agua+=40;
  G.dia++;G.min=540;G.hoje={ganho:0,gasto:0,gorjeta:0};G.ofertas=[];
  for(const o of[...G.pedidos])if(G.dia>o.venc+2){G.pedidos=G.pedidos.filter(p=>p!==o);G.jobs.forEach(j=>{if(j.pedido===o.id)j.pedido=null});G.rep=B.cl(G.rep-5,0,100);rel.ev.push(CLIENTS[o.cli].nome+' cancelou o pedido por atraso.')}
  for(const c of G.contas)if(!c.paga&&G.dia===c.venc+1){c.v=Math.round(c.v*1.1);rel.ev.push(c.n+' venceu: multa de 10%.')}if(this.semLuz())rel.ev.push('A energia foi cortada por falta de pagamento.');if(this.corte('agua'))rel.ev.push('A água foi cortada por falta de pagamento.');if(this.corte('aluguel')){G.rep=B.cl(G.rep-3,0,100);rel.ev.push('O dono do ponto cobrou o aluguel na frente dos clientes: reputação −3.')}
  if(G.dia%7===1){this.fatura();rel.ev.push('Chegaram as contas da semana. Vencem em 2 dias.')}
  G.contas=G.contas.filter((c,i)=>!c.paga||i<12);this.sorteia();save();return rel},
 tick(dt,vel){const dm=dt*vel;const a=G.min;G.min+=dm;this.tickPrint(dm);G.uso.luz+=B.eq('luz').kw*dm/60;
  while(G.chegadas.length&&G.chegadas[0]<=G.min){G.chegadas.shift();if(G.ofertas.length<4){G.ofertas.push(this.criar());Som.sino();UI.toast('Cliente novo no balcão.');UI.dirty=true}}
  if(Math.floor(a/60)!==Math.floor(G.min/60))for(const v of[...G.vitrine])if(Math.random()<.05+G.rep/900){this.vende(v);UI.dirty=true;break}
  if(G.min>=1380)UI.fechar(true)}
};
// salvamento no navegador (IndexedDB guarda também a pintura de cada peça)
const DB={o:null,open(){return new Promise(r=>{try{const q=indexedDB.open('resina-pincel',1);q.onupgradeneeded=()=>q.result.createObjectStore('s');q.onsuccess=()=>{this.o=q.result;r()};q.onerror=()=>r()}catch(e){r()}})},
 get(){return new Promise(r=>{if(!this.o)return r();try{const q=this.o.transaction('s').objectStore('s').get('g');q.onsuccess=()=>r(q.result);q.onerror=()=>r()}catch(e){r()}})},
 put(v){if(!this.o)return;if(this.busy){this.pend=true;return}try{const t=this.o.transaction('s','readwrite');this.busy=true;t.objectStore('s').put(v,'g');t.oncomplete=t.onerror=t.onabort=()=>{this.busy=false;if(this.pend){this.pend=false;this.put(G)}}}catch(e){this.busy=false}}};
let ligado=false;const save=()=>{if(ligado)DB.put(G);UI.dirty=true};
