// Escultor: descreve a miniatura com formas matemáticas (SDF) e gera malha densa e uniforme, ideal para pintar por vértice.
const rotM=([a,b,c])=>{const [A,B,C,D,E,F]=[Math.cos(a),Math.sin(a),Math.cos(b),Math.sin(b),Math.cos(c),Math.sin(c)];
 return [C*E,-C*F,D, A*F+B*D*E,A*E-B*D*F,-B*C, B*F-A*D*E,B*E+A*D*F,A*C]};
class Sculpt{
 constructor(){this.R=[];this.hit=0;this._cut=false}
 reg(id,k=.06,det=null){this.cur={id,k,det,add:[],cut:[]};this.R.push(this.cur);return this}
 cut(f){this._cut=true;f(this);this._cut=false;return this}
 _(c,br,f,rot){(this._cut?this.cur.cut:this.cur.add).push({x:c[0],y:c[1],z:c[2],br,f,m:rot?rotM(rot):null});return this}
 sph(c,r){return this._(c,r,(x,y,z)=>Math.sqrt(x*x+y*y+z*z)-r)}
 ell(c,[a,b,d],rot){const m=Math.min(a,b,d);return this._(c,Math.max(a,b,d),(x,y,z)=>{const k=Math.hypot(x/a,y/b,z/d),q=Math.hypot(x/a/a,y/b/b,z/d/d);return q<1e-6?-m:k*(k-1)/q},rot)}
 cap(a,b,r,s=r){const [X,Y,Z]=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],L=X*X+Y*Y+Z*Z,c=[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2];
  return this._(c,Math.sqrt(L)/2+Math.max(r,s),(x,y,z)=>{x+=X/2;y+=Y/2;z+=Z/2;let h=(x*X+y*Y+z*Z)/L;h=h<0?0:h>1?1:h;return Math.hypot(x-X*h,y-Y*h,z-Z*h)-(r+(s-r)*h)})}
 path(ps,r,s=r){for(let i=1;i<ps.length;i++){const n=ps.length-1;this.cap(ps[i-1],ps[i],r+(s-r)*(i-1)/n,r+(s-r)*i/n)}return this}
 box(c,[a,b,d],r=.03,rot){a-=r;b-=r;d-=r;return this._(c,Math.hypot(a,b,d)+r,(x,y,z)=>{x=Math.abs(x)-a;y=Math.abs(y)-b;z=Math.abs(z)-d;return Math.hypot(Math.max(x,0),Math.max(y,0),Math.max(z,0))+Math.min(Math.max(x,y,z),0)-r},rot)}
 cyl(c,h,R,r=.03,rot){return this._(c,Math.hypot(h,R),(x,y,z)=>{const a=Math.hypot(x,z)-R+r,b=Math.abs(y)-h+r;return Math.min(Math.max(a,b),0)+Math.hypot(Math.max(a,0),Math.max(b,0))-r},rot)}
 tor(c,R,r,rot){return this._(c,R+r,(x,y,z)=>Math.hypot(Math.hypot(x,z)-R,y)-r,rot)}
 mir(f){f(1);f(-1);return this}
 // chapa recortada em polígono (asas, folhas)
 poly(pts,z,th,rot,curva=0){const n=pts.length;return this._([0,0,z],Math.max(...pts.map(p=>Math.hypot(...p)))+.2,(x,y,q)=>{q-=curva*x*x;let d=1e9,s=1;for(let i=0,j=n-1;i<n;j=i++){const [ax,ay]=pts[i],[bx,by]=pts[j],ex=bx-ax,ey=by-ay,wx=x-ax,wy=y-ay,t=Math.max(0,Math.min(1,(wx*ex+wy*ey)/(ex*ex+ey*ey)));d=Math.min(d,Math.hypot(wx-ex*t,wy-ey*t));const a=y>=ay,b=y<by,c=ex*wy>ey*wx;if((a&&b&&c)||(!a&&!b&&!c))s=-s}d*=s;const w=Math.abs(q)-th;return (Math.min(Math.max(d,w),0)+Math.hypot(Math.max(d,0),Math.max(w,0)))*.85},rot)}
 base(){return this.reg('base',.05,(x,y,z)=>y>.1?-.018*Math.sin(x*17+Math.sin(z*13)*2)*Math.sin(z*15+x*6):0).cyl([0,.07,0],.07,.74,.03).ell([.45,.14,.35],[.13,.09,.1]).ell([-.5,.14,.15],[.1,.07,.13]).ell([.1,.13,-.5],[.16,.06,.1])}
 d(x,y,z){let best=9,bi=0;for(let i=0;i<this.R.length;i++){const R=this.R[i],k=R.k;let d=9;
   for(const p of R.add){let a=x-p.x,b=y-p.y,c=z-p.z;const l=Math.sqrt(a*a+b*b+c*c)-p.br;if(l>d+k||l>best+k)continue;
    const m=p.m;if(m){const A=m[0]*a+m[3]*b+m[6]*c,B=m[1]*a+m[4]*b+m[7]*c;c=m[2]*a+m[5]*b+m[8]*c;a=A;b=B}
    const e=p.f(a,b,c),h=Math.max(k-Math.abs(d-e),0);d=Math.min(d,e)-h*h/(4*k)}
   if(d>best+.1)continue;
   for(const p of R.cut){let a=x-p.x,b=y-p.y,c=z-p.z;const m=p.m;if(m){const A=m[0]*a+m[3]*b+m[6]*c,B=m[1]*a+m[4]*b+m[7]*c;c=m[2]*a+m[5]*b+m[8]*c;a=A;b=B}d=Math.max(d,-p.f(a,b,c))}
   if(R.det&&d<.12)d+=R.det(x,y,z);
   if(d<best){best=d;bi=i}}
  this.hit=bi;return best}
}
function meshSculpt(S,[bx,by,bz],h=.021){
 const nx=Math.ceil(2*bx/h)+3,ny=Math.ceil(by/h)+5,nz=Math.ceil(2*bz/h)+3,ox=-bx-h,oy=-2*h,oz=-bz-h,B=6;
 const V=new Float32Array(nx*ny*nz).fill(1),act=[],id=(i,j,k)=>i+nx*(j+ny*k),rad=B*h*.87;
 for(let k=0;k<nz;k+=B)for(let j=0;j<ny;j+=B)for(let i=0;i<nx;i+=B){
  const c=S.d(ox+(i+B/2)*h,oy+(j+B/2)*h,oz+(k+B/2)*h),far=Math.abs(c)>rad*1.7+.03;if(!far)act.push([i,j,k]);
  for(let c2=k;c2<Math.min(k+B,nz);c2++)for(let b=j;b<Math.min(j+B,ny);b++)for(let a=i;a<Math.min(i+B,nx);a++)V[id(a,b,c2)]=far?Math.sign(c):S.d(ox+a*h,oy+b*h,oz+c2*h)}
 const cell=new Int32Array(nx*ny*nz).fill(-1),P=[],I=[],off=[[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1]],ed=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
 const each=f=>{for(const [i,j,k] of act)for(let c=k;c<Math.min(k+B,nz-1);c++)for(let b=j;b<Math.min(j+B,ny-1);b++)for(let a=i;a<Math.min(i+B,nx-1);a++)f(a,b,c)},v=new Float32Array(8);
 each((a,b,c)=>{let m=0;for(let q=0;q<8;q++){v[q]=V[id(a+off[q][0],b+off[q][1],c+off[q][2])];if(v[q]<0)m|=1<<q}if(!m||m===255)return;
  let x=0,y=0,z=0,n=0;for(const [p,q] of ed)if((v[p]<0)!==(v[q]<0)){const t=v[p]/(v[p]-v[q]),A=off[p],C=off[q];x+=A[0]+t*(C[0]-A[0]);y+=A[1]+t*(C[1]-A[1]);z+=A[2]+t*(C[2]-A[2]);n++}
  cell[id(a,b,c)]=P.length/3;P.push(ox+(a+x/n)*h,oy+(b+y/n)*h,oz+(c+z/n)*h)});
 const quad=(a,b,c,d,f)=>{if(a<0||b<0||c<0||d<0)return;f?I.push(a,b,c,a,c,d):I.push(a,c,b,a,d,c)};
 each((a,b,c)=>{const s=V[id(a,b,c)]<0;
  if(b&&c&&s!==(V[id(a+1,b,c)]<0))quad(cell[id(a,b-1,c-1)],cell[id(a,b,c-1)],cell[id(a,b,c)],cell[id(a,b-1,c)],s);
  if(a&&c&&s!==(V[id(a,b+1,c)]<0))quad(cell[id(a-1,b,c-1)],cell[id(a-1,b,c)],cell[id(a,b,c)],cell[id(a,b,c-1)],s);
  if(a&&b&&s!==(V[id(a,b,c+1)]<0))quad(cell[id(a-1,b-1,c)],cell[id(a,b-1,c)],cell[id(a,b,c)],cell[id(a-1,b,c)],s)});
 const n=P.length/3,pos=new Float32Array(P),nor=new Float32Array(n*3),reg=new Uint8Array(n),ao=new Float32Array(n),cav=new Float32Array(n),edge=new Float32Array(n),e=.006,cl=x=>x<0?0:x>1?1:x;
 for(let i=0;i<n;i++){let x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2];
  let a=S.d(x+e,y,z)-S.d(x-e,y,z),b=S.d(x,y+e,z)-S.d(x,y-e,z),c=S.d(x,y,z+e)-S.d(x,y,z-e);const l=Math.hypot(a,b,c)||1;a/=l;b/=l;c/=l;
  const d0=Math.max(-.01,Math.min(.01,S.d(x,y,z)));reg[i]=S.hit;x-=a*d0;y-=b*d0;z-=c*d0;pos.set([x,y,z],i*3);nor.set([a,b,c],i*3);
  let o=0;for(let q=1;q<5;q++){const t=.06*q*q*.6;o+=Math.max(0,t-S.d(x+a*t,y+b*t,z+c*t))/t/4}ao[i]=1-cl(o*1.15)*.75;
  cav[i]=cl((.05-S.d(x+a*.05,y+b*.05,z+c*.05))/.05*2.2+(1-ao[i])*.5);edge[i]=cl((S.d(x-a*.05,y-b*.05,z-c*.05)+.05)/.05*1.8)}
 // grade espacial para achar vértices perto do pincel
 const g=.08,H=new Map(),key=(a,b,c)=>(a+64)+(b+64)*256+(c+64)*65536;
 for(let i=0;i<n;i++){const q=key(Math.floor(pos[i*3]/g),Math.floor(pos[i*3+1]/g),Math.floor(pos[i*3+2]/g));let L=H.get(q);L||H.set(q,L=[]);L.push(i)}
 const near=(x,y,z,r,f)=>{const lo=[x-r,y-r,z-r].map(t=>Math.floor(t/g)),hi=[x+r,y+r,z+r].map(t=>Math.floor(t/g));
  for(let c=lo[2];c<=hi[2];c++)for(let b=lo[1];b<=hi[1];b++)for(let a=lo[0];a<=hi[0];a++){const L=H.get(key(a,b,c));if(L)for(const i of L){const d=Math.hypot(pos[i*3]-x,pos[i*3+1]-y,pos[i*3+2]-z);if(d<r)f(i,d/r)}}};
 const ray=(o,d)=>{let t=0;for(let i=0;i<140&&t<40;i++){const x=o.x+d.x*t,y=o.y+d.y*t,z=o.z+d.z*t;const out=Math.max(Math.abs(x)-bx,Math.abs(z)-bz,y-by,-y);
   if(out>.3){t+=out*.6;continue}const s=S.d(x,y,z);if(s<.004)return{t,x,y,z,r:S.hit};t+=Math.min(.25,Math.max(.004,s*.8))}return null};
 return{n,pos,nor,reg,ao,cav,edge,idx:new Uint32Array(I),near,ray,S,regs:S.R.map(r=>r.id),box:[bx,by,bz]}
}
