/* Visite à pied : marche, regard, obstacles et marches d'escalier. Mètres et secondes. */
import{T}from'./outils.js?v=fbbb147f';
const RAYON=.27,TAILLE=1.7,YEUX=1.6,MARCHE=.46,BAS=.92,VITESSE=1.9,COURSE=4.6,MAILLE=2.5;
/* obstacles rangés par cases au sol ; chacun est une boîte orientée {m, i, x, y, z} : repère, inverse, demi-côtés */
export class Murs{
 constructor(L){this.g=new Map;this.n=0;const v=new T.Vector3;for(const o of L){let a=1e9,b=-1e9,c=1e9,d=-1e9,bas=1e9,haut=-1e9;for(let k=0;k<8;k++){v.set(k&1?o.x:-o.x,k&2?o.y:-o.y,k&4?o.z:-o.z).applyMatrix4(o.m);a=Math.min(a,v.x);b=Math.max(b,v.x);c=Math.min(c,v.z);d=Math.max(d,v.z);bas=Math.min(bas,v.y);haut=Math.max(haut,v.y)}o.bas=bas;o.haut=haut;o.i=o.m.clone().invert();const e=o.m.elements;o.ny=e[5]/Math.hypot(e[4],e[5],e[6]);
  for(let i=Math.floor((a-.5)/MAILLE);i<=Math.floor((b+.5)/MAILLE);i++)for(let j=Math.floor((c-.5)/MAILLE);j<=Math.floor((d+.5)/MAILLE);j++){const k=i+','+j,q=this.g.get(k);q?q.push(o):this.g.set(k,[o])}this.n++}}
 pres(x,z){return this.g.get(Math.floor(x/MAILLE)+','+Math.floor(z/MAILLE))||[]}}
const A=new T.Vector3,B=new T.Vector3;
/* hauteur du dessus de l'obstacle à la verticale de (x, z), ou null s'il n'est pas dessous */
function dessus(o,x,z,marge=0){if(o.rond){const e=o.m.elements;return Math.hypot(x-e[12],z-e[14])<o.x+marge?o.haut:null}if(o.ny<.72)return null;A.set(x,o.haut+5,z).applyMatrix4(o.i);B.set(x,o.bas-5,z).applyMatrix4(o.i);const t=(A.y-o.y)/(A.y-B.y||1);const lx=A.x+(B.x-A.x)*t,lz=A.z+(B.z-A.z)*t;if(Math.abs(lx)>o.x+marge||Math.abs(lz)>o.z+marge)return null;return o.haut+5+(o.bas-5-(o.haut+5))*t}
export class Marcheur{
 constructor(cam,el,murs,sol,lim){Object.assign(this,{cam,el,murs,sol,lim,x:0,z:0,y:0,cap:0,tan:0,oeil:YEUX,vx:0,vz:0,pas:0,k:{},joy:[0,0]});this.branche()}
 pose(x,z,cap,y=null,tan=0){this.x=x;this.z=z;this.cap=cap;this.tan=tan;this.vx=this.vz=0;this.y=y??this.terre(x,z,1e3);this.y=this.terre(x,z,this.y+.3);this.oeil=Math.min(YEUX,this.libre(x,z)-.12);this.camera()}
 terre(x,z,h){let y=this.sol(x,z);for(const o of this.murs.pres(x,z)){const t=dessus(o,x,z,.1);if(t!=null&&t<=h&&t>y)y=t}return y}
 libre(x,z){let h=9;for(const o of this.murs.pres(x,z)){if(o.bas>this.y+BAS&&o.bas-this.y<h){A.set(x,o.bas+.02,z).applyMatrix4(o.i);if(Math.abs(A.x)<o.x+.15&&Math.abs(A.z)<o.z+.15)h=o.bas-this.y}}return h}
 /* repousse le marcheur hors de ce qui est trop haut pour être enjambé et trop bas pour passer dessous */
 degage(x,z){for(let n=0;n<3;n++){let touche=false;for(const o of this.murs.pres(x,z)){if(o.haut<=this.y+MARCHE||o.bas>=this.y+BAS)continue;const t=dessus(o,x,z,RAYON);if(t!=null&&o.ny<.999&&t<=this.y+MARCHE)continue;
   if(o.rond){const e=o.m.elements,dx=x-e[12],dz=z-e[14],d=Math.hypot(dx,dz)||1e-4,m=o.x+RAYON;if(d<m){x=e[12]+dx/d*m;z=e[14]+dz/d*m;touche=true}continue}
   A.set(x,Math.min(o.haut,Math.max(o.bas,this.y+.8)),z).applyMatrix4(o.i);const cx=Math.max(-o.x,Math.min(o.x,A.x)),cz=Math.max(-o.z,Math.min(o.z,A.z)),dx=A.x-cx,dz=A.z-cz,d=Math.hypot(dx,dz);if(d>=RAYON)continue;
   if(d>1e-5){A.x=cx+dx/d*RAYON;A.z=cz+dz/d*RAYON}else{const px=o.x-Math.abs(A.x),pz=o.z-Math.abs(A.z);if(px<pz)A.x=Math.sign(A.x||1)*(o.x+RAYON);else A.z=Math.sign(A.z||1)*(o.z+RAYON)}
   A.applyMatrix4(o.m);x=A.x;z=A.z;touche=true}if(!touche)break}return[x,z]}
 avance(dt){const k=this.k;let f=(k.av?1:0)-(k.ar?1:0)-this.joy[1],s=(k.dr?1:0)-(k.ga?1:0)+this.joy[0];const n=Math.hypot(f,s);if(n>1){f/=n;s/=n}const V=(k.vite||n>1.02&&this.joy[2]?COURSE:VITESSE),c=Math.cos(this.cap),q=Math.sin(this.cap),wx=(-q*f+c*s)*V,wz=(-c*f-q*s)*V,a=1-Math.exp(-dt*10);this.vx+=(wx-this.vx)*a;this.vz+=(wz-this.vz)*a;
  const v=Math.hypot(this.vx,this.vz);let bouge=v>.004;if(bouge){const N=Math.ceil(v*dt/.12)||1;for(let i=0;i<N;i++){let[x,z]=this.degage(this.x+this.vx*dt/N,this.z+this.vz*dt/N);const L=this.lim,d=Math.hypot(x-L[0],z-L[1]);if(d>L[2]){x=L[0]+(x-L[0])/d*L[2];z=L[1]+(z-L[1])/d*L[2]}const y=this.terre(x,z,this.y+MARCHE);if(y-this.y>MARCHE+.02||this.y-y>.95)break;/* ni mur, ni chute */this.x=x;this.z=z;if(y>this.y)this.y+=Math.min(y-this.y,dt*3.2/N+ (y-this.y)*.25)}}else this.vx=this.vz=0;
  const y=this.terre(this.x,this.z,this.y+MARCHE);if(Math.abs(y-this.y)>.002){this.y+=(y-this.y)*(1-Math.exp(-dt*(y<this.y?9:14)));bouge=true}
  const o=Math.max(.55,Math.min(YEUX,this.libre(this.x,this.z)-.12));if(Math.abs(o-this.oeil)>.002){this.oeil+=(o-this.oeil)*(1-Math.exp(-dt*9));bouge=true}
  if(v>.3)this.pas+=v*dt*4.1;if(bouge||this.tourne){this.camera(v);this.tourne=false;return true}return false}
 camera(v=0){const b=Math.min(1,v/VITESSE)*.022;this.cam.position.set(this.x,this.y+this.oeil+Math.sin(this.pas)*b,this.z);this.cam.rotation.set(this.tan,this.cap,0,'YXZ')}
 regarde(dx,dy){this.cap-=dx;this.tan=Math.max(-1.35,Math.min(1.35,this.tan-dy));this.tourne=true}
 branche(){const e=this.el,K={KeyW:'av',ArrowUp:'av',KeyS:'ar',ArrowDown:'ar',KeyA:'ga',KeyD:'dr',ShiftLeft:'vite',ShiftRight:'vite'},R={ArrowLeft:1,ArrowRight:-1};this.rot=0;const ac=new AbortController,o={signal:ac.signal};this.fin=()=>{ac.abort();if(document.pointerLockElement===e)document.exitPointerLock()};
  addEventListener('keydown',x=>{if(/INPUT|SELECT|TEXTAREA/.test(x.target.tagName)||x.ctrlKey||x.metaKey||x.altKey)return;const a=K[x.code];if(a){this.k[a]=1;x.preventDefault();this.reveil?.()}if(R[x.code]){this.rot=R[x.code];x.preventDefault();this.reveil?.()}},o);
  addEventListener('keyup',x=>{const a=K[x.code];if(a)this.k[a]=0;if(R[x.code])this.rot=0},o);addEventListener('blur',()=>{this.k={};this.rot=0},o);
  const D=new Map;e.addEventListener('pointerdown',x=>{D.set(x.pointerId,[x.clientX,x.clientY,0]);/* interdit quand la souris est prise : le navigateur lève alors une erreur */if(document.pointerLockElement!==e)try{e.setPointerCapture?.(x.pointerId)}catch(_){}},o);
  e.addEventListener('pointermove',x=>{if(document.pointerLockElement===e){this.regarde(x.movementX*.0022,x.movementY*.0022);return}const d=D.get(x.pointerId);if(!d)return;const s=x.pointerType==='touch'?.0052:.0038,dx=x.clientX-d[0],dy=x.clientY-d[1];d[0]=x.clientX;d[1]=x.clientY;d[2]+=Math.abs(dx)+Math.abs(dy);/* à la souris, le regard va où va la souris ; au doigt, le décor suit le doigt */const g=x.pointerType==='touch'?-s:s;this.regarde(dx*g,dy*g)},o);
  const l=x=>{const d=D.get(x.pointerId);D.delete(x.pointerId);if(x.type!=='pointerup'||!d||d[2]>(x.pointerType==='touch'?12:5)||x.button>0)return;/* un clic explique ce qu'il touche ; sinon il prend la souris */if(this.clic?.(x,document.pointerLockElement===e))return;if(x.pointerType==='mouse'&&document.pointerLockElement!==e){try{e.requestPointerLock()?.catch?.(()=>0)}catch(_){}}};e.addEventListener('pointerup',l,o);e.addEventListener('pointercancel',l,o)}
}
