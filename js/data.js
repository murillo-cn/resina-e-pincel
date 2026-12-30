// Todo o conteúdo do jogo fica aqui: para criar tinta, equipamento, cliente ou pacote, edite só este arquivo (e models.js para a escultura).
const PAINTS=[
 ['preto','Preto carvão','#1b1a1e',12],['branco','Branco osso','#f1ede2',12],['vermelho','Vermelho sangue','#b81f24',14],
 ['azul','Azul real','#2350b5',14],['amarelo','Amarelo sol','#f2b91d',14],['marrom','Marrom couro','#6d4024',12],
 ['pele','Tom de pele','#d69a72',14],['prata','Prata','#b9bec6',18,1],['verde','Verde goblin','#3f8a35',14],
 ['roxo','Roxo arcano','#6b34a0',16],['laranja','Laranja brasa','#e2641a',14],['turquesa','Turquesa','#189c9b',16],
 ['rosa','Rosa chiclete','#e0688f',16],['ouro','Ouro velho','#d19a35',22,1],['cobre','Cobre','#b0633a',20,1],
 ['cinza','Cinza pedra','#7d8086',12],['vinho','Vinho','#651a35',16],['areia','Areia','#c9a873',12]
].map(([id,nome,hex,preco,metal=0],i)=>({id,nome,hex,preco,metal,i}));
const PAINT=Object.fromEntries(PAINTS.map(p=>[p.id,p]));

const RESINS={
 padrao:{nome:'Resina padrão',cor:'#8d949c',risco:0,preco:75,ml:500,lava:'ipa',desc:'Barata. Lava com álcool isopropílico.'},
 agua:{nome:'Resina lavável em água',cor:'#5f9fc4',risco:3,preco:95,ml:500,lava:'agua',desc:'Dispensa álcool, mas pesa na conta de água.'},
 pro:{nome:'Resina ABS-like',cor:'#c9c4b8',risco:-5,preco:150,ml:500,lava:'ipa',desc:'Resistente: menos falhas e lixa sem perder detalhe.'}
};
const SUPPLIES={
 ipa:{nome:'Álcool isopropílico',qtd:1000,un:'ml',preco:38,desc:'Lava resina padrão e ABS-like.'},
 primer:{nome:'Primer em spray',qtd:100,un:'%',preco:42,desc:'Cinza, preto ou branco. Sem ele a tinta não pega.'},
 lixa:{nome:'Folhas de lixa',qtd:100,un:'%',preco:16,desc:'Grão 400 e 800 para sumir com marcas de suporte.'},
 shade:{nome:'Shade (lavagem de tinta)',qtd:100,un:'%',preco:26,desc:'Escorre para os recessos e cria sombra.'}
};
// nível 0 = o que você já tem
const EQUIP={
 impressora:{nome:'Impressora',niveis:[
  {nome:'Fótoncita 2K',vel:1,risco:9,kw:.9,det:0},
  {nome:'Fótoncita 6K',vel:1.5,risco:5,kw:1,det:6,preco:900,desc:'50% mais rápida, menos falhas, mais detalhe.'},
  {nome:'Saturnina 12K',vel:2.3,risco:1,kw:1.3,det:12,preco:2400,rep:45,desc:'Mais que o dobro da velocidade e falha quase zero.'}]},
 slot:{nome:'Segunda máquina',niveis:[{nome:'Uma impressora'},{nome:'Duas impressoras',preco:750,rep:20,desc:'Imprima dois pedidos ao mesmo tempo.'}]},
 alicate:{nome:'Alicate',niveis:[{nome:'Alicate comum',tol:.3},{nome:'Alicate de corte rente',tol:.6,preco:95,desc:'Zona de corte limpo duas vezes maior.'}]},
 lavagem:{nome:'Lavagem',niveis:[{nome:'Pote e escova'},{nome:'Estação de lavagem',auto:1,preco:380,desc:'Lava sozinha e gasta metade do líquido. Usa energia.'}]},
 cura:{nome:'Cura UV',niveis:[{nome:'Lanterna UV'},{nome:'Câmara de cura giratória',auto:1,preco:420,desc:'Cura por igual, no ponto certo. Usa energia.'}]},
 lixadeira:{nome:'Lixamento',niveis:[{nome:'Lixa na mão',r:.13,v:2.2},{nome:'Microrretífica',r:.17,v:5,preco:210,desc:'Lixa o dobro do rápido e gasta menos folha.'}]},
 pincel:{nome:'Pincéis',niveis:[
  {nome:'Kit escolar',tam:[.2,.12]},
  {nome:'Kit sintético',tam:[.24,.13,.06],seco:1,preco:85,desc:'Libera a ponta fina e o pincel seco (luzes).'},
  {nome:'Marta kolinsky',tam:[.28,.14,.045],seco:1,firme:1,preco:290,rep:15,desc:'Mão firme: metade da tinta invade a peça vizinha.'}]},
 aerografo:{nome:'Aerógrafo',niveis:[{nome:'Sem aerógrafo'},
  {nome:'Aerógrafo + compressor',r:.42,preco:680,rep:12,desc:'Cobre rápido, faz degradê e aplica primer. Usa energia.'},
  {nome:'Aerógrafo dupla ação',r:.42,fino:.16,preco:1350,rep:35,desc:'Acrescenta jato fino para detalhes.'}]},
 mascara:{nome:'Máscara líquida',niveis:[{nome:'Sem máscara'},{nome:'Máscara líquida',preco:130,desc:'Isola uma parte por vez: a tinta não vaza.'}]},
 luz:{nome:'Iluminação',niveis:[{nome:'Lâmpada incandescente',kw:.5},{nome:'Luminária LED',kw:.12,preco:140,desc:'Derruba o gasto fixo de energia da loja.'}]},
 solar:{nome:'Energia solar',niveis:[{nome:'Só rede elétrica',f:1},{nome:'Painel solar',f:.55,preco:1600,rep:30,desc:'Corta 45% da conta de luz.'}]},
 reuso:{nome:'Reúso de água',niveis:[{nome:'Direto no ralo',f:1},{nome:'Filtro de reúso',f:.5,preco:320,desc:'Corta metade da conta de água.'}]}
};
const LAYERS=[{n:'0,10 mm',t:.6,q:66,amp:.3,sp:.034},{n:'0,05 mm',t:1,q:84,amp:.13,sp:.02},{n:'0,03 mm',t:1.6,q:96,amp:.045,sp:.012}];
const DENS=[{n:'Leve',esp:.46,risco:13,ml:3},{n:'Média',esp:.33,risco:3,ml:7},{n:'Pesada',esp:.24,risco:0,ml:13}];

// Pacotes de arquivos. Cada modelo aponta para uma escultura em models.js e lista cores plausíveis por parte.
const PACKS=[
 {id:'inicio',nome:'Mesa de estreia',preco:0,rep:0,desc:'Os três arquivos que vieram com a impressora.',modelos:['slime','mago','cavaleiro']},
 {id:'masmorra',nome:'Masmorra faminta',preco:320,rep:8,desc:'O baú que morde e quem recolhe as sobras.',modelos:['mimico','ceifador']},
 {id:'floresta',nome:'Raízes antigas',preco:560,rep:20,desc:'Guardiões de pedra, musgo e esporos.',modelos:['cogumelo','golem']},
 {id:'covil',nome:'Covil do dragão',preco:980,rep:35,desc:'Peças de chefe: caras, detalhadas e disputadas.',modelos:['dragao','olho']}
];
const MODELS={
 slime:{nome:'Rei Slime',preco:85,ml:32,min:110,partes:{corpo:['Corpo',['azul','verde','rosa','roxo','turquesa']],olhos:['Olhos',['branco','amarelo']],coroa:['Coroa',['amarelo','ouro','prata']],base:['Base',['marrom','cinza','preto']]}},
 mago:{nome:'Mago da torre',preco:120,ml:40,min:150,partes:{manto:['Manto',['azul','vermelho','roxo','vinho']],chapeu:['Chapéu',['azul','vermelho','preto','roxo']],pele:['Pele',['pele','verde']],barba:['Barba',['branco','cinza','marrom']],cajado:['Cajado',['marrom','preto']],gema:['Gema',['amarelo','vermelho','turquesa']],base:['Base',['marrom','cinza','areia']]}},
 cavaleiro:{nome:'Cavaleiro juramentado',preco:140,ml:44,min:165,partes:{armadura:['Armadura',['prata','preto','ouro']],capa:['Capa',['vermelho','azul','vinho','verde']],escudo:['Escudo',['azul','vermelho','amarelo','branco']],lamina:['Lâmina',['prata','branco']],couro:['Couro',['marrom','preto']],pluma:['Pluma',['vermelho','amarelo','branco']],base:['Base',['marrom','cinza','areia']]}},
 mimico:{nome:'Baú mímico',preco:165,ml:48,min:160,partes:{madeira:['Madeira',['marrom','vinho','cinza']],metal:['Ferragens',['prata','ouro','cobre']],dentes:['Dentes',['branco','areia']],lingua:['Língua',['rosa','vermelho','roxo']],olhos:['Olhos',['amarelo','branco','verde']],base:['Base',['cinza','marrom']]}},
 ceifador:{nome:'Ceifador',preco:180,ml:42,min:180,partes:{manto:['Manto',['preto','vinho','roxo','azul']],osso:['Ossos',['branco','areia']],cabo:['Cabo',['marrom','preto']],lamina:['Lâmina',['prata','cobre']],base:['Base',['cinza','preto','marrom']]}},
 cogumelo:{nome:'Lanceiro cogumelo',preco:195,ml:44,min:165,partes:{chapeu:['Chapéu',['vermelho','roxo','laranja','azul']],pintas:['Pintas',['branco','amarelo']],corpo:['Corpo',['branco','areia','pele']],olhos:['Olhos',['preto']],lanca:['Lança',['marrom']],ponta:['Ponta',['prata','cobre','cinza']],base:['Base',['verde','marrom']]}},
 golem:{nome:'Golem de musgo',preco:230,ml:70,min:210,partes:{pedra:['Pedra',['cinza','areia','marrom']],musgo:['Musgo',['verde','turquesa','laranja']],runas:['Runas',['turquesa','amarelo','laranja']],base:['Base',['marrom','verde','cinza']]}},
 dragao:{nome:'Dragão jovem',preco:340,ml:85,min:260,partes:{escamas:['Escamas',['vermelho','verde','azul','preto','ouro']],barriga:['Barriga',['areia','amarelo','branco','laranja']],asas:['Asas',['vinho','laranja','roxo','preto']],chifres:['Chifres e garras',['branco','preto','areia']],olhos:['Olhos',['amarelo','verde','turquesa']],base:['Base',['cinza','marrom']]}},
 olho:{nome:'Olho tirano',preco:310,ml:66,min:230,partes:{corpo:['Corpo',['roxo','vinho','verde','laranja']],olho:['Olhos',['branco','amarelo']],iris:['Íris',['vermelho','verde','turquesa','preto']],dentes:['Dentes',['branco','areia']],boca:['Gengiva',['vermelho','rosa','vinho']],base:['Base',['cinza','preto','marrom']]}}
};
// Pedidos livres: o cliente dá um clima, não cores
const THEMES={
 quente:{nome:'cores quentes, fogo e brasa',ok:['vermelho','amarelo','laranja','ouro','cobre','marrom','vinho','areia']},
 frio:{nome:'cores frias, gelo e mar',ok:['azul','turquesa','roxo','prata','branco','cinza']},
 sombrio:{nome:'bem sombrio, clima de cripta',ok:['preto','vinho','cinza','roxo','marrom','prata']},
 vivo:{nome:'colorido e vivo, para chamar atenção na mesa',ok:['vermelho','azul','amarelo','verde','laranja','turquesa','rosa','roxo']}
};
const CLIENTS=[
 ['Bento','joga RPG com os primos',42],['Dona Célia','avó que mestra aos domingos',50],['Tainá','coleciona chefões',64],
 ['Rafa','monta exércitos inteiros',55],['Ícaro','pinta também, repara em tudo',74],['Lia','quer um presente',46],
 ['Seu Osvaldo','dono de luderia',60],['Mirela','streamer de campanha',66],['Caio','primeira miniatura da vida',38],
 ['Yumi','jurada de concurso',80],['Téo','adora monstros',50],['Nádia','arquiteta detalhista',70],
 ['Jonas','mestra na faculdade',48],['Marta','monta dioramas',57],['Davi','joga wargame aos sábados',52],['Iara','troca miniaturas por correio',44]
].map(([nome,bio,exig],i)=>({nome,bio,exig,i}));
const FALAS={
 amou:['Ficou melhor do que eu imaginei! Fica com o troco.','Minha mesa vai surtar. Toma, isto é por fora.','Que acabamento! Você merece uma gorjeta.'],
 gostou:['Gostei, é isso mesmo que eu pedi.','Bom trabalho, vai direto para a mesa.','Ficou bonita. Volto com outro pedido.'],
 odiou:['Hum... não era bem isso. Mas combinado é combinado, está pago.','Vou ser sincero: não curti. Aqui está o valor.','Esperava mais. Pago, mas não sei se volto.']
};
const BANDEIRAS=[{n:'verde',f:1,c:'#2f9e57'},{n:'amarela',f:1.18,c:'#e0a400'},{n:'vermelha',f:1.4,c:'#d2342a'}];
const STAGES=[['suportes','Suportes'],['lavar','Lavar'],['curar','Curar'],['lixar','Lixar'],['primer','Primer'],['pintar','Pintar']];
