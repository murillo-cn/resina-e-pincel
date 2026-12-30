// Bancada: um único motor de "campos por vértice" serve para lavar, curar, lixar, passar primer e pintar.
const B=(()=>{
 const T=W.T,{V,spin,tilt,extra,cork}=W,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x;
 const lp=id=>PAINT[id].lin||(PAINT[id].lin=W.lin(PAINT[id].hex)),PRIM={cinza:W.lin('#8b8f93'),preto:W.lin('#242327'),branco:W.lin('#e9e7e0')};
 const F_N=['wet','cure','bump','sand','prim','cov','pur','sh','hl','r','g','b'],P_N=['cov','pur','sh','hl','r','g','b'];
 const S={job:null,mesh:null,m:null,stage:null,paint:'azul',tec:'base',size:0,air:false,mask:false,maskReg:-1,down:false,undo:[],sticks:[],auto:null,hover:null};
 const fields=n=>{const F={pid:new Uint8Array(n).fill(255)};for(const k of F_N)F[k]=new Float32Array(n);F.wet.fill(1);return F};
 // peso de cada vértice na avaliação: fundo da base não conta, recessos contam menos
 const weight=m=>m.w||(m.w=m.ao.map((a,i)=>m.pos[i*3+1]<.025?0:a<.4?.15:a));
 function paintAll(mesh,m,F,job,list){const c=mesh.geometry.attributes.color,g=mesh.geometry.attributes.aGM,p=mesh.geometry.attributes.position,rs=W.lin(RESINS[job.resina].cor),pc=PRIM[job.primCor||'cinza'],C=c.array,G=g.array,P=p.array;
  const one=i=>{const cu=F.cure[i],b=F.bump[i],over=cl((cu-1.5)*1.2);let r=rs.r*(1-.35*F.wet[i])+cl(cu)*.03,gg=rs.g*(1-.35*F.wet[i])+cl(cu)*.03,bb=rs.b*(1-.35*F.wet[i])+cl(cu)*.03;
   r+=(.62-r)*over*.6;gg+=(.45-gg)*over*.6;bb+=(.12-bb)*over*.6;const wb=cl(b*1.3)*.75;r+=(.95-r)*wb;gg+=(.88-gg)*wb;bb+=(.8-bb)*wb;const sd=cl(F.sand[i])*.25;r+=(.7-r)*sd;gg+=(.7-gg)*sd;bb+=(.7-bb)*sd;
   const q=cl(F.prim[i]);r+=(pc.r-r)*q;gg+=(pc.g-gg)*q;bb+=(pc.b-bb)*q;const k=F.cov[i];r+=(F.r[i]-r)*k;gg+=(F.g[i]-gg)*k;bb+=(F.b[i]-bb)*k;
   const s=(1-F.sh[i]*m.cav[i]*.8)*(.45+.55*m.ao[i]),h=F.hl[i]*m.edge[i]*.62;r=r*s;gg=gg*s;bb=bb*s;r+=(Math.min(1,r*1.5+.22)-r)*h;gg+=(Math.min(1,gg*1.5+.22)-gg)*h;bb+=(Math.min(1,bb*1.5+.2)-bb)*h;
   C[i*3]=r;C[i*3+1]=gg;C[i*3+2]=bb;G[i*2]=cl(Math.max(F.wet[i]*.95,cl(F.prim[i]-1.45)*1.4,(1-cl(cu))*.4*(1-q)))*(1-k*.7);G[i*2+1]=F.pid[i]<PAINTS.length&&PAINTS[F.pid[i]].metal?k:0;
   const u=b*.075;P[i*3]=m.pos[i*3]+m.nor[i*3]*u;P[i*3+1]=m.pos[i*3+1]+m.nor[i*3+1]*u;P[i*3+2]=m.pos[i*3+2]+m.nor[i*3+2]*u};
  if(list)for(const i of list)one(i);else for(let i=0;i<m.n;i++)one(i);c.needsUpdate=g.needsUpdate=p.needsUpdate=true}
 function lines(mesh,job){const u=mesh.material.userData.u,L=LAYERS[job.camada],a=job.incl*Math.PI/180;u.uAx.value.set(0,Math.cos(a),Math.sin(a));u.uAmp.value=L.amp*(job.stage==='pintar'||job.stage==='pronto'?.55:1);u.uSp.value=L.sp}
 const clear=()=>{tilt.clear();extra.clear();S.sticks=[];S.mesh=null};
 // calcula onde os suportes encostam para certa inclinação e densidade
 function supports(id,incl,dens){const m=getMesh(id),a=-incl*Math.PI/180,c=Math.cos(a),s=Math.sin(a);let lo=9;for(let i=0;i<m.n;i++)lo=Math.min(lo,m.pos[i*3+1]*c-m.pos[i*3+2]*s);const lift=.42-lo,out=[],e=DENS[dens].esp;
  const cand=[];for(let i=0;i<m.n;i+=3){const ny=m.nor[i*3+1]*c-m.nor[i*3+2]*s;if(ny>-.55)continue;const x=m.pos[i*3],y=m.pos[i*3+1]*c-m.pos[i*3+2]*s,z=m.pos[i*3+1]*s+m.pos[i*3+2]*c;cand.push([y,x,z,i])}cand.sort((p,q)=>p[0]-q[0]);
  for(const [y,x,z,i] of cand){if(out.some(o=>Math.hypot(o.x-x,o.z-z,(o.y-lift-y)*.6)<e))continue;let ok=true;for(let t=.12;y-t>lo-.05&&ok;t+=.09){const Y=y-t,yy=Y*c+z*s,zz=-Y*s+z*c;if(m.S.d(x,yy,zz)<.03)ok=false}if(ok)out.push({x,y:y+lift,z,i});if(out.length>=46)break}
  return{lift,a,pts:out}}
 function buildSticks(sup,cut,ghost){const mat=ghost?W.M('#ff7a3c',.4):new T.MeshStandardMaterial({color:RESINS[S.job?.resina||'padrao'].cor,roughness:.25}),r=W.add(extra,W.cyl(1.25,1.32,.09,40),mat,0,.1);
  sup.pts.forEach((p,k)=>{if(cut&&cut.includes(k))return;const h=p.y-.1,g=new T.Group();g.position.set(p.x,.1,p.z);W.add(g,W.cyl(.032,.045,h-.16,8),mat,0,(h-.16)/2);W.add(g,W.cyl(.014,.032,.17,8),mat,0,h-.08);const hit=new T.Mesh(W.cyl(.085,.085,h,6),new T.MeshBasicMaterial({visible:false}));hit.position.y=h/2;hit.userData={k,p,g,h};g.add(hit);g.userData={mat};extra.add(g);S.sticks.push(hit)})}
 function open(job){clear();S.job=job;S.stage=job.stage;S.m=getMesh(job.modelo);if(!job.F)job.F=fields(S.m.n);S.undo=[];S.auto=null;const me=S.mesh=W.miniMesh(job.modelo);tilt.add(me);lines(me,job);
  const su=job.stage==='suportes';const lv=V.livre=['lavar','curar','lixar'].includes(job.stage);V.flip=job.stage==='lixar'?-1.05:0;cork.visible=!su&&!lv;if(su){const s=supports(job.modelo,job.incl,job.dens);tilt.rotation.x=s.a;tilt.position.y=s.lift;job.cortes=job.cortes||[];buildSticks(s,job.cortes)}else{tilt.rotation.x=0;tilt.position.y=.84}
  paintAll(me,S.m,job.F,job);V.mid=V.ty=(su?.42:.84)+S.m.box[1]*.5;V.dist=6.6;V.pitch=.24;V.tx=0;setTool()}
 let pv='';
 function preview(id,resina,incl,dens){const k=[id,resina,incl,dens].join();if(pv===k&&S.mesh)return S.pv;pv=k;clear();S.job=null;V.livre=false;cork.visible=false;S.stage='fatiar';S.m=getMesh(id);const me=S.mesh=W.miniMesh(id),c=W.lin(RESINS[resina].cor),C=me.geometry.attributes.color.array;for(let i=0;i<S.m.n;i++){const a=S.m.ao[i];C[i*3]=c.r*a;C[i*3+1]=c.g*a;C[i*3+2]=c.b*a}
  tilt.add(me);const s=supports(id,incl,dens);tilt.rotation.x=s.a;tilt.position.y=s.lift;buildSticks(s,null,true);V.ty=.42+S.m.box[1]*.5;V.dist=7.6;V.pitch=.2;V.tx=0;setTool();return S.pv=s.pts.length}
 const close=()=>{pv='';clear();S.job=null;S.stage=null;cork.visible=true;setTool()};
 // ferramentas 3D que seguem o cursor (ponta na origem, cabo para +y)
 const tools={},mk=(n,f)=>{const g=new T.Group();f(g);g.visible=false;W.sc.add(g);g.traverse(o=>{o.castShadow=false});tools[n]=g},{add,cyl,box,M}=W;
 mk('pincel',g=>{const p=add(g,new T.ConeGeometry(.055,.26,14),new T.MeshStandardMaterial({color:'#fff',roughness:.5}),0,.13,0,Math.PI);g.userData.p=p;add(g,cyl(.05,.055,.3),M('#c9cfd2',.25,.9),0,.4);add(g,cyl(.022,.055,2,14),M('#d2342a',.3),0,1.55)});
 mk('aero',g=>{add(g,cyl(.05,.015,.35),M('#c9cfd2',.2,.9),0,.75);add(g,cyl(.08,.06,1.5),M('#c9cfd2',.2,.9),0,1.65);const p=add(g,cyl(.16,.06,.26),new T.MeshStandardMaterial({color:'#fff',roughness:.4}),0,1.4,.2,.9);g.userData.p=p;add(g,cyl(.05,.05,.5),M('#30383b'),0,1.5,-.2,.4)});
 mk('spray',g=>{add(g,cyl(.3,.3,1.2),M('#e9e7e0',.35),.1,.75,1.1);add(g,cyl(.18,.3,.16),M('#c9cfd2',.3,.8),.1,1.42,1.1);add(g,cyl(.09,.09,.16),M('#ff5a2b'),.1,1.56,1.1)});
 mk('uv',g=>{add(g,cyl(.24,.32,.4),M('#7a4bff',.35),0,.95);add(g,cyl(.18,.22,1.5),M('#30383b',.35,.4),0,1.85)});
 mk('lixa',g=>{add(g,box(.3,.05,.62),M('#8b4a2f',.98),0,.03);add(g,box(.28,.14,.6),M('#e6c79a',.8),0,.12)});
 mk('retifica',g=>{add(g,cyl(.05,.08,.18),M('#8b4a2f',.98),0,.09);add(g,cyl(.02,.02,.4),M('#c9cfd2',.2,.9),0,.35);add(g,cyl(.16,.1,1.3),M('#12666a',.35),0,1.15)});
 mk('escova',g=>{for(let i=-2;i<3;i++)add(g,box(.07,.24,.16),M('#7fd3e6',.7),i*.08,.12);add(g,box(.46,.1,.2),M('#f4f4ee',.4),0,.28);add(g,box(.14,.09,1.5),M('#f4f4ee',.4),0,.3,.8)});
 mk('alicate',g=>{for(const s of[-1,1]){add(g,box(.05,.42,.09),M('#c9cfd2',.25,.9),s*.045,.2,0,0,0,s*.12);add(g,cyl(.055,.075,1.2),M('#ff5a2b',.45),s*.24,1,0,0,0,-s*.2)}add(g,cyl(.09,.09,.13),M('#30383b',.3,.6),0,.42,0,1.57)});
 const ring=new T.Mesh(new T.RingGeometry(.94,1,48),new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.85,depthTest:false,side:2}));ring.renderOrder=9;ring.visible=false;W.sc.add(ring);
 const eq=k=>EQUIP[k].niveis[G.eq[k]];
 const tool=()=>{const s=S.stage;if(s==='suportes')return'alicate';if(s==='lavar')return'escova';if(s==='curar')return'uv';if(s==='lixar')return G.eq.lixadeira?'retifica':'lixa';if(s==='primer')return S.air?'aero':'spray';if(s==='pintar')return S.air&&S.tec==='base'?'aero':'pincel'};
 function radius(){const s=S.stage;if(s==='lavar')return .34;if(s==='curar')return .55;if(s==='lixar')return eq('lixadeira').r;if(s==='primer')return .46;if(S.air&&S.tec==='base'){const a=eq('aerografo');return S.size&&a.fino?a.fino:a.r}const t=eq('pincel').tam;return t[Math.min(S.size,t.length-1)]*(S.tec==='base'?1:1.25)}
 function setTool(){const t=tool();for(const k in tools)tools[k].visible=false;ring.visible=false;S.t=t;const p=tools[t]?.userData.p;if(p)p.material.color.copy(S.stage==='primer'?PRIM[S.job.primCor||'cinza']:S.tec==='shade'?W.lin('#2a1b12'):S.tec==='luz'?W.lin('#fff6df'):lp(S.paint))}
 // raios
 const rc=new T.Raycaster(),nd=new T.Vector2(),o=new T.Vector3(),d=new T.Vector3(),im=new T.Matrix4(),wp=new T.Vector3(),wn=new T.Vector3();
 function cast(px,py){nd.set(px/W.cv.clientWidth*2-1,1-py/W.cv.clientHeight*2);rc.setFromCamera(nd,W.cam);if(!S.mesh)return null;S.mesh.updateWorldMatrix(true,false);im.copy(S.mesh.matrixWorld).invert();o.copy(rc.ray.origin).applyMatrix4(im);d.copy(rc.ray.direction).transformDirection(im);const h=S.m.ray(o,d);if(h)h.d=d.clone();return h}
 function stick(){if(S.stage!=='suportes'||!S.sticks.length)return null;extra.updateWorldMatrix(true,true);const h=rc.intersectObjects(S.sticks,false)[0];return h||null}
 const lim=e=>{if(S.warn!==e){S.warn=e;UI.toast(e)}};
 function use(k,q){if(G.ins[k]<=0){lim('Acabou: '+SUPPLIES[k].nome+'. Compre mais na loja.');return false}G.ins[k]=Math.max(0,G.ins[k]-q);return true}
 function dab(h,dt,first){const F=S.job.F,m=S.m,s=S.stage,R=radius(),list=[],D=h.d;let f;
  if(s==='lavar'){f=(i,q)=>{F.wet[i]=Math.max(0,F.wet[i]-dt*4.5*(1-q*.6))}}
  else if(s==='curar')f=(i,q)=>{F.cure[i]=Math.min(2.4,F.cure[i]+dt*1.5*(1-q*q)*(1-F.wet[i]*.7))};
  else if(s==='lixar'){const v=eq('lixadeira').v*(S.job.resina==='pro'?1.2:1);f=(i,q)=>{if(F.bump[i]>.02)F.bump[i]=Math.max(0,F.bump[i]-dt*v*(1-q*.5));else F.sand[i]=Math.min(1,F.sand[i]+dt*(S.job.resina==='pro'?.12:.3)*(1-q))}}
  else if(s==='primer')f=(i,q)=>{F.prim[i]=Math.min(2.2,F.prim[i]+dt*(S.air?2.6:3.1)*(1-q)*(1-q*.3)*(cl(F.cure[i]+.25))*(1-F.wet[i]*.6))};
  else{const id=PAINT[S.paint].i,c=lp(S.paint),air=S.air&&S.tec==='base',mk=S.mask&&G.eq.mascara?S.maskReg:-1,firm=eq('pincel').firme&&!air;
   f=(i,q)=>{const rg=m.reg[i];if(mk>=0&&rg!==mk)return;let a=air?dt*4.2*(1-q)*(1-q):dt*17*cl((1-q)*4);if(firm&&rg!==h.r)a*=.12;a*=.22+.78*cl(F.prim[i]*1.4);a=cl(a);
    if(S.tec==='shade')F.sh[i]=Math.min(1,F.sh[i]+a*.45);else if(S.tec==='luz')F.hl[i]=Math.min(1,F.hl[i]+a*.35);
    else{if(F.cov[i]<.03){F.r[i]=c.r;F.g[i]=c.g;F.b[i]=c.b}else{F.r[i]+=(c.r-F.r[i])*a;F.g[i]+=(c.g-F.g[i])*a;F.b[i]+=(c.b-F.b[i])*a}F.cov[i]+=(1-F.cov[i])*a;
     if(F.pid[i]===id)F.pur[i]=Math.min(1,F.pur[i]+a);else{F.pur[i]-=a;if(F.pur[i]<=0){F.pid[i]=id;F.pur[i]=Math.min(1,-F.pur[i]+.05)}}F.sh[i]*=1-a;F.hl[i]*=1-a}}}
  const G3=m.nor;m.near(h.x,h.y,h.z,R,(i,q)=>{if(G3[i*3]*D.x+G3[i*3+1]*D.y+G3[i*3+2]*D.z>.18)return;f(i,q);list.push(i)});paintAll(S.mesh,m,F,S.job,list)}
 const P={x:0,y:0,lx:0,ly:0,drag:null,ids:new Map(),over:false};
 function snapUndo(){const F=S.job.F,c={pid:F.pid.slice()};for(const k of P_N)c[k]=F[k].slice();S.undo.push(c);if(S.undo.length>10)S.undo.shift()}
 function undo(){const c=S.undo.pop();if(!c)return;const F=S.job.F;for(const k in c)F[k]=c[k];paintAll(S.mesh,S.m,F,S.job);UI.bench()}
 const loc=e=>{const r=W.cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
 W.cv.addEventListener('pointerdown',e=>{const [x,y]=loc(e);P.ids.set(e.pointerId,[x,y]);try{W.cv.setPointerCapture(e.pointerId)}catch(_){}P.x=P.lx=x;P.y=P.ly=y;P.over=true;
  if(!S.mesh||V.mode==='sala'||V.mode==='vitrine'){return}if(P.ids.size>1){P.drag='gira';S.down=false;P.pin=0;return}
  const h=cast(x,y),st=stick();if(S.auto||e.button||S.stage==='fatiar'||S.stage==='pronto'||(!h&&!st)){P.drag='gira';return}
  if(st&&(!h||st.distance<wp.set(h.x,h.y,h.z).applyMatrix4(S.mesh.matrixWorld).distanceTo(W.cam.position)+.05)){snip(st);return}
  if(S.stage==='suportes'){P.drag='gira';return}S.down=true;S.maskReg=h.r;if(S.stage==='pintar')snapUndo()});
 W.cv.addEventListener('pointermove',e=>{const [x,y]=loc(e);P.over=true;if(P.ids.has(e.pointerId)){const q=P.ids.get(e.pointerId);if(P.ids.size>1){const v=[...P.ids.values()],a=Math.hypot(v[0][0]-v[1][0],v[0][1]-v[1][1]);if(P.pin)zoom((P.pin-a)*.02);P.pin=a}
   if(P.drag==='gira'){V.yaw+=(x-q[0])*.0095/(P.ids.size);V.vyaw=(x-q[0])*.25;inclina((y-q[1])*.006/P.ids.size)}P.ids.set(e.pointerId,[x,y])}P.x=x;P.y=y});
 const up=e=>{P.ids.delete(e.pointerId);if(e.pointerType!=='mouse')P.over=false;if(!P.ids.size){if(S.down){S.down=false;UI.bench()}P.drag=null}Som.loop()};W.cv.addEventListener('pointerup',up);W.cv.addEventListener('pointercancel',up);W.cv.addEventListener('pointerleave',()=>{if(!P.ids.size)P.over=false});W.cv.addEventListener('contextmenu',e=>e.preventDefault());
 function zoom(q){const a=V.dist;V.dist=cl(V.dist+q,2.2,9);if(!S.m)return;const mid=tilt.position.y+S.m.box[1]*.5;if(q<0&&P.hy!=null){const t=1-V.dist/a;V.ty+=(P.hy-V.ty)*t*1.4}else V.ty+=(mid-V.ty)*.18}
 W.cv.addEventListener('wheel',e=>{if(S.mesh&&V.mode==='bancada'){e.preventDefault();zoom(cl(e.deltaY,-120,120)*.0045)}},{passive:false});
 const inclina=v=>{if(V.livre)V.flip=cl(V.flip+v,-1.7,1.5);else V.pitch=cl(V.pitch+v,-.05,1.25)};
 const keys={};addEventListener('keydown',e=>{if(/INPUT|SELECT|BUTTON/.test(e.target.tagName)&&e.key.startsWith('Arrow'))return;keys[e.key.toLowerCase()]=1;if((e.ctrlKey||e.metaKey)&&e.key==='z'&&S.stage==='pintar'){e.preventDefault();undo()}});addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=0});addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
 const falling=[];
 function mark(p,big){const F=S.job.F,m=S.m,i=p.i;m.near(m.pos[i*3],m.pos[i*3+1],m.pos[i*3+2],big?.1:.06,(j,q)=>{F.bump[j]=Math.max(F.bump[j],(big?1.15:.45)*(1-q*q))})}
 function snip(h){const {k,p,g,h:H}=h.object.userData,y=(h.point.y-.1)/H,ok=y>1-eq('alicate').tol;mark(p,!ok);S.job.cortes.push(k);S.job[ok?'limpos':'tocos']=(S.job[ok?'limpos':'tocos']||0)+1;S.sticks=S.sticks.filter(s=>s!==h.object);falling.push({g,v:new T.Vector3((Math.random()-.5)*2,1,1.5),t:0});Som.corte();paintAll(S.mesh,S.m,S.job.F,S.job);UI.bench()}
 function rip(){for(const s of[...S.sticks]){mark(s.userData.p,true);S.job.cortes.push(s.userData.k);S.job.tocos=(S.job.tocos||0)+1;falling.push({g:s.userData.g,v:new T.Vector3((Math.random()-.5)*4,2,Math.random()*3),t:0})}S.sticks=[];Som.corte();paintAll(S.mesh,S.m,S.job.F,S.job);UI.bench()}
 function auto(k){if(S.auto)return;if(k==='lavar'){const ag=RESINS[S.job.resina].lava==='agua';if(!ag&&G.ins.ipa<60)return UI.toast('A estação precisa de 60 ml de álcool.');if(ag)G.uso.agua+=45;else{G.ins.ipa-=60;G.uso.agua+=10}}if(Jogo.semLuz())return UI.toast('Energia cortada. Pague a conta de luz.');G.uso.luz+=k==='lavar'?.5:.7;S.auto={k,t:0}}
 const q=new T.Quaternion(),upv=new T.Vector3(0,1,0),dir=new T.Vector3();let acc=0;
 function frame(dt){
  for(let i=falling.length-1;i>=0;i--){const f=falling[i];f.t+=dt;f.v.y-=14*dt;f.g.position.addScaledVector(f.v,dt);f.g.rotation.z+=dt*4;if(f.t>.8){extra.remove(f.g);falling.splice(i,1)}}
  if(!S.mesh||V.mode!=='bancada')return;const rot=(keys.a||keys.arrowleft?1:0)-(keys.d||keys.arrowright?1:0);if(rot)V.vyaw=rot*2.4;const pi=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0);if(pi)inclina(pi*dt*1.2);
  if(S.auto){const a=S.auto,F=S.job.F;a.t+=dt/3.5;V.vyaw=4;for(let i=0;i<S.m.n;i++)if(a.k==='lavar')F.wet[i]=Math.min(F.wet[i],Math.max(0,1-a.t*1.1));else F.cure[i]=Math.max(F.cure[i],Math.min(1.1,a.t*1.15));paintAll(S.mesh,S.m,F,S.job);Som.loop(a.k);if(a.k==='curar'){W.uv.position.set(0,2,2);W.uv.intensity=30}if(a.t>=1){S.auto=null;W.uv.intensity=0;Som.loop();Som.sino();UI.bench()}return}
  const t=tools[S.t],h=P.over&&P.drag!=='gira'?cast(P.x,P.y):null,st=P.over?stick():null;W.uv.intensity=0;
  if(S.hover&&S.hover!==st?.object){S.hover.userData.g.children.forEach(c=>{if(c.material.emissive)c.material=S.hover.userData.g.userData.mat});S.hover=null}
  if(st){S.hover=st.object;const {g,h:H}=st.object.userData,ok=(st.point.y-.1)/H>1-eq('alicate').tol;g.children.forEach(c=>{if(c.material.emissive)c.material=ok?W.M('#28c06a',.4):W.M('#ff4a2b',.4)});wp.copy(st.point)}
  if(!h&&!st){if(t)t.visible=false;ring.visible=false;P.hy=null;if(S.down){P.lx=P.x;P.ly=P.y;Som.loop()}return}
  if(!st){const i3=S.m;wp.set(h.x,h.y,h.z).applyMatrix4(S.mesh.matrixWorld);const e=.02;wn.set(i3.S.d(h.x+e,h.y,h.z)-i3.S.d(h.x-e,h.y,h.z),i3.S.d(h.x,h.y+e,h.z)-i3.S.d(h.x,h.y-e,h.z),i3.S.d(h.x,h.y,h.z+e)-i3.S.d(h.x,h.y,h.z-e)).normalize().transformDirection(S.mesh.matrixWorld)}else wn.set(0,0,1);P.hy=wp.y;
  if(t){t.visible=S.stage!=='pronto';t.position.copy(wp);const flat=S.t==='lixa'||S.t==='escova';dir.copy(W.cam.position).sub(wp).normalize();if(flat)dir.lerp(wn,.8).normalize();else dir.add(o.set(.75,.55,0)).normalize();q.setFromUnitVectors(upv,dir);t.quaternion.slerp(q,.4);if(S.t==='spray'){t.rotation.set(0,-.5,-.12);t.position.x+=.75;t.position.y-=1.25;t.position.z+=.1}if(S.down&&(S.t==='escova'||flat))t.position.addScaledVector(o.set(Math.sin(performance.now()*.03),0,0),.05)}
  ring.visible=!st&&S.stage!=='suportes';ring.position.copy(wp).addScaledVector(wn,.01);ring.quaternion.setFromUnitVectors(o.set(0,0,1),wn);ring.scale.setScalar(radius());
  if(S.stage==='curar'){W.uv.position.copy(wp).addScaledVector(dir,.8);W.uv.intensity=S.down?14:2}
  if(!S.down||!h){if(S.down)Som.loop();return}
  // consumo por segundo de uso
  const s=S.stage;let ok=true;if(s==='lavar'){if(RESINS[S.job.resina].lava==='agua'){if(Jogo.corte('agua')){lim('Água cortada. Pague a conta.');ok=false}else G.uso.agua+=dt*8}else{ok=use('ipa',dt*6);G.uso.agua+=dt*1.5}}else if(s==='curar'){G.uso.luz+=dt*.02}else if(s==='lixar')ok=use('lixa',dt*(G.eq.lixadeira?.8:1.6));else if(s==='primer'){ok=use('primer',dt*(S.air?.7:1.5));if(S.air)G.uso.luz+=dt*.03}
  else if(S.tec==='shade')ok=use('shade',dt*1.4);else{const p=S.tec==='luz'?'branco':S.paint;if(!(G.tintas[p]>0)){lim('Pote vazio: '+PAINT[p].nome+'.');ok=false}else G.tintas[p]=Math.max(0,G.tintas[p]-dt*(S.air&&S.tec==='base'?1.3:.3+radius()*3)*(S.tec==='luz'?.3:1));if(S.air&&S.tec==='base')G.uso.luz+=dt*.03}
  if(!ok){Som.loop();return}S.warn=null;
  Som.loop(s==='pintar'?(S.air&&S.tec==='base'?'spray':'pincel'):s==='primer'?'spray':s);
  const dx=P.x-P.lx,dy=P.y-P.ly,px=radius()*W.cv.clientHeight/(V.dist*.62),n=cl(Math.ceil(Math.hypot(dx,dy)/(px*.45)),1,14),x0=P.lx,y0=P.ly;for(let i=1;i<=n;i++){const g=i===n?h:cast(x0+dx*i/n,y0+dy*i/n);if(g)dab(g,Math.min(dt,.04))}P.lx=P.x;P.ly=P.y;
  acc+=dt;if(acc>.25){acc=0;UI.benchLive()}}
 // progresso e nota
 const mean=(m,f)=>{const w=weight(m);let a=0,b=0;for(let i=0;i<m.n;i++)if(w[i]){a+=w[i]*f(i);b+=w[i]}return a/b};
 const bumps=(m,F)=>{let s=0;for(let i=0;i<m.n;i++)s+=F.bump[i];return s};
 function progress(j=S.job){const F=j.F,m=getMesh(j.modelo);switch(j.stage){case'suportes':return S.sticks.length?j.cortes.length/(j.cortes.length+S.sticks.length):1;case'lavar':return 1-mean(m,i=>F.wet[i]);case'curar':return mean(m,i=>cl(F.cure[i]/.8));case'lixar':{const b=bumps(m,F);j.b0=Math.max(j.b0||.001,b);return 1-b/j.b0}case'primer':return mean(m,i=>cl(F.prim[i]/.6));case'pintar':return mean(m,i=>F.cov[i]>.5?1:0)}return 1}
 function parts(j){const m=getMesh(j.modelo),w=weight(m),F=j.F,out={};m.regs.forEach(r=>out[r]={t:0,cov:0,c:{}});for(let i=0;i<m.n;i++){if(!w[i])continue;const o=out[m.regs[m.reg[i]]];o.t+=w[i];if(F.cov[i]>.5&&F.pid[i]<255){o.cov+=w[i];const p=PAINTS[F.pid[i]].id;o.c[p]=(o.c[p]||0)+w[i]}}return out}
 return{S,open,close,preview,progress,parts,undo,rip,auto,frame,setTool,paintAll,lines,mean,bumps,cl,zoom,eq,radius}
})();
