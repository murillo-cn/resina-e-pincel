// Mistura de tintas: modelo subtrativo (azul + amarelo = verde), comparação de tons e receitas
const Mix=(()=>{
 const lin=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4,srgb=v=>v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055;
 const rgb=h=>[1,3,5].map(i=>lin(parseInt(h.slice(i,i+2),16)/255)),hex=c=>'#'+c.map(v=>Math.round(srgb(Math.min(1,Math.max(0,v)))*255).toString(16).padStart(2,'0')).join('');
 const lab=h=>{const [r,g,b]=rgb(h),f=t=>t>.008856?Math.cbrt(t):7.787*t+16/116,x=f((.4124*r+.3576*g+.1805*b)/.9505),y=f(.2126*r+.7152*g+.0722*b),z=f((.0193*r+.1192*g+.9505*b)/1.089);return[116*y-16,500*(x-y),200*(y-z)]};
 const dist=(a,b)=>{const p=lab(a),q=lab(b);return Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])};
 const total=r=>Object.values(r).reduce((a,b)=>a+b,0);
 // cada pigmento absorve luz por canal (Kubelka-Munk suavizado); a mistura soma absorções
 function cor(rec){const n=total(rec),k=[0,0,0];let m=0;for(const id in rec){const w=rec[id]/n,p=PAINT[id];if(p.metal)m+=w;rgb(p.hex).forEach((v,i)=>{v=Math.min(.995,Math.max(.004,v));k[i]+=w*Math.sqrt((1-v)**2/(2*v))})}
  return{hex:hex(k.map(s=>{const K=s*s;return 1+K-Math.sqrt(K*K+2*K)})),metal:m>=.5?1:0}}
 const LIM=14,perto=(c,alvo)=>Math.max(0,1-(dist(c.hex,alvo.hex)+(!!c.metal!==!!alvo.metal?15:0))/50),serve=(c,alvo)=>perto(c,alvo)>=1-LIM/50;
 const loja=()=>PAINTS.filter(p=>!p.tom&&!p.mix),alvos=()=>PAINTS.filter(p=>!p.mix);
 const maisPerto=(c,L)=>L.reduce((a,p)=>perto(c,p)>perto(c,a)?p:a);
 // tons que não existem na loja: só saem da paleta de mistura
 [['ceu','Azul céu',{azul:1,branco:3},'azul'],['coral','Coral',{vermelho:1,branco:3,amarelo:1},'laranja'],['musgo','Verde musgo',{amarelo:3,azul:1,marrom:1},'verde'],['menta','Verde menta',{azul:1,amarelo:1,branco:4},'verde'],['petroleo','Azul petróleo',{azul:3,preto:1,amarelo:1},'azul'],
  ['ferrugem','Ferrugem',{vermelho:1,marrom:2,amarelo:1},'marrom'],['creme','Creme',{branco:5,amarelo:1},'amarelo'],['lilas','Lilás',{roxo:1,branco:3},'roxo'],['chumbo','Aço escuro',{prata:2,preto:1},'prata']
 ].forEach(([id,nome,rec,prox],n)=>{const p={id,nome,...cor(rec),tom:1,prox,i:60+n};PAINTS[p.i]=PAINT[id]=p});
 function registrar(m){const p={...m,...cor(m.rec),mix:1};p.bate=alvos().filter(a=>serve(p,a)).map(a=>a.id);const v=maisPerto(p,alvos());p.prox=v.prox||v.id;PAINTS[p.i]=PAINT[p.id]=p;return p}
 const mdc=(a,b)=>b?mdc(b,a%b):a,chave=r=>{const g=Object.values(r).reduce(mdc);return Object.keys(r).sort().map(k=>k+r[k]/g).join('-')};
 const bate=(c,alvo)=>c===alvo||!!PAINT[c].bate?.includes(alvo);
 const tem=alvo=>Object.keys(G.tintas).some(c=>G.tintas[c]>0&&bate(c,alvo));
 const soma=(c,alvo)=>Object.keys(c).reduce((s,k)=>s+(bate(k,alvo)?c[k]:0),0);
 const falta=(rec,q)=>Object.keys(rec).find(k=>(G.tintas[k]||0)<rec[k]/total(rec)*q-.01);
 function fazer(rec,q){const f=falta(rec,q);if(f){UI.toast('Falta '+PAINT[f].nome.toLowerCase()+' para essa quantidade.');return}
  const k=chave(rec);let m=G.mix.find(m=>chave(m.rec)===k);if(!m){if(G.mix.length>150){UI.toast('Caderno de receitas cheio.');return}const i=100+G.mix.length,c=cor(rec),a=maisPerto(c,alvos());m={id:'mix'+i,i,rec:{...rec},nome:(serve(c,a)?a.nome:'Tom de '+PAINT[a.prox||a.id].nome.toLowerCase())+' (mistura)'};G.mix.push(m);registrar(m)}
  for(const c in rec)G.tintas[c]=Math.max(0,G.tintas[c]-rec[c]/total(rec)*q);G.tintas[m.id]=Math.min(100,(G.tintas[m.id]||0)+q);save();return m}
 return{cor,perto,serve,registrar,bate,tem,soma,falta,fazer,total,maisPerto,alvos,loja}
})();
