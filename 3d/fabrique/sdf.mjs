/* Sculpture par champs de distance : une forme est une fonction (x,y,z) -> distance signée ; on en tire une maille fine. */
export const PI=Math.PI,H=Math.hypot,borne=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t;
export const pente=(a,b,x)=>{const t=borne((x-a)/(b-a));return t*t*(3-2*t)};
export const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25},smax=(a,b,k)=>-smin(-a,-b,k);
export const alea=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const T=new Float32Array(4096);{const r=alea(4242);for(let i=0;i<4096;i++)T[i]=r()*2-1}
const h3=(i,j,k)=>T[(Math.imul(i,73856093)^Math.imul(j,19349663)^Math.imul(k,83492791))>>>7&4095],f=t=>t*t*t*(t*(t*6-15)+10);
/* bruit de valeur, entre -1 et 1 */
export function bruit(x,y,z=0){const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),u=f(x-i),v=f(y-j),w=f(z-k),l=(a,b,t)=>a+(b-a)*t;return l(l(l(h3(i,j,k),h3(i+1,j,k),u),l(h3(i,j+1,k),h3(i+1,j+1,k),u),v),l(l(h3(i,j,k+1),h3(i+1,j,k+1),u),l(h3(i,j+1,k+1),h3(i+1,j+1,k+1),u),v),w)}
export const fbm=(x,y,z,o=4)=>{let s=0,a=.5;for(let i=0;i<o;i++){s+=a*bruit(x,y,z);x=x*2.03+3.1;y=y*2.03+1.7;z=z*2.03+5.3;a*=.5}return s};
/* cône arrondi entre deux points */
export const os=(a,b,r1,r2=r1)=>{const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],L=bx*bx+by*by+bz*bz||1e-9;return(x,y,z)=>{const px=x-a[0],py=y-a[1],pz=z-a[2],t=borne((px*bx+py*by+pz*bz)/L);return H(px-bx*t,py-by*t,pz-bz*t)-(r1+(r2-r1)*t)}};
export const chaine=(P,k=.02)=>{const S=[];for(let i=0;i<P.length-1;i++)S.push(os(P[i],P[i+1],P[i][3],P[i+1][3]));return(x,y,z)=>{let d=1e9;for(const s of S)d=k?smin(d,s(x,y,z),k):Math.min(d,s(x,y,z));return d}};
export const oeuf=(c,r)=>{const m=Math.min(...r);return(x,y,z)=>{const a=(x-c[0])/r[0],b=(y-c[1])/r[1],d=(z-c[2])/r[2],k=H(a,b,d);return k<.001?-m:(k-1)*k/(H(a/r[0],b/r[1],d/r[2])||1e-6)}};
export const pave=(c,h,r=.01)=>(x,y,z)=>{const a=Math.abs(x-c[0])-h[0]+r,b=Math.abs(y-c[1])-h[1]+r,d=Math.abs(z-c[2])-h[2]+r;return H(Math.max(a,0),Math.max(b,0),Math.max(d,0))+Math.min(Math.max(a,b,d),0)-r};
export const table=P=>y=>{let i=0;while(i<P.length-2&&y>P[i+1][0])i++;const a=P[i],b=P[i+1],t=borne((y-a[0])/(b[0]-a[0])),z=P[Math.max(0,i-1)],n=P[Math.min(P.length-1,i+2)];return a.slice(1).map((v,q)=>{q++;const m0=(b[q]-z[q])/((b[0]-z[0])||1)*(b[0]-a[0]),m1=(n[q]-a[q])/((n[0]-a[0])||1)*(b[0]-a[0]),t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*v+(t3-2*t2+t)*m0+(-2*t3+3*t2)*b[q]+(t3-t2)*m1})};
/* f(x,y,z) distance ; teint(x,y,z,n) -> [zone, motif] ; bo = [min, max] ; p = pas de la grille */
export function maille(F,bo,p,teint,serre=.8){const[a,b]=bo,n=[0,1,2].map(i=>Math.ceil((b[i]-a[i])/p/8)*8+1),[nx,ny,nz]=n,V=new Float32Array(nx*ny*nz).fill(1),ix=(i,j,k)=>i+nx*(j+ny*k),B=8,act=[];
 for(let k=0;k<nz-1;k+=B)for(let j=0;j<ny-1;j+=B)for(let i=0;i<nx-1;i+=B){const d=F(a[0]+(i+4)*p,a[1]+(j+4)*p,a[2]+(k+4)*p);if(Math.abs(d)*serre>p*B*.87+.03){for(let r=0;r<=B;r++)for(let q=0;q<=B;q++)for(let s=0;s<=B;s++){const I=ix(i+s,j+q,k+r);if(V[I]===1)V[I]=d>0?2:-2}continue}act.push([i,j,k])}
 for(const[i,j,k]of act)for(let r=0;r<=B;r++)for(let q=0;q<=B;q++)for(let s=0;s<=B;s++){const I=ix(i+s,j+q,k+r);if(V[I]===1||Math.abs(V[I])===2)V[I]=F(a[0]+(i+s)*p,a[1]+(j+q)*p,a[2]+(k+r)*p)}
 const id=new Map,pos=[],I=[];const C=[[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1]],E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
 for(const[bi,bj,bk]of act)for(let k=bk;k<bk+B;k++)for(let j=bj;j<bj+B;j++)for(let i=bi;i<bi+B;i++){const v=C.map(c=>V[ix(i+c[0],j+c[1],k+c[2])]);let m=0;for(let q=0;q<8;q++)if(v[q]<0)m|=1<<q;if(!m||m===255)continue;let x=0,y=0,z=0,c=0;for(const[e,g]of E)if((v[e]<0)!==(v[g]<0)){const t=v[e]/(v[e]-v[g]);x+=C[e][0]+(C[g][0]-C[e][0])*t;y+=C[e][1]+(C[g][1]-C[e][1])*t;z+=C[e][2]+(C[g][2]-C[e][2])*t;c++}id.set(ix(i,j,k),pos.length/3);pos.push(a[0]+(i+x/c)*p,a[1]+(j+y/c)*p,a[2]+(k+z/c)*p)}
 for(const c of id.keys()){const i=c%nx,j=(c/nx|0)%ny,k=c/(nx*ny)|0,v0=V[c];for(const[d,o1,o2]of[[1,nx,nx*ny],[nx,nx*ny,1],[nx*ny,1,nx]]){const v1=V[c+d];if((v0<0)===(v1<0))continue;const A=id.get(c),b1=id.get(c-o1),d1=id.get(c-o2),e=id.get(c-o1-o2);if(b1==null||d1==null||e==null)continue;v0<0?I.push(A,b1,e,A,e,d1):I.push(A,e,b1,A,d1,e)}}
 const N=pos.length/3,P=new Float32Array(pos),No=new Float32Array(N*3),Co=new Float32Array(N*3),e=p*.9,G=(x,y,z)=>{const u=F(x+e,y,z)-F(x-e,y,z),v=F(x,y+e,z)-F(x,y-e,z),w=F(x,y,z+e)-F(x,y,z-e),l=H(u,v,w)||1;return[u/l,v/l,w/l,l/(2*e)]};
 for(let i=0;i<N;i++){let x=P[i*3],y=P[i*3+1],z=P[i*3+2],g=G(x,y,z);const d=borne(F(x,y,z)/Math.max(g[3],.4),-p*.6,p*.6);x-=g[0]*d;y-=g[1]*d;z-=g[2]*d;P[i*3]=x;P[i*3+1]=y;P[i*3+2]=z;g=G(x,y,z);No.set(g.slice(0,3),i*3);let oc=0,w=1,s=0;for(let k=1;k<6;k++){const h=.012*k*k*.55;oc+=w*Math.max(0,h-F(x+g[0]*h,y+g[1]*h,z+g[2]*h)*serre)/h;s+=w;w*=.75}const t=teint(x,y,z,g);Co[i*3]=t[0]/16;Co[i*3+1]=borne(1-1.15*oc/s,.12);Co[i*3+2]=t[1]||0}
 return{pos:P,nor:No,col:Co,idx:new Uint32Array(I)}}
/* déplace une maille : f(p) -> p, normales tournées par la même fonction prise en différence */
export function bouge(m,g){const P=m.pos,N=m.nor,o={...m,pos:new Float32Array(P.length),nor:new Float32Array(P.length)},e=.001;for(let i=0;i<P.length;i+=3){const p=[P[i],P[i+1],P[i+2]],n=[N[i],N[i+1],N[i+2]],q=g(p),t=Math.abs(n[1])<.9?[n[2],0,-n[0]]:[0,-n[2],n[1]],l=H(...t),a=t.map(v=>v/l),b=[n[1]*a[2]-n[2]*a[1],n[2]*a[0]-n[0]*a[2],n[0]*a[1]-n[1]*a[0]],A=g(p.map((v,j)=>v+a[j]*e)).map((v,j)=>v-q[j]),D=g(p.map((v,j)=>v+b[j]*e)).map((v,j)=>v-q[j]),c=[A[1]*D[2]-A[2]*D[1],A[2]*D[0]-A[0]*D[2],A[0]*D[1]-A[1]*D[0]],L=H(...c)||1;o.pos.set(q,i);o.nor.set(c.map(v=>v/L),i)}return o}
export const tourne=(ax,a)=>{const c=Math.cos(a),s=Math.sin(a);return ax==='x'?([x,y,z])=>[x,y*c-z*s,y*s+z*c]:ax==='y'?([x,y,z])=>[x*c+z*s,y,-x*s+z*c]:([x,y,z])=>[x*c-y*s,x*s+y*c,z]};
export const suite=(...f)=>p=>f.reduce((q,g)=>g(q),p);
export const place=(dx,dy,dz,s=1)=>([x,y,z])=>[x*s+dx,y*s+dy,z*s+dz];
/* garde les triangles dont le centre passe le test, avec une zone de couleur */
export function coupe(m,test,zone=0,motif=0){const I=[];for(let i=0;i<m.idx.length;i+=3){const c=[0,1,2].map(j=>(m.pos[m.idx[i]*3+j]+m.pos[m.idx[i+1]*3+j]+m.pos[m.idx[i+2]*3+j])/3);if(test(c))I.push(m.idx[i],m.idx[i+1],m.idx[i+2])}const n=m.pos.length/3,col=new Float32Array(n*3);for(let i=0;i<n;i++){const p=[m.pos[i*3],m.pos[i*3+1],m.pos[i*3+2]];col[i*3]=(typeof zone==='function'?zone(p):zone)/16;col[i*3+1]=1;col[i*3+2]=motif}return{pos:m.pos,nor:m.nor,col,idx:new Uint32Array(I)}}
