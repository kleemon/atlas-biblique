/* Chemins supposés : itinéraire le moins coûteux entre deux points, d'après la pente, l'eau, les déserts et les routes antiques.
   Les grilles img/cg.png (tout l'Orient) et img/cf.png (Levant et Sinaï, plus fine) donnent un coût par case : 0,25·exp(v/40) ; 255 = eau. */
const DEF={cg:{o:12,n:42,p:.02,w:1880,h:1350},cf:{o:31,n:34.5,p:.0075,w:800,h:933}};
const COUT=new Float32Array(256);for(let i=0;i<256;i++)COUT[i]=.25*Math.exp(i/40);
export function creer(donnees){
 const G={};for(const k in DEF){const d=DEF[k],N=d.w*d.h;G[k]={...d,v:donnees[k],g:new Float32Array(N),de:new Int32Array(N),vu:new Int32Array(N),t:0}}
 const dans=(g,[y,x],m)=>x>g.o+m&&x<g.o+g.w*g.p-m&&y<g.n-m&&y>g.n-g.h*g.p+m;
 const cel=(g,[y,x])=>[Math.min(g.w-1,Math.max(0,(x-g.o)/g.p|0)),Math.min(g.h-1,Math.max(0,(g.n-y)/g.p|0))];
 /* point de passage : la case la plus facile des environs */
 function cale(q){const g=dans(G.cf,q,.1)?G.cf:G.cg,[x,y]=cel(g,q),r=g===G.cf?7:4;let m=1e9,o=q;for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const X=x+i,Y=y+j;if(X<0||Y<0||X>=g.w||Y>=g.h||i*i+j*j>r*r)continue;const c=COUT[g.v[Y*g.w+X]]+Math.hypot(i,j)*.03;if(c<m){m=c;o=[g.n-(Y+.5)*g.p,g.o+(X+.5)*g.p]}}return o}
 function tronc(a,b,mer){
  const g=dans(G.cf,a,.05)&&dans(G.cf,b,.05)?G.cf:G.cg;if(!dans(g,a,0)||!dans(g,b,0))return[a,b];
  const [ax,ay]=cel(g,a),[bx,by]=cel(g,b);if(Math.hypot(ax-bx,ay-by)<2)return[a,b];
  const W=g.w,H=g.h,V=g.v,t=++g.t,S=ay*W+ax,B=by*W+bx,km=g.p*111.32,mn=mer?1:.58,cx=new Float32Array(H);for(let y=0;y<H;y++)cx[y]=Math.cos((g.n-(y+.5)*g.p)*Math.PI/180);
  const c=i=>{const v=V[i];return mer?(v>250?1:6):v>250?60:COUT[v]},kb=cx[by],h=i=>{const x=(i%W-bx)*Math.min(kb,cx[i/W|0]),y=(i/W|0)-by;return Math.sqrt(x*x+y*y)*km*mn};
  const tas=[],pr=[];const mets=(i,p)=>{let k=tas.length;tas.push(i);pr.push(p);while(k){const q=k-1>>1;if(pr[q]<=p)break;tas[k]=tas[q];pr[k]=pr[q];k=q}tas[k]=i;pr[k]=p},ote=()=>{const r=tas[0],i=tas.pop(),p=pr.pop(),n=tas.length;if(n){let k=0;for(;;){let f=2*k+1;if(f>=n)break;if(f+1<n&&pr[f+1]<pr[f])f++;if(pr[f]>=p)break;tas[k]=tas[f];pr[k]=pr[f];k=f}tas[k]=i;pr[k]=p}return r};
  g.g[S]=0;g.vu[S]=t;g.de[S]=-1;mets(S,h(S));const clos=new Uint8Array(W*H);
  while(tas.length){const i=ote();if(clos[i])continue;clos[i]=1;if(i===B)break;const x=i%W,y=i/W|0,ci=c(i);
   for(let dy=-1;dy<2;dy++)for(let dx=-1;dx<2;dx++){if(!dx&&!dy)continue;const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=W||Y>=H)continue;const j=Y*W+X;if(clos[j])continue;
    const k=cx[y]*dx,n=g.g[i]+Math.sqrt(k*k+dy*dy)*km*(ci+c(j))/2;if(g.vu[j]!==t||n<g.g[j]){g.vu[j]=t;g.g[j]=n;g.de[j]=i;mets(j,n+h(j))}}}
  if(g.vu[B]!==t)return[a,b];
  /* coût d'un segment droit : sert à redresser les zigzags dus à la grille */
  const droit=(p,q)=>{const k=Math.cos((p[0]+q[0])/2*Math.PI/180),L=Math.hypot((p[1]-q[1])*k,p[0]-q[0])*111.32,n=Math.max(2,Math.ceil(Math.hypot(p[1]-q[1],p[0]-q[0])/g.p*2));let s=0;for(let i=0;i<=n;i++){const[X,Y]=cel(g,[p[0]+(q[0]-p[0])*i/n,p[1]+(q[1]-p[1])*i/n]);s+=c(Y*W+X)*(i%n?1:.5)}return s/n*L};
  const R=[];for(let i=B;i!==-1;i=g.de[i])R.push([g.n-((i/W|0)+.5)*g.p,g.o+(i%W+.5)*g.p]);R.reverse();R[0]=a;R[R.length-1]=b;return lisse(R,g.p*.8,mer&&droit)}
 function lisse(P,tol,droit){
  const garde=new Uint8Array(P.length);garde[0]=garde[P.length-1]=1;const pile=[[0,P.length-1]];
  while(pile.length){const[i,j]=pile.pop(),[ay,ax]=P[i],[by,bx]=P[j],L=Math.hypot(bx-ax,by-ay)||1e-9;let m=0,k=-1;for(let q=i+1;q<j;q++){const d=Math.abs((P[q][1]-ax)*(by-ay)-(P[q][0]-ay)*(bx-ax))/L;if(d>m){m=d;k=q}}if(m>tol){garde[k]=1;pile.push([i,k],[k,j])}}
  let R=P.filter((_,i)=>garde[i]);const cu=[0];if(droit)for(let i=1;i<R.length;i++)cu[i]=cu[i-1]+droit(R[i-1],R[i]);
  if(droit){const Q=[R[0]];for(let i=0;i<R.length-1;){let j=R.length-1;while(j>i+1&&droit(R[i],R[j])>(cu[j]-cu[i])*1.005)j--;Q.push(R[j]);i=j}R=Q}
  for(let n=0;n<1&&R.length>2;n++){const Q=[R[0]];for(let i=0;i<R.length-1;i++){const a=R[i],b=R[i+1];if(i)Q.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25]);if(i<R.length-2)Q.push([a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75])}Q.push(R[R.length-1]);R=Q}
  return R.map(q=>[+q[0].toFixed(tol>.01?3:4),+q[1].toFixed(tol>.01?3:4)])}
 /* la mer traversée au départ d'Égypte : on y entre par la rive ouest, on en sort par la rive est, tout droit. [lieu, ouest, est] pour chaque emplacement proposé */
 const RIVES=[[[29.89,32.54],[29.89,32.455],[29.89,32.65]],[[30.338,32.378],[30.338,32.275],[30.338,32.485]],[[30.578,32.289],[30.578,32.25],[30.578,32.33]],[[30.717,32.333],[30.717,32.29],[30.717,32.375]],[[28.75,34.75],[28.75,34.64],[28.75,34.865]],[[31.043,32.546],[31.043,32.5],[31.043,32.59]]];
 const rive=([y,x])=>RIVES.find(r=>Math.hypot(r[0][0]-y,r[0][1]-x)<.01);
 return{chemin(a,b,via=[],mer=0){const ra=rive(a),rb=rive(b),Q=[ra?ra[2]:a,...(mer?via:via.map(cale)),rb?rb[1]:b];let R=ra?[a,Q[0]]:[a];for(let i=1;i<Q.length;i++)R=R.concat(tronc(Q[i-1],Q[i],mer).slice(1));if(rb)R.push(b);return R}}}
/* dans le navigateur */
let prets=null;
export const charge=()=>prets??=Promise.all(Object.entries(DEF).map(async([k,d])=>{const m=new Image;m.src=`img/${k}.png`;await m.decode();const c=document.createElement('canvas');c.width=d.w;c.height=d.h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(m,0,0);const D=x.getImageData(0,0,d.w,d.h).data,v=new Uint8Array(d.w*d.h);for(let i=0;i<v.length;i++)v[i]=D[i*4];return[k,v]})).then(L=>creer(Object.fromEntries(L))).catch(e=>{prets=null;throw e});
