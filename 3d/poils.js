/* Cheveux, barbes et cils des personnages vus de près. Un ruban compte 13 points qui se ressemblent beaucoup : écrits un par un, ils pesaient 140 Mo par personne.
   Ici chaque poil tient en 7 cases (112 octets) d'une table gardée par la carte graphique, partagée par tout le monde ; le ruban se construit au moment du dessin. */
import*as T from'../lib/three/three.min.js?v=d7fb9733';
/* points et indices par ruban ; poils par rangée de la table ; nombres par poil */
export const K=13,TI=33,PAR=585,NB=28;const LARGE=PAR*7;
const neuve=(h,d=null)=>{const t=new T.DataTexture(d,LARGE,h,T.RGBAIntegerFormat,T.UnsignedIntType);t.internalFormat='RGBA32UI';t.minFilter=t.magFilter=T.NearestFilter;t.generateMipmaps=false;/* sans contenu : place réservée seulement */if(!d)t.source.dataReady=false;t.needsUpdate=true;return t};
/* table en cours ; une rangée vide tant qu'il n'y a personne */
export const TABLE={value:null};let PLACES=[],IDX=null,IN=0,PERS=0;const vide=()=>neuve(1,new Uint32Array(LARGE*4));
if(typeof document!=='undefined')TABLE.value=vide();
/* place pour n personnes à la fois, r rangées chacune */
export function table(n,r){oublie();PERS=r*PAR;if(n>0){TABLE.value.dispose();TABLE.value=neuve(n*r);PLACES=[{y:0,h:n*r}]}}
export function oublie(){if(PLACES.length){TABLE.value.dispose();TABLE.value=vide()}PLACES=[]}
/* la carte graphique a tout perdu : les formes sont redemandées, la liste des triangles aussi */
export function perdu(){IDX=null;IN=0}
function prend(h){const i=PLACES.findIndex(p=>p.h>=h);if(i<0)return-1;const p=PLACES[i],y=p.y;p.y+=h;p.h-=h;if(!p.h)PLACES.splice(i,1);return y}
function rend(y,h){PLACES.push({y,h});PLACES.sort((a,b)=>a.y-b.y);for(let i=PLACES.length-1;i>0;i--)if(PLACES[i-1].y+PLACES[i-1].h===PLACES[i].y){PLACES[i-1].h+=PLACES[i].h;PLACES.splice(i,1)}}
/* mêmes triangles pour tous les rubans : une seule liste, envoyée une fois */
function indices(n){if(n<=IN)return IDX;const I=new Uint32Array(n*TI);let q=0;for(let u=0;u<n;u++){const a=u*K;for(let s=0;s<5;s++){const v=a+s*2;I[q++]=v;I[q++]=v+1;I[q++]=v+2;I[q++]=v+2;I[q++]=v+1;I[q++]=v+3}I[q++]=a+K-3;I[q++]=a+K-2;I[q++]=a+K-1}IDX=new T.BufferAttribute(I,1);IN=n;return IDX}
/* D : table des n poils (voir brut dans humain.js). Aucun point n'est donné : la géométrie ne porte que la place dans la table */
export function rubans(D,n){const g=new T.BufferGeometry,h=D.length/LARGE/4,t=TABLE.value,y=prend(h);if(y<0)throw Error('table des poils pleine');g.setIndex(indices(Math.max(n,PERS)));g.setDrawRange(0,n*TI);g.userData.brins={D,y,h,t};
 g.dispose=function(){/* la liste des triangles sert aux autres */this.setIndex(null);if(this.userData.brins&&t===TABLE.value)rend(y,h);this.userData.brins=null;T.BufferGeometry.prototype.dispose.call(this)};return g}
/* la table et la liste des triangles arrivent sur la carte pendant le chargement : plus tard, elles figeraient une image */
export function avance(R){if(!PLACES.length)return null;const t=TABLE.value;envoie(R,{D:new Uint32Array(LARGE*4),y:0,t},0,1);return indices(PERS)}
/* rangées a à b envoyées à la carte, sans passer par un envoi complet */
export function envoie(R,b,a,n){if(!b.D||b.t!==TABLE.value)return;const g=R.getContext();R.initTexture(b.t);R.state.activeTexture(g.TEXTURE0);R.state.bindTexture(g.TEXTURE_2D,R.properties.get(b.t).__webglTexture);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);g.pixelStorei(g.UNPACK_ALIGNMENT,4);g.texSubImage2D(g.TEXTURE_2D,0,0,b.y+a,LARGE,n,g.RGBA_INTEGER,g.UNSIGNED_INT,b.D,a*LARGE*4)}
export const OCTETS=LARGE*16;
/* lecture d'un point du ruban. Les noms position, normal et color désignent ensuite ce qui vient d'être lu. Direction du poil : octaèdre déplié sur deux octets (Cigolle et al., 2014) */
export const LIRE=`uniform highp usampler2D uPo;attribute float lot;vec3 pRa,pPo,pNo,pCo,tg,fer,ex1,ex2,ex3;vec4 fil,om0;
float oc(uint u,int k){return max(float(int(u<<uint(24-8*k))>>24)/127.,-1.);}
void lireBrin(){int j=gl_VertexID%${K},k=j>>1,s=gl_VertexID/${K}+int(lot+.5)-1;ivec2 o=ivec2((s%${PAR})*7,s/${PAR});uvec4 a=texelFetch(uPo,o,0),p=texelFetch(uPo,o+ivec2(1+(k>>1),0),0),b=texelFetch(uPo,o+ivec2(4,0),0),c=texelFetch(uPo,o+ivec2(5,0),0),d=texelFetch(uPo,o+ivec2(6,0),0);uvec2 q=(k&1)==0?p.xy:p.zw;
 pRa=uintBitsToFloat(a.xyz);pPo=pRa+vec3(unpackHalf2x16(q.x),unpackHalf2x16(q.y).x);pNo=vec3(oc(a.w,0),oc(a.w,1),oc(a.w,2));
 tg=vec3(oc(q.y,2),oc(q.y,3),0.);tg.z=1.-abs(tg.x)-abs(tg.y);float e=max(-tg.z,0.);tg.x+=tg.x<0.?e:-e;tg.y+=tg.y<0.?e:-e;
 vec2 b1=unpackHalf2x16(b.w),c1=unpackHalf2x16(c.z),d1=unpackHalf2x16(d.y),d2=unpackHalf2x16(d.w);ex1=vec3(unpackHalf2x16(b.z),b1.x);ex2=vec3(b1.y,unpackHalf2x16(c.x));ex3=vec3(unpackHalf2x16(c.y),c1.x);om0=vec4(oc(c.w,0),oc(c.w,1),oc(c.w,2),oc(c.w,3));
 fer=vec3(unpackHalf2x16(d.x),d1.x);pCo=vec3(unpackHalf2x16(d.z),d2.x);float w=c1.y*.001;fil=vec4(j==${K-1}?1e-6:(j&1)==1?w:-w,d1.y,float(k)/6.,d2.y);
 /* chevelures : la lumière suit la courbe du cheveu, creux et bosses d'une ondulation se voient */if(fil.w>.75&&fil.w<.9)pNo=normalize(pNo-.9*dot(pNo,tg)*tg+vec3(0.,1e-3,0.));}
`;
