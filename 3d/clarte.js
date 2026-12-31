/* Lumière indirecte calculée à l'avance : pour chaque lieu, une ou plusieurs grilles de points où l'on a mesuré la lumière qui arrive de tous les côtés (ciel, soleil renvoyé par les murs, lampes). Mesure : 3d/fabrique/clarte.js. Lecture : le programme des matières, ci-dessous. */
import*as T from'../lib/three/three.min.js?v=b3365a79';
/* a, b : coins de la boîte ; n : nombre de points ; m : largeur du fondu au bord ; dans : boîte d'un intérieur, éteinte quand on enlève le toit ; 1 : salle d'or, 2 : autre */
export const GRILLES={
 'temple-de-salomon':[{a:[-34,-3,-36],b:[66,20,36],n:[60,15,42],m:4},{a:[-14.1,2.4,-5.1],b:[14.7,17,5.1],n:[32,16,12],m:.5,dans:1}],
 'temple-d-herode':[{a:[-137,-12,-243],b:[193,24,263],n:[47,7,72],m:8},{a:[-50,-3,-42],b:[118,54,42],n:[56,19,28],m:4},{a:[-38.1,0,-5.2],b:[-8,0,5.2],n:[31,20,12],m:.5,dans:1}],
 capernaum:[{a:[-24,-2,-56],b:[28,8,30],n:[36,7,58],m:3,dans:2},{a:[-12,-.6,-12],b:[12,5.6,12.5],n:[36,9,36],m:.6,dans:2}],
 bethesda:[{a:[-48,-6,-62],b:[56,11,74],n:[50,10,66],m:4,dans:2}],
 tabernacle:[{a:[-20,-1,-16],b:[36,8,16],n:[40,8,24],m:3},{a:[-13.6,0,-2.35],b:[-.1,4.6,2.35],n:[28,10,10],m:.3,dans:1}],
 'arche-de-noe':[{a:[-82,-3,-26],b:[82,20,34],n:[58,10,24],m:5},{a:[-67.4,0,-11.2],b:[67.4,14.5,11.2],n:[60,10,12],m:.4,dans:2}],
 tombe:[{a:[-14,-1,-1],b:[14,8,20],n:[28,8,22],m:2},{a:[-3.4,-.7,-5.2],b:[3.4,2.6,.35],n:[24,11,20],m:.25,dans:2}]};
export const NV=3,U={uLt:{value:null},uLa:{value:[...Array(NV)].map(()=>new T.Vector4)},uLb:{value:[...Array(NV)].map(()=>new T.Vector4)},uLn:{value:[...Array(NV)].map(()=>new T.Vector4)},uLh:{value:new T.Vector3(1,1,1)},uLo:{value:0},uCu:{value:0},/* part de la couleur retirée à la lumière indirecte dans l'ombre profonde : l'œil s'habitue à la teinte renvoyée par la pierre et le cèdre */uNe:{value:.5}};
let vide=null,G=null;const rien=()=>vide||(vide=Object.assign(new T.Data3DTexture(new Uint16Array(4),1,1,1),{type:T.HalfFloatType,format:T.RGBAFormat,needsUpdate:true}));U.uLt.value=rien();
/* toutes les grilles d'un lieu dans une seule texture en volume : rouge, vert, bleu l'un derrière l'autre */
export function pose(L){const w=Math.max(...L.map(g=>g.n[0])),h=Math.max(...L.map(g=>g.n[1])),d=L.reduce((s,g)=>s+g.n[2]*3,0),D=new Uint16Array(w*h*d*4),t=new T.Data3DTexture(D,w,h,d);t.type=T.HalfFloatType;t.format=T.RGBAFormat;t.minFilter=t.magFilter=T.LinearFilter;t.unpackAlignment=8;let z=0;
 L.forEach((g,i)=>{g.z0=z;z+=g.n[2]*3;U.uLa.value[i].set(...g.a,g.m);U.uLb.value[i].set(...g.b,g.dans?1:0);U.uLn.value[i].set(...g.n,g.z0)});for(let i=L.length;i<NV;i++)U.uLn.value[i].set(0,0,0,0);U.uLh.value.set(w,h,d);if(U.uLt.value!==vide)U.uLt.value.dispose();U.uLt.value=t;G={L,D,w,h,t};return G}
/* V : 12 nombres par point (moyenne et direction, pour chaque couleur) */
export function remplit(i,V){const{L,D,w,h,t}=G,g=L[i],[nx,ny,nz]=g.n,H=T.DataUtils.toHalfFloat;for(let c=0;c<3;c++)for(let z=0,p=0;z<nz;z++)for(let y=0;y<ny;y++)for(let x=0;x<nx;x++,p++){const o=((g.z0+c*nz+z)*h+y)*w+x;for(let k=0;k<4;k++)D[o*4+k]=H(V[p*12+c*4+k])}t.needsUpdate=true}
export function eteint(){if(U.uLt.value!==vide)U.uLt.value.dispose();U.uLt.value=rien();for(const n of U.uLn.value)n.set(0,0,0,0);G=null}
export const ouverte=o=>{U.uLo.value=o?1:0};
/* clarté moyenne autour d'un point, pour régler l'exposition comme l'œil s'habitue ; null hors des grilles */
export function clarteEn(p){if(!G||U.uLo.value)return null;let r=null;for(const g of G.L){const q=[p.x,p.y,p.z].map((v,k)=>(v-g.a[k])/(g.b[k]-g.a[k])*g.n[k]);if(q.some((v,k)=>v<0||v>=g.n[k]))continue;let s=0,F=T.DataUtils.fromHalfFloat;[.3,.6,.1].forEach((w,c)=>{s+=w*F(G.D[(((g.z0+c*g.n[2]+(q[2]|0))*G.h+(q[1]|0))*G.w+(q[0]|0))*4])});r=g.dans===1?Math.max(s,.62*1.35):s;/* salle d'or : on la garde un peu sombre */}return r}
/* fichier : par point et par couleur, la moyenne sur 16 bits et la direction sur 3 octets */
export async function allume(id,ver=''){eteint();if(!GRILLES[id])return false;try{const r=await fetch(new URL(`./l/${id}.bin`,import.meta.url).href+ver);if(!r.ok)return false;const b=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),n=new DataView(b).getUint32(0,true),L=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));let o=4+n;pose(L);L.forEach((g,i)=>{const N=g.n[0]*g.n[1]*g.n[2],V=new Float32Array(N*12),A=new Uint16Array(b.slice(o,o+N*6));o+=N*6;const B=new Int8Array(b,o,N*9);o+=N*9;for(let p=0;p<N;p++)for(let c=0;c<3;c++){const l=T.DataUtils.fromHalfFloat(A[c*N+p]);V[p*12+c*4]=l;for(let k=0;k<3;k++)V[p*12+c*4+1+k]=B[(c*3+k)*N+p]/127*l}remplit(i,V)});return true}catch(e){console.warn('lumière',e);return false}}
/* lumE : lumière reçue par une surface tournée vers n, divisée par π. Reconstruction de Geomerics (« Reconstructing diffuse lighting from spherical harmonic data ») */
export const GLSL=`precision highp sampler3D;uniform sampler3D uLt;uniform vec4 uLa[${NV}],uLb[${NV}],uLn[${NV}];uniform vec3 uLh;uniform float uLo,uCu,uNe;
/* plancher : dans une pièce fermée, l'œil distingue encore les formes ; pas pendant la mesure */
float lumU(vec4 s,vec3 n){float r=max(s.x,uCu>.5?1e-5:.028),l=min(length(s.yzw)/r,.95);if(l<1e-3)return r;float q=clamp(.5+.5*dot(n,normalize(s.yzw)),0.,1.),p=1.+2.*l,a=(1.-l)/(1.+l);return r*(a+(1.-a)*(p+1.)*pow(q,p));}
/* deux directions à la fois : la normale et le reflet. w : part de la grille */
float lumE(vec3 p,vec3 g,vec3 n,vec3 r,out vec3 En,out vec3 Er){float w=0.;En=Er=vec3(0.);for(int i=0;i<${NV};i++){vec4 N=uLn[i];if(N.x<.5)continue;vec3 a=uLa[i].xyz,b=uLb[i].xyz,c=(b-a)/N.xyz;vec3 d=min(p-a,b-p);float k=smoothstep(0.,uLa[i].w,min(d.x,min(d.y,d.z)));if(uLb[i].w>.5&&uLo>.5){w*=1.-k;En*=1.-k;Er*=1.-k;continue;}if(k<=0.)continue;
 vec3 q=clamp((p+g*min(c.x,min(c.y,c.z))*.55-a)/c,vec3(.5),N.xyz-.5);/* dans une pièce, on ne lit que les points de cette pièce : la lumière du dehors ne traverse plus les murs */if(uLa[i].w<1.)for(int z=0;z<5;z++){vec3 u=uZA[z].xyz,v=uZB[z].xyz,e=min(p-u,v-p);float s=smoothstep(0.,.1,min(e.x,min(e.y,e.z)));if(s<=0.)continue;vec3 lo=ceil((u+.17-a)/c-.5)+.5,hi=floor((v-.17-a)/c-.5)+.5;if(any(greaterThan(lo,hi)))continue;q=mix(q,clamp(q,lo,hi),s);}vec4 R=textureLod(uLt,vec3(q.xy,q.z+N.w)/uLh,0.),V=textureLod(uLt,vec3(q.xy,q.z+N.w+N.z)/uLh,0.),B=textureLod(uLt,vec3(q.xy,q.z+N.w+N.z*2.)/uLh,0.);
 En=mix(En,vec3(lumU(R,n),lumU(V,n),lumU(B,n)),k);Er=mix(Er,vec3(lumU(R,r),lumU(V,r),lumU(B,r)),k);w=mix(w,1.,k);}return w;}
`;
