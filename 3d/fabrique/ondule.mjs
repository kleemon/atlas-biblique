/* Cheveux longs de l'outil, retouchés avant la pose : raie garnie, longueurs ondulées, visage dégagé.
   Même rangement que tete-*.tifs : deux nombres (cheveux, barbe), puis par brin 15 positions (centièmes de mm, y - 1,6 m), 3 normale, largeur. */
import{bruit}from'./sdf.mjs';
const pe=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)},nrm=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)},cro=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export function ondule(A,{garni=7000,amp=.013,periode=.185,meches=300,serre=.70}={}){const[n0,n1]=A;let g=77;const al=()=>{g=(g*1664525+1013904223)>>>0;return g/4294967296},lis=i=>{const k=2+19*i;return{p:[0,1,2,3,4].map(a=>[0,1,2].map(c=>A[k+a*3+c]*1e-5)),n:[A[k+15],A[k+16],A[k+17]],w:A[k+18]}};
 /* les brins s'écartent tous de la raie : rien ne recouvre la peau à côté d'elle. On y en plante d'autres, d'autant plus serrés qu'on en est près */
 const ra=[];for(let i=0;i<n0;i++){const k=2+19*i;if(Math.abs(A[k])<2400&&A[k+1]>7800)ra.push(i)}
 /* hauteur du crâne sous un point, d'après les racines voisines */
 const c5=new Map,K=(x,z)=>Math.round(x/.005)*1000+Math.round(z/.005);for(let i=0;i<n0;i++){const k=2+19*i;if(A[k+1]<4500)continue;const q=K(A[k]*1e-5,A[k+2]*1e-5);(c5.get(q)||c5.set(q,[]).get(q)).push([A[k]*1e-5,A[k+1]*1e-5,A[k+2]*1e-5])}
 const haut=(x,z)=>{let s=0,t=0;for(let u=-1;u<2;u++)for(let v=-1;v<2;v++)for(const r of c5.get(K(x+u*.005,z+v*.005))||[]){const d=(r[0]-x)**2+(r[2]-z)**2,w=Math.exp(-d/2e-5);s+=w;t+=w*r[1]}return s>.05?t/s:null};
 const B=[],no=n0-garni;for(let i=0;i<no;i++)B.push(lis(Math.floor(i*n0/no)));
 for(let i=0;i<garni;i++){const b=lis(ra[Math.floor(al()*ra.length)]),x=b.p[0][0],s=Math.sign(x)||1,v=s*(.022*al()**1.5+.0002),dx=v-x;b.p=b.p.map((q,a)=>{const f=[1,.55,.2,0,0][a];const x1=q[0]+dx*f+(a?(al()-.5)*.003:0),z1=q[2]+(a?(al()-.5)*.004:0),h0=haut(q[0],q[2]),h1=haut(x1,z1);return[x1,h0!==null&&h1!==null?h1+(a?Math.max(.0012,Math.min(.004,q[1]-h0)):0):q[1],z1]});B.push(b)}
 /* mèches : chaque brin suit le guide le plus proche du même côté de la raie et s'en rapproche vers la pointe ; une teinte par mèche */
 const G=[];for(let i=0;i<meches;i++){const b=B[Math.floor(al()*B.length)];G.push({p:b.p.map(q=>q.slice()),t:.62+.5*al(),s:Math.sign(b.p[0][0])||1,f:al()})}
 for(const b of B){const p=b.p,r=p[0];
  /* raie un peu irrégulière, naissance du front plus fine et moins nette */if(r[1]>.07){const e=.0035*bruit(r[2]*95,4.2,1.7)*Math.exp(-Math.abs(r[0])/.012);for(let a=0;a<2;a++)p[a][0]+=e*(1-.5*a)}
  if(r[2]>.118){const u=pe(.118,.142,r[2]);b.w=Math.round(b.w*(1-.5*u));if(al()<.55*u){const v=.006*al();r[2]-=v;r[1]+=v*.9}}
  /* longueurs inégales : les pointes ne tombent plus toutes à la même hauteur */const f=.80+.62*al(),d3=p[3].map((v,c)=>v-p[2][c]),d4=p[4].map((v,c)=>v-p[3][c]);p[3]=p[2].map((v,c)=>v+d3[c]*(.6+.4*f));p[4]=p[3].map((v,c)=>v+d4[c]*f)}
 for(const b of B){let d=9,k=0;const r=b.p[0],s=Math.sign(r[0])||1;for(let i=0;i<meches;i++){const g=G[i],e=Math.hypot(r[0]-g.p[0][0],r[1]-g.p[0][1],r[2]-g.p[0][2])+(s===g.s?0:1);if(e<d){d=e;k=i}}b.g=k;const g=G[k],of=r.map((v,c)=>(v-g.p[0][c])/.010),lo=Math.hypot(...of);/* mèche ronde : son bord est plus bas, plus sombre, et tourné vers le côté */b.o=of.map(v=>v/Math.max(1,lo));b.e=Math.min(1,lo);const fo=al()<.05?.1/* quelques cheveux libres */:Math.min(.95,serre*(.65+.55*al()));for(let a=1;a<5;a++){const w=fo*(a/4)**.9;b.p[a]=b.p[a].map((v,c)=>v+(g.p[a][c]-v)*w)}}
 for(const b of B){const r=G[b.g].p[0],/* voisins presque en phase : ce sont les mèches qui ondulent, pas chaque cheveu */ph=3*bruit(r[0]*26+3,r[1]*26,r[2]*26)+1.4*(G[b.g].f-.5)+.3*(al()-.5),am=amp*(.75+.6*bruit(r[0]*60,r[1]*60+7,r[2]*60))*(.85+.3*al());let s=0;const o=b.p.map(q=>q.slice());
  for(let a=1;a<5;a++){const q=o[a],d=[0,1,2].map(c=>o[Math.min(4,a+1)][c]-o[a-1][c]);s+=Math.hypot(...[0,1,2].map(c=>q[c]-o[a-1][c]));const de=nrm([q[0],Math.max(0,q[1]-.04)*.8,q[2]-.045]),co=nrm(cro(nrm(d),de)),t=am*pe(.015,.075,s),f=s/periode*6.28319+ph,u=Math.sin(f),e=.5*(1+Math.cos(f));
   b.p[a]=q.map((v,c)=>v+co[c]*t*u+de[c]*(t*(.02+.60*e)-.0035*b.e*b.e*Math.min(1,a/2)));
   /* devant, les mèches passent de part et d'autre du visage */const h=b.p[a],m=.067*pe(.080,.030,h[1])*pe(.065,.095,h[2]),sx=Math.sign(b.p[0][0])||1;if(h[0]*sx<m)h[0]=sx*(m+.25*Math.max(0,h[0]*sx)*.3);/* jamais sous la peau */const y=haut(h[0],h[2]);if(y!==null&&h[1]>y-.03&&y>.07)h[1]=Math.max(h[1],y+.0015)}}
 const R=new Int16Array(2+19*(B.length+n1));R[0]=B.length;R[1]=n1;let k=2;R.meche=B.map(b=>[G[b.g].t*(1.1-.45*b.e*b.e),b.g%253+1,b.o]);for(const b of B){for(const q of b.p)for(const v of q)R[k++]=Math.round(v*1e5);for(const v of b.n)R[k++]=v;R[k++]=b.w}R.set(A.subarray(2+19*n0,2+19*(n0+n1)),k);return R}
