// Cena 3D: oficina, impressoras, bancada e materiais
const W=(()=>{
 const T=THREE,cv=document.getElementById('cena'),ren=new T.WebGLRenderer({canvas:cv,antialias:true}),sc=new T.Scene(),cam=new T.PerspectiveCamera(34,1,.1,120);
 ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.localClippingEnabled=true;ren.toneMapping=T.LinearToneMapping;
 const lin=h=>new T.Color(h),mats={};
 const M=(c,r=.75,m=0,o={})=>mats[c+r+m]||(mats[c+r+m]=new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o}));
 const add=(p,g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;p.add(o);return o};
 const box=(a,b,c)=>new T.BoxGeometry(a,b,c),cyl=(a,b,h,n=28)=>new T.CylinderGeometry(a,b,h,n);
 const tex=(w,h,f,rx=1,ry=1)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return t};
 // reflexos para metais e resina molhada
 {const e=new T.Scene();e.background=lin('#56686a');const b=(c,i,x,y,z,s)=>{const m=new T.Mesh(box(s,s,.1),new T.MeshBasicMaterial({color:lin(c).multiplyScalar(i)}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};
  b('#fff2d8',5,3,5,4,3);b('#bfe4ff',3,-6,3,1,3);b('#ffffff',1.6,0,1,7,2);b('#3a2418',1,0,-5,0,9);sc.environment=new T.PMREMGenerator(ren).fromScene(e,.03).texture}
 sc.background=lin('#0d4549');
 const hemi=new T.HemisphereLight('#dff3f0','#7a4d30',.75),key=new T.DirectionalLight('#fff0d6',2.1),win=new T.DirectionalLight('#a9d8ff',.6);
 key.position.set(4,11,7);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.bias=-.0006;key.shadow.normalBias=.02;Object.assign(key.shadow.camera,{left:-15,right:15,top:12,bottom:-6,far:40});win.position.set(-9,6,4);sc.add(hemi,key,win);
 const uv=new T.PointLight('#7a4bff',0,9);sc.add(uv);
 // parede, mesa, tapete de corte
 const wood=tex(1024,512,(g,w,h)=>{g.fillStyle='#a9683c';g.fillRect(0,0,w,h);for(let i=0;i<4;i++){g.fillStyle=['#ad6c3f','#a26237','#b17145','#a5663b'][i];g.fillRect(0,i*h/4,w,h/4-2)}g.globalAlpha=.13;for(let i=0;i<260;i++){g.strokeStyle=i%3?'#5e3218':'#dba06c';g.beginPath();const y=Math.random()*h;g.moveTo(0,y);g.bezierCurveTo(w/3,y+Math.random()*14-7,w*.66,y+Math.random()*14-7,w,y);g.stroke()}},2,1);
 const mat=tex(1024,700,(g,w,h)=>{g.fillStyle='#12666a';g.fillRect(0,0,w,h);for(let i=0;i<=40;i++){g.strokeStyle=i%5?'rgba(255,255,255,.09)':'rgba(255,240,190,.4)';g.lineWidth=i%5?1:2;const x=32+i*24,y=30+i*24;g.beginPath();g.moveTo(x,30);g.lineTo(x,h-30);if(y<h-20){g.moveTo(32,y);g.lineTo(w-32,y)}g.stroke()}g.fillStyle='rgba(255,240,190,.6)';g.font='bold 22px sans-serif';g.fillText('RESINA & PINCEL   A3',44,h-42)});
 const wall=tex(512,512,(g,w,h)=>{g.fillStyle='#17666a';g.fillRect(0,0,w,h);g.fillStyle='#0f5458';for(let y=16;y<h;y+=32)for(let x=16;x<w;x+=32){g.beginPath();g.arc(x,y,3.4,0,7);g.fill()}},5,2);
 const room=new T.Group();sc.add(room);
 add(room,box(50,24,.4),new T.MeshStandardMaterial({map:wall,roughness:.9}),0,8,-6.6);
 add(room,box(50,.7,13),new T.MeshStandardMaterial({map:wood,roughness:.55}),0,-.36,0);add(room,box(50,.3,.3),M('#6f3f22',.6),0,-.2,6.6);
 add(room,box(8.4,.06,5.6),new T.MeshStandardMaterial({map:mat,roughness:.85}),0,.03,.4);
 // janela
 const sky=new T.MeshBasicMaterial({color:'#8fd0ee'});add(room,box(5,4.6,.2),M('#f3e7cf'),-11.5,8.4,-6.4);const vid=add(room,new T.PlaneGeometry(4.4,4),sky,-11.5,8.4,-6.27);vid.castShadow=false;
 const cid=tex(256,232,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#17474c';[[0,90,40],[36,130,34],[66,70,44],[108,112,30],[134,150,42],[172,84,36],[204,120,52]].forEach(([x,t,l],i)=>{g.fillStyle=i%2?'#1d565b':'#123c40';g.fillRect(x,h-t,l,t);g.fillStyle='#ffd987';for(let a=x+6;a<x+l-6;a+=10)for(let b=h-t+10;b<h-6;b+=16)if((a*b)%5<2)g.fillRect(a,b,4,7)})});
 const cm=add(room,new T.PlaneGeometry(4.4,4),new T.MeshBasicMaterial({map:cid,transparent:true}),-11.5,8.4,-6.24);cm.castShadow=false;add(room,box(.14,4,.16),M('#f3e7cf'),-11.5,8.4,-6.2);add(room,box(4.4,.14,.16),M('#f3e7cf'),-11.5,8.6,-6.2);
 // prateleira da vitrine
 add(room,box(11,.24,1.9),M('#c98a55',.6),1.2,6.1,-5.5);for(const x of[-3.6,6])add(room,box(.2,.9,1.4),M('#6f3f22'),x,5.6,-5.7);
 const shelf=new T.Group();shelf.position.set(-3.1,6.22,-5.4);room.add(shelf);
 // potes de tinta
 const rack=new T.Group();rack.position.set(4.9,0,-2.7);rack.rotation.y=-.25;room.add(rack);
 for(let j=0;j<3;j++)add(rack,box(4.3,.12+j*.55,.75),M('#d59c66',.6),0,(.12+j*.55)/2,-j*.75);
 const pots={};Mix.loja().forEach((p,i)=>{const x=-1.8+(i%6)*.72,r=Math.floor(i/6),g=new T.Group();g.position.set(x,.12+r*.55,-r*.75);add(g,cyl(.22,.22,.4),M(p.hex,.35,p.metal?.7:0),0,.2);add(g,cyl(.2,.23,.18),M('#f4f4ee',.4),0,.49);rack.add(g);pots[p.id]=g});
 // computador
 const pc=new T.Group();pc.position.set(-12.2,0,-2.3);pc.rotation.y=.42;room.add(pc);add(pc,box(4,2.7,.22),M('#22282b',.4),0,2.2);add(pc,box(.5,1,.3),M('#22282b',.4),0,.5,-.1);add(pc,cyl(.9,.9,.1),M('#22282b',.4),0,.05,-.1);
 const scr=tex(400,260,(g,w,h)=>{g.fillStyle='#0e2b38';g.fillRect(0,0,w,h);g.strokeStyle='#2b7486';for(let i=0;i<14;i++){g.beginPath();g.moveTo(200+(i-7)*14,120);g.lineTo(200+(i-7)*52,h);g.stroke()}g.fillStyle='#ff6a3c';g.beginPath();g.arc(200,130,48,0,7);g.fill();g.fillStyle='#ffcfae';for(let i=0;i<7;i++)g.fillRect(158+i*13,172,3,50);g.fillStyle='#f6faf7';g.font='bold 22px sans-serif';g.fillText('Fatiador',16,32);g.fillStyle='#ffc62e';g.fillRect(290,216,92,28)});
 const sm=add(pc,new T.PlaneGeometry(3.7,2.4),new T.MeshBasicMaterial({map:scr}),0,2.22,.12);sm.castShadow=false;add(pc,box(3,.12,1),M('#e8ece6',.6),0,.08,1.5);
 // lavagem e cura
 const wash=new T.Group();wash.position.set(10,0,-1.4);room.add(wash);const tub=add(wash,cyl(1,.9,1.6,36),new T.MeshStandardMaterial({color:'#bfe9f2',transparent:true,opacity:.42,roughness:.1}),0,.8);tub.castShadow=false;add(wash,cyl(.92,.84,1,36),new T.MeshStandardMaterial({color:'#58c1d8',transparent:true,opacity:.75,roughness:.08}),0,.56);add(wash,cyl(1.06,1.06,.12,36),M('#f4f4ee',.4),0,1.62);
 const wBase=add(wash,box(2.5,.7,2.3),M('#30383b',.4),0,-.0);
 const cure=new T.Group();cure.position.set(13.2,0,-1.6);room.add(cure);add(cure,cyl(1.1,1.15,.5,36),M('#30383b',.4),0,.25);const dome=add(cure,cyl(1,1,2,36),new T.MeshStandardMaterial({color:'#8a5cff',transparent:true,opacity:.35,roughness:.1}),0,1.5);dome.castShadow=false;add(cure,cyl(1.02,1.02,.12,36),M('#30383b',.4),0,2.55);
 const torch=new T.Group();torch.position.set(13,.3,0);torch.rotation.z=1.57;add(torch,cyl(.24,.2,1.7),M('#30383b',.35,.4));add(torch,cyl(.36,.26,.5),M('#7a4bff',.35),0,-1);room.add(torch);
 // luminária
 add(room,cyl(.8,.9,.14),M('#ff5a2b',.4),-4.7,.1,-3.4);add(room,cyl(.07,.07,5),M('#ff5a2b',.4),-4.2,2.5,-3.4,0,0,-.2);add(room,cyl(.07,.07,3.2),M('#ff5a2b',.4),-2.6,5,-2.9,.25,0,-1.25);add(room,new T.ConeGeometry(.85,1.1,32,1,true),new T.MeshStandardMaterial({color:'#ff5a2b',side:2,roughness:.4}),-1.3,5.2,-2.5,.2,0,.15);
 // impressoras
 const printers=[0,1].map(i=>{const g=new T.Group();g.position.set(-7.6-(i?-.0:0),0,i?1.9:-2.1);g.scale.setScalar(i?.72:1);if(i)g.position.x=-8.4;room.add(g);const red=new T.MeshStandardMaterial({color:'#ff5a1f',transparent:true,opacity:.17,roughness:.08,depthWrite:false});
  add(g,box(3,1.3,2.6),M('#2a3134',.35),0,.65);add(g,box(1.1,.5,.06),new T.MeshBasicMaterial({color:'#ffc62e'}),0,.7,1.31);add(g,box(2.3,.35,2),M('#15191b',.3,.5),0,1.48);const rs=add(g,box(2.1,.05,1.8),M('#8d949c',.08),0,1.64);
  add(g,box(.3,3.8,.3),M('#a9b2b5',.3,.8),0,3.1,-1.05);const plate=new T.Group();g.add(plate);add(plate,box(1.9,.18,1.5),M('#a9b2b5',.35,.8),0,.09);add(plate,box(.35,.5,.6),M('#15191b'),0,.35,-.7);
  const c=add(g,box(2.9,4,2.5),red,0,3.32);c.castShadow=c.receiveShadow=false;add(g,box(3,.14,2.6),M('#ff5a1f',.35),0,5.36);
  return{g,plate,rs,hang:null,clip:new T.Plane(new T.Vector3(0,1,0),-1.66*(i?.72:1))}});
 // material da miniatura: brilho e metal por vértice + linhas de camada
 function miniMat(o={}){const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.72,envMapIntensity:.8,...o});m.userData.u={uAx:{value:new T.Vector3(0,1,0)},uAmp:{value:.1},uSp:{value:.02}};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,m.userData.u);
   s.vertexShader='attribute vec2 aGM;uniform vec3 uAx;varying vec2 vGM;varying float vL;varying vec3 vAx;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvGM=aGM;vL=dot(position,uAx);vAx=normalize(normalMatrix*uAx);');
   s.fragmentShader='uniform float uAmp;uniform float uSp;varying vec2 vGM;varying float vL;varying vec3 vAx;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(roughnessFactor,.12,vGM.x),.34,vGM.y);').replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=vGM.y*.75;')
    .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{float f=vL/uSp;float w=clamp(1.-fwidth(f)*1.6,0.,1.);normal=normalize(normal+vAx*sin(f*6.2832)*uAmp*w);}')};return m}
 function miniMesh(id,mat=miniMat()){const m=getMesh(id),g=new T.BufferGeometry(),n=m.n;g.setAttribute('position',new T.BufferAttribute(m.pos.slice(),3));g.setAttribute('normal',new T.BufferAttribute(m.nor,3));g.setAttribute('color',new T.BufferAttribute(new Float32Array(n*3).fill(.5),3));g.setAttribute('aGM',new T.BufferAttribute(new Float32Array(n*2),2));g.setIndex(new T.BufferAttribute(m.idx,1));g.boundingSphere=new T.Sphere(new T.Vector3(0,1.2,0),2.2);
  const o=new T.Mesh(g,mat);o.castShadow=o.receiveShadow=true;return o}
 // bancada: giro + inclinação
 const spin=new T.Group(),tilt=new T.Group(),extra=new T.Group(),cork=new T.Group();spin.add(tilt,extra);const mao=new T.Group();mao.add(spin);sc.add(mao,cork);
 add(cork,cyl(.55,.68,.75),M('#c79a68',.95),0,.4);add(cork,cyl(.78,.78,.08),M('#30383b',.5),0,.8);
 const V={mode:'sala',livre:false,flip:0,yaw:0,vyaw:0,pitch:.28,dist:7,ty:2,tx:0,pos:new T.Vector3(0,7,22),look:new T.Vector3(0,3,0),side:0,bot:0};
 const CAMS={sala:[[0,8.6,27],[.4,3.6,-1.6]],impressora:[[-6.4,5.2,10.2],[-7.7,2.6,-1.6]],vitrine:[[2,7.4,5],[1.6,6.9,-5.4]]};
 const v1=new T.Vector3(),v2=new T.Vector3();
 function size(){const w=cv.clientWidth,h=cv.clientHeight;ren.setPixelRatio(Math.min(devicePixelRatio,2));ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
 new ResizeObserver(size).observe(cv);
 let snap=true;
 function frame(dt){const w=cv.clientWidth,h=cv.clientHeight;if(!w)return;
  if(CAMS[V.mode]){const [p,l]=CAMS[V.mode];v1.set(...p);v2.set(...l);if(V.mode==='sala'){const k=Math.max(1,1.62/cam.aspect);v1.sub(v2).multiplyScalar(k>1?1+(k-1)*.4:1).add(v2)}else if(cam.aspect<1)v1.sub(v2).multiplyScalar(1.35).add(v2)}
  else{const d=V.dist*(cam.aspect<.8?1.12:1);v1.set(V.tx,V.ty+Math.sin(V.pitch)*d,Math.cos(V.pitch)*d);v2.set(V.tx,V.ty,0);V.yaw+=V.vyaw*dt;V.vyaw*=Math.exp(-6*dt);spin.rotation.y=V.yaw;const c=V.livre?V.mid:0;mao.position.y=c;spin.position.y=-c;mao.rotation.x=V.livre?V.flip:0}
  const k=snap?1:1-Math.exp(-7*dt);snap=false;V.pos.lerp(v1,k);V.look.lerp(v2,k);cam.position.copy(V.pos);cam.lookAt(V.look);
  // desloca o centro óptico para o espaço livre ao lado do painel
  V.ox=(V.ox||0)+((V.side)/2-(V.ox||0))*k;V.oy=(V.oy||0)+((V.bot)/2-(V.oy||0))*k;cam.setViewOffset(w,h,V.ox,V.oy,w,h);ren.render(sc,cam)}
 function hour(m){const n=Math.max(0,Math.min(1,(m-1020)/150)),d=lin('#8fd0ee').lerp(lin('#ff9a5c'),Math.min(1,n*2)).lerp(lin('#0c2436'),Math.max(0,n*2-1));sky.color.copy(d);win.color.copy(d);win.intensity=.75-.45*n;hemi.intensity=.8-.25*n}
 const project=(x,y,z)=>{v1.set(x,y,z).project(cam);return[(v1.x+1)/2*cv.clientWidth,(1-v1.y)/2*cv.clientHeight,v1.z<1]};
 return{T,cv,ren,sc,cam,V,M,add,box,cyl,lin,spin,tilt,extra,cork,printers,shelf,pots,wash,cure,torch,wBase,dome,uv,miniMat,miniMesh,frame,hour,project,snap(){snap=true}}
})();
