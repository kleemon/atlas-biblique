/* Œil : recentre le globe derrière les paupières, élargit l'ouverture et refait glisser les paupières sur le globe.
   Repères d'un adulte : ouverture 26 à 30 mm de large et 9 à 11 mm de haut, iris 11,8 mm, 62 mm entre les pupilles. Mètres, corps droit de 1,72 m. */
const H=Math.hypot,s01=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
/* V : sommets ; F : leur déplacement quand l'œil se ferme ; Y : globes {c, r} ; q : réglages en mm.
   coins : [ancien, nouveau] pour le coin du nez puis celui de la tempe ; haut, bas : bords des paupières ; globe : déplacement du centre (tempe, haut, avant) ; milieu : hauteur de la fente sous l'ancien centre */
export function regard(V,F,Y,q){const D=new Float32Array(V.length),E=new Float32Array(V.length),mm=.001,Z=Y.map(({c,r})=>{const s=Math.sign(c[0]);return{s,c,r,n:[c[0]+s*q.globe[0]*mm,c[1]+q.globe[1]*mm,c[2]+q.globe[2]*mm]}}),[[a0,a1],[b0,b1]]=q.coins.map(p=>p.map(v=>v*mm));
 for(let i=0;i<V.length;i+=3)for(const{s,c,r,n}of Z){const X=V[i]*s,y=V[i+1],z=V[i+2],dx=X-c[0]*s,dy=y-c[1],dz=z-c[2];if(Math.abs(dx)>.034||Math.abs(dy)>.030||dz<-.004)continue;
  const l=H(dx,dy,dz);if(l>.040)continue;/* effet entier contre l'œil, nul à la tempe, au nez et au sourcil */const W=s01(1,.42,H(dx/(dx<0?.0215:.031),dy/.0235))*s01(-.003,.002,dz);if(W<=0)continue;
  const t=Math.max(-.0,Math.min(1,(X-a0)/(b0-a0))),nx=X+(a1-a0)*(1-t)+(b1-b0)*t,cl=1-Math.min(1,Math.abs(2*t-1))**2.6,/* distance au milieu de la fente */m=dy-q.milieu*mm;
  const up=s01(-.0008,.0016,m)*s01(.0125,.0045,m),ba=s01(.0008,-.0016,m)*s01(-.0135,-.0055,m),pose=(px,py,h)=>{/* même distance au globe qu'avant, moins l'épaisseur en trop du bord des paupières */h-=s01(.0008,.0042,h)*q.mince*mm;const u=px-n[0]*s,v=py-n[1],k=(r+h)**2-u*u-v*v,g=(.42*(r+h))**2;return n[2]+Math.sqrt(k>g?k:g*Math.exp((k-g)/g*.5))};
  const p1=[nx,y+cl*(up*q.haut-ba*q.bas)*mm],z1=pose(...p1,l-r),d=[(p1[0]-X)*W,(p1[1]-y)*W,(z1-z)*W];D[i]+=d[0]*s;D[i+1]+=d[1];D[i+2]+=d[2];
  /* paupière fermée : mêmes règles à l'arrivée, le bord du haut rejoint celui du bas */const f=[F[i]*s,F[i+1],F[i+2]],lf=H(...f);if(lf>1e-5){const x2=X+f[0],y2=y+f[1],z2=z+f[2],h2=Math.max(H(x2-c[0]*s,y2-c[1],z2-c[2])-r,l-r),k=s01(.0004,.003,lf),w=W*k;const p2=[nx+f[0],y2-cl*q.bas*mm*k],z3=pose(...p2,h2);E[i]+=((p2[0]-x2)*w+0*d[0]-d[0]*k+0)*s;E[i+1]+=(p2[1]-y2)*w-d[1]*k;E[i+2]+=(z3-z2)*w-d[2]*k}}
 return{D,E,yeux:Z.map(({n,r})=>({c:n,r}))}}
/* lumière des paupières : le pli caché et le bord tourné vers l'œil reçoivent celle de la peau voisine, sinon ils sont noirs quand l'œil se ferme.
   R : visibilité (9 par sommet), R2 : la même, œil fermé ; f : part de la fermeture suivie par le sommet */
export function eclaire(R,R2,pos,nor,f,Y){const n=pos.length/3,ap=[];for(const{c,r}of Y){const L=[];for(let i=0;i<n;i++){const l=H(pos[i*3]-c[0],pos[i*3+1]-c[1],pos[i*3+2]-c[2]);if(l<r+.014)L.push([i,l-r,((pos[i*3]-c[0])*nor[i*3]+(pos[i*3+1]-c[1])*nor[i*3+1]+(pos[i*3+2]-c[2])*nor[i*3+2])/l])}
  for(const[i]of L){const t=s01(.05,.3,f[i])*.95;for(let j=0;j<9;j++)R[i*9+j]+=(R2[i*9+j]-R[i*9+j])*t}
  const src=L.filter(([i,h,n])=>n>.55&&R[i*9]>2.3),new_=[];for(const[i,h,n]of L){const k=Math.max(s01(.55,.05,n)*s01(.012,.009,h),s01(2.7,2.1,R[i*9])*s01(.04,.15,f[i]));if(k<=0)continue;let w=0;const s=new Float32Array(9);for(const[j]of src){const d2=(pos[i*3]-pos[j*3])**2+(pos[i*3+1]-pos[j*3+1])**2+(pos[i*3+2]-pos[j*3+2])**2;if(d2>4e-4)continue;const e=1/(d2+4e-7)**1.5;w+=e;for(let a=0;a<9;a++)s[a]+=e*R[j*9+a]}if(w)new_.push([i,k,s.map(v=>v/w)])}
  for(const[i,k,s]of new_)for(let a=0;a<9;a++)R[i*9+a]+=(s[a]*(f[i]>.04?.92:.72)-R[i*9+a])*k;ap.push(new_.length)}return ap}
