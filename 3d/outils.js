/* Outils du mode 3D : tirages reproductibles, matières dessinées par le code, assemblage de formes. Unités : mètres. */
import * as T from '../lib/three/three.min.js';
export {T};
/* coudée courante, arrondie : environ 44,5 cm d'après le tunnel de Siloé */
export const C=.45;
export const alea=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const lisse=t=>t*t*(3-2*t),borne=(x,a=0,b=1)=>x<a?a:x>b?b:x;
export const pente=(a,b,x)=>lisse(borne((x-a)/(b-a)));

/* bruit de valeur qui se répète tous les px, py : les textures se raccordent */
function grille(px,py,graine){const r=alea(graine),g=new Float32Array(px*py);for(let i=0;i<g.length;i++)g[i]=r();
 return(x,y)=>{const X=Math.floor(x),Y=Math.floor(y),u=lisse(x-X),v=lisse(y-Y),a=((X%px)+px)%px,b=((Y%py)+py)%py,c=(a+1)%px,d=(b+1)%py;return(g[b*px+a]*(1-u)+g[b*px+c]*u)*(1-v)+(g[d*px+a]*(1-u)+g[d*px+c]*u)*v}}
/* somme d'octaves, entre 0 et 1, sur un carré unité */
export function fbm(px,py,graine,oct=5){const G=[];let s=0;for(let o=0;o<oct;o++){G.push([grille(px<<o,py<<o,graine+o*17),px<<o,py<<o,.5**o]);s+=.5**o}return(x,y)=>{let t=0;for(const[g,a,b,k]of G)t+=g(x*a,y*b)*k;return t/s}}
/* bruit pour les terrains : ne se répète qu'au bout de 64 mailles */
export function relief(graine,oct=5){const G=[];let s=0;for(let o=0;o<oct;o++){G.push([grille(64,64,graine+o*31),2**o,.5**o]);s+=.5**o}return(x,y)=>{let t=0;for(const[g,f,k]of G)t+=g(x*f+o7*f,y*f)*k;return t/s}}
const o7=.37;

/* ---------- matières ---------- */
const N=512,FAITES=new Map();
function toile(n,peint,couleur){const c=document.createElement('canvas');c.width=c.height=n;peint(c.getContext('2d',{willReadFrequently:true}),n);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(couleur)t.colorSpace=T.SRGBColorSpace;return t}
/* f(x,y) renvoie [r,g,b,hauteur], x et y entre 0 et 1 */
function parPoint(f){const A=new Uint8ClampedArray(N*N*4),B=new Uint8ClampedArray(N*N*4);for(let j=0,k=0;j<N;j++)for(let i=0;i<N;i++,k+=4){const p=f(i/N,j/N);A[k]=p[0];A[k+1]=p[1];A[k+2]=p[2];B[k]=B[k+1]=B[k+2]=p[3]*255;A[k+3]=B[k+3]=255}
 const pose=D=>(x)=>x.putImageData(new ImageData(D,N,N),0,0);return{map:toile(N,pose(A),true),bumpMap:toile(N,pose(B),false)}}
function mat(nom,m,fait){let x=FAITES.get(nom);if(!x){x=new T.MeshStandardMaterial(fait());x.userData.m=m;x.userData.garde=true;FAITES.set(nom,x)}return x}
const teinte=(c,k)=>[c[0]*k,c[1]*k,c[2]*k];

/* planches horizontales de largeur 1/n */
const planches=(c,n,graine,contraste=.35)=>()=>{const g=fbm(3,64,graine,4),h=fbm(4,4,graine+5,3),r=alea(graine),ton=[...Array(n)].map(()=>.82+r()*.32),dec=[...Array(n)].map(()=>r());
 return{...parPoint((x,y)=>{const v=y*n,i=Math.floor(v)%n,f=v-Math.floor(v),bord=Math.min(f,1-f)*n/n,joint=pente(0,.045,bord),bout=pente(0,.004,Math.abs(((x+dec[i])%1)-.5)),gr=g(x+dec[i],y),k=ton[i]*(1-contraste/2+contraste*gr)*(.9+.2*h(x,y))*(.3+.7*joint)*(.45+.55*bout);return[...teinte(c,k),(.35+.5*gr)*joint*bout]}),bumpScale:2.2,roughness:.86}};
/* pierres de taille : rangs réguliers, joints fins, bordure en retrait */
const taille=(c,rangs,graine,marge=.07)=>()=>{const g=fbm(8,8,graine,5),r=alea(graine),P=[];for(let i=0;i<rangs;i++){const L=[0];let x=0;while(x<1){x+=.22+r()*.2;if(x>.86)x=1;L.push(x)}P.push({L,d:r(),t:L.map(()=>.86+r()*.2)})}
 return{...parPoint((x,y)=>{const v=y*rangs,i=Math.floor(v)%rangs,f=v-Math.floor(v),R=P[i],u=(x+R.d)%1;let j=0;while(R.L[j+1]<=u)j++;const bx=Math.min(u-R.L[j],R.L[j+1]-u)*rangs,by=Math.min(f,1-f),b=Math.min(bx,by),joint=pente(.004,.022,b),bosse=pente(marge*.75,marge,b),n=g(x,y);return[...teinte(c,R.t[j]*(.78+.36*n)*(.5+.5*joint)*(.96+.04*bosse)),joint*(.45+.18*bosse+.32*n*(.4+.6*bosse))]}),bumpScale:2.6,roughness:.93}};
const grain=(c1,c2,p,graine,b=2,rough=.96)=>()=>{const g=fbm(p,p,graine,p>12?4:6),h=fbm(32,32,graine+9,3);return{...parPoint((x,y)=>{const n=g(x,y),k=pente(.3,.7,n),d=.86+.28*h(x,y);return[(c1[0]+(c2[0]-c1[0])*k)*d,(c1[1]+(c2[1]-c1[1])*k)*d,(c1[2]+(c2[2]-c1[2])*k)*d,.6*n+.4*h(x,y)]}),bumpScale:b,roughness:rough}};
const metal=(c,graine,rough,b=.5)=>()=>{const g=fbm(24,24,graine,3),h=fbm(4,4,graine+3,4);return{...parPoint((x,y)=>{const n=g(x,y),m=h(x,y);return[...teinte(c,.86+.2*m),.5*n+.3*m]}),bumpScale:b,metalness:1,roughness:rough}};
const tissu=(c,graine,b=.45)=>()=>{const h=fbm(6,6,graine,4),f=fbm(64,8,graine+4,2);return{...parPoint((x,y)=>{const w=.5+.25*Math.sin(x*N*Math.PI/2)+.25*Math.sin(y*N*Math.PI/2);return[...teinte(c,(.84+.2*h(x,y))*(.93+.07*w)*(.95+.1*f(x,y))),.5*w+.3*f(x,y)]}),bumpScale:b,roughness:.95,side:T.DoubleSide}};
/* chérubin stylisé : deux grandes ailes levées, une robe, une tête */
function ange(x,cx,cy,s,coul){x.save();x.translate(cx,cy);x.scale(s,s);x.strokeStyle=x.fillStyle=coul;x.lineCap='round';x.beginPath();x.arc(0,-.3,.075,0,7);x.fill();x.beginPath();x.moveTo(-.075,-.2);x.lineTo(.075,-.2);x.lineTo(.06,.05);x.lineTo(.15,.5);x.lineTo(-.15,.5);x.lineTo(-.06,.05);x.fill();
 for(const k of[-1,1]){x.lineWidth=.04;x.beginPath();x.moveTo(k*.08,-.15);x.quadraticCurveTo(k*.2,-.5,k*.46,-.48);x.stroke();x.lineWidth=.03;for(let i=0;i<8;i++){const t=i/7,a=k*(.12+.33*t),b=-.24-.24*Math.sqrt(t);x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+k*.04,b+.2,k*(.15+.33*t),b+.36-.1*t);x.stroke()}}x.restore()}
function palme(x,cx,cy,s,coul){x.save();x.translate(cx,cy);x.scale(s,s);x.strokeStyle=coul;x.lineCap='round';x.lineWidth=.06;x.beginPath();x.moveTo(0,.5);x.lineTo(0,-.15);x.stroke();x.lineWidth=.035;for(const k of[-1,1])for(let i=0;i<5;i++){x.beginPath();x.moveTo(0,-.15);x.quadraticCurveTo(k*(.12+i*.05),-.5+i*.1,k*(.12+i*.075),-.36+i*.13);x.stroke()}x.restore()}
function fleur(x,cx,cy,r,coul){x.fillStyle=coul;for(let i=0;i<8;i++){const a=i*Math.PI/4;x.beginPath();x.ellipse(cx+Math.cos(a)*r*.6,cy+Math.sin(a)*r*.6,r*.42,r*.18,a,0,7);x.fill()}x.beginPath();x.arc(cx,cy,r*.2,0,7);x.fill()}
const BLEU='#24408f',POURPRE='#6a2464',CRAMOISI='#a3202c',FIL='#e2b95a';
const brode=(anges)=>()=>{const map=toile(1024,(x,n)=>{const B=[BLEU,POURPRE,CRAMOISI,POURPRE];x.fillStyle=BLEU;x.fillRect(0,0,n,n);const h=n/8;for(let i=0;i<8;i++){x.fillStyle=B[i%4];x.fillRect(0,i*h,n,h);x.fillStyle='#e9e2d0';x.fillRect(0,i*h-3,n,6);x.fillStyle=FIL;for(let k=0;k<32;k++)x.fillRect(k*n/32+6,i*h+9,n/64,4)}
  if(anges)for(let j=0;j<2;j++)for(let i=0;i<4;i++)ange(x,(i+.5+(j%2)*.5)%4*n/4||n,(j+.5)*n/2,n*.21,FIL);else for(let j=0;j<8;j++)for(let i=0;i<8;i++)fleur(x,(i+.5)*n/8,(j+.55)*n/8,n*.028,FIL);
  const r=alea(3);x.globalAlpha=.07;for(let i=0;i<n;i+=2){x.fillStyle=r()>.5?'#000':'#fff';x.fillRect(i,0,1,n);x.fillRect(0,i,n,1)}},true);return{map,roughness:.9,side:T.DoubleSide}};
const sculpte=()=>{const des=(x,n,fond,trait)=>{x.fillStyle=fond;x.fillRect(0,0,n,n);x.fillStyle=x.strokeStyle=trait;x.lineWidth=n*.008;x.strokeRect(n*.02,n*.02,n*.96,n*.96);ange(x,n*.27,n*.42,n*.42,trait);palme(x,n*.75,n*.42,n*.5,trait);for(let i=0;i<8;i++){fleur(x,(i+.5)*n/8,n*.86,n*.042,trait);fleur(x,(i+.5)*n/8,n*.09,n*.03,trait)}};
 return{map:toile(1024,(x,n)=>des(x,n,'#eabb68','#ffe3a4'),true),bumpMap:toile(1024,(x,n)=>{x.filter='blur(2px)';des(x,n,'#555','#fff')},false),bumpScale:5,metalness:1,roughness:.36}};

export const M={
 bois:()=>mat('bois',2.4,planches([150,104,62],8,11)),
 poix:()=>mat('poix',3.2,planches([92,66,46],8,23,.5)),
 pont:()=>mat('pont',2.4,planches([176,132,86],8,31)),
 cedre:()=>mat('cedre',3,planches([158,88,52],8,41)),
 pierre:()=>mat('pierre',3.2,taille([226,208,172],5,51)),
 dalle:()=>mat('dalle',5,taille([205,190,160],5,61,.03)),
 enduit:()=>mat('enduit',3,grain([228,216,190],[206,190,160],4,71,1)),
 sable:()=>mat('sable',7,grain([212,180,134],[196,162,114],18,81,2.2)),
 roche:()=>mat('roche',4,grain([210,194,164],[182,164,134],13,91,6)),
 rocheI:()=>{const a=M.roche();return mat('rocheI',4,()=>({map:a.map,bumpMap:a.bumpMap,bumpScale:5,roughness:.96,color:0xa89c8c}))},
 feu:()=>mat('feu',1,()=>({color:0x401000,emissive:0xff5208,emissiveIntensity:1.5,roughness:1})),
 mont:()=>mat('mont',13,grain([200,188,164],[176,162,138],18,95,3.5)),
 terre:()=>mat('terre',5,grain([170,146,106],[138,126,82],18,101,3)),
 or:()=>mat('or',1.2,metal([255,214,138],111,.27)),
 orS:()=>mat('orS',3.6,sculpte),
 orP:()=>{const n=!FAITES.has('orP'),x=mat('orP',.88,()=>{const a=M.orS();return{map:a.map,bumpMap:a.bumpMap,bumpScale:3,metalness:1,roughness:.32}});return x},
 bronze:()=>mat('bronze',1.6,metal([214,166,112],121,.38,1)),
 argent:()=>mat('argent',1,metal([222,222,226],131,.3)),
 lin:()=>mat('lin',1.4,tissu([240,232,214],141)),
 chevre:()=>mat('chevre',1.6,tissu([74,60,50],151,1.4)),
 belier:()=>mat('belier',2.4,grain([150,52,38],[118,36,28],6,161,1.2,.8)),
 peau:()=>mat('peau',2.4,grain([128,112,96],[98,84,72],6,171,1.4,.8)),
 rideau:()=>mat('rideau',2.25,brode(false)),
 voile:()=>mat('voile',2.25,brode(true)),
 blanc:()=>mat('blanc',1,tissu([236,228,210],181)),
 brun:()=>mat('brun',1,tissu([134,92,62],191)),
 bleu:()=>mat('bleuT',1,tissu([72,92,128],201)),
 rouge:()=>mat('rougeT',1,tissu([146,66,52],211)),
 chair:()=>mat('chair',1,()=>({color:0xa9744f,roughness:.75})),
 noir:()=>mat('noir',1,()=>({color:0x1c1512,roughness:.9})),
 pain:()=>mat('pain',.5,grain([216,164,98],[176,116,60],4,221,1.5,.9)),
 braise:()=>mat('braise',.8,()=>{const p=grain([255,120,30],[60,20,10],10,231,4)();return{...p,emissiveMap:p.map,emissive:0xff5a14,emissiveIntensity:1.6}}),
 flamme:()=>mat('flamme',1,()=>({color:0x604010,emissive:0xffa030,emissiveIntensity:2.2,roughness:1})),
 eau:()=>mat('eau',3,()=>({...grain([70,120,130],[50,96,110],6,241,.6,.08)(),metalness:.1})),
 ocean:()=>mat('ocean',60,()=>({...grain([46,84,98],[36,70,86],10,251,3,.16)(),metalness:.05})),
 feuille:()=>mat('feuille',2,grain([112,124,82],[70,86,52],8,261,5)),
 tronc:()=>mat('tronc',1,grain([120,104,84],[84,70,54],6,271,4)),
 neige:()=>mat('neige',6,grain([236,240,244],[206,214,222],5,281,1.5,.8))
};

/* ---------- assemblage : une seule maille par matière ---------- */
const v3=new T.Vector3,q4=new T.Quaternion,eu=new T.Euler,s3=new T.Vector3;
export const mtx=(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new T.Matrix4().compose(v3.set(x,y,z),q4.setFromEuler(eu.set(rx,ry,rz)),s3.set(sx,sy,sz));
export class Lot{
 constructor(){this.p=new Map;this.pile=[new T.Matrix4]}
 get la(){return this.pile[this.pile.length-1]}
 /* tout ce que fait f est placé dans ce repère */
 dans(a,f){this.pile.push(this.la.clone().multiply(Array.isArray(a)?mtx(...a):a));f();this.pile.pop();return this}
 /* ku, kv : nombre de mètres couverts par la forme, pour garder l'échelle de la matière */
 pose(m,g,a=[],ku=0,kv=ku){const rond=g.type==='CylinderGeometry';g=g.index?g.toNonIndexed():g;const t=m.userData.m||1;if(rond){/* les bouts d'un cylindre ont leur matière à plat */const u=g.attributes.uv,n=g.attributes.normal,p=g.attributes.position;for(let i=0;i<u.count;i++)Math.abs(n.getY(i))>.99?u.setXY(i,p.getX(i)/t,p.getZ(i)/t):u.setXY(i,u.getX(i)*ku/t,u.getY(i)*kv/t)}else if(ku){const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*ku/t,u.getY(i)*kv/t)}
  g.applyMatrix4(Array.isArray(a)?mtx(...a):a);g.applyMatrix4(this.la);for(const k of Object.keys(g.attributes))if(!/^(position|normal|uv)$/.test(k))g.deleteAttribute(k);const L=this.p.get(m);L?L.push(g):this.p.set(m,[g]);return this}
 /* bloc posé sur y ; sa matière suit ses dimensions. debout : le fil du bois est vertical */
 boite(m,w,h,d,x=0,y=0,z=0,ry=0,debout=false){const g=new T.BoxGeometry(w,h,d).toNonIndexed(),p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,t=m.userData.m||1;
  for(let i=0;i<p.count;i++){const X=p.getX(i)+x,Y=p.getY(i)+y+h/2,Z=p.getZ(i)+z,a=Math.abs(n.getX(i)),b=Math.abs(n.getY(i));let U=a>.5?Z:X,V=b>.5?Z:Y;if(b>.5&&d>w)[U,V]=[V,U];if(debout)[U,V]=[V,U];u.setXY(i,U/t,V/t)}
  return this.pose(m,g,[x,y+h/2,z,0,ry,0])}
 cyl(m,r1,r2,h,x=0,y=0,z=0,n=20){return this.pose(m,new T.CylinderGeometry(r2,r1,h,n),[x,y+h/2,z],Math.PI*2*Math.max(r1,r2),h)}
 /* barre entre deux points */
 barre(m,a,b,r,n=10){const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),L=d.length(),g=new T.CylinderGeometry(r,r,L,n);return this.pose(m,g,new T.Matrix4().compose(A.clone().add(B).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()),new T.Vector3(1,1,1)),6.28*r,L)}
 boule(m,r,x=0,y=0,z=0,sx=1,sy=1,sz=1,n=14){return this.pose(m,new T.SphereGeometry(r,n,Math.max(6,n*.7|0)),[x,y,z,0,0,0,sx,sy,sz],6.28*r,3.14*r)}
 tore(m,R,r,x=0,y=0,z=0,rx=0,ry=0,rz=0,arc=Math.PI*2,n=24){return this.pose(m,new T.TorusGeometry(R,r,8,n,arc),[x,y,z,rx,ry,rz],R*arc,6.28*r)}
 /* profil tourné : liste de [rayon, hauteur] */
 tour(m,P,x=0,y=0,z=0,n=24){const g=new T.LatheGeometry(P.map(p=>new T.Vector2(Math.max(p[0],.0001),p[1])),n);return this.pose(m,g,[x,y,z],6.28*Math.max(...P.map(p=>p[0])),Math.max(...P.map(p=>p[1]))-Math.min(...P.map(p=>p[1])))}
 /* mur le long de x, de x0 à x0+L, épaisseur e centrée sur z, avec des ouvertures [x, y, largeur, hauteur] triées */
 mur(m,x0,y0,L,H,e,z,trous=[]){let x=0;for(const[a,b,w,h]of trous){if(a>x)this.boite(m,a-x,H,e,x0+(x+a)/2,y0,z);if(b>0)this.boite(m,w,b,e,x0+a+w/2,y0,z);if(b+h<H)this.boite(m,w,H-b-h,e,x0+a+w/2,y0+b+h,z);x=a+w}if(x<L)this.boite(m,L-x,H,e,x0+(x+L)/2,y0,z);return this}
 /* étoffe à plis, bord haut en y+h, dans le plan xy */
 tenture(m,w,h,x=0,y=0,z=0,ry=0,plis=w*2.2,amp=.05,graine=1){const n=Math.min(160,Math.ceil(plis*7)),g=new T.PlaneGeometry(w,h,n,6),p=g.attributes.position,r=relief(graine,2);for(let i=0;i<p.count;i++){const u=p.getX(i)/w+.5,v=.5-p.getY(i)/h;p.setZ(i,amp*(.45+.55*v)*(Math.sin(u*plis*6.283+3*r(u*4,1))+.5*(r(u*9,v)-.5)))}g.computeVertexNormals();return this.pose(m,g,[x,y+h/2,z,0,ry,0],w,h)}
 fin(){const G=new T.Group;for(const[m,L]of this.p){const o=new T.Mesh(T.mergeGeometries(L),m);o.castShadow=m!==M.flamme()&&m!==M.eau()&&m!==M.feu();o.receiveShadow=true;G.add(o);for(const g of L)g.dispose()}this.p.clear();return G}
}

/* terrain en maille serrée au centre : h(x,z) donne la hauteur */
export function terrain(m,cote,n,h,serre=1.8){const g=new T.PlaneGeometry(2,2,n,n);g.rotateX(-Math.PI/2);const p=g.attributes.position,u=g.attributes.uv,t=m.userData.m,k=a=>Math.sign(a)*Math.abs(a)**serre*cote/2;for(let i=0;i<p.count;i++){const x=k(p.getX(i)),z=k(p.getZ(i));p.setXYZ(i,x,h(x,z),z);u.setXY(i,x/t,z/t)}g.computeVertexNormals();const o=new T.Mesh(g,m);o.receiveShadow=true;return o}

/* silhouette humaine de 1,65 m, tournée vers +z */
export function personne(l,x,y,z,ry=0,robe=M.blanc(),voile=M.brun(),H=1.65){l.dans([x,y,z,0,ry,0,H/1.65],()=>{
 const P=[[.2,0],[.235,.03],[.225,.2],[.212,.4],[.19,.64],[.168,.86],[.16,.97],[.18,1.08],[.2,1.2],[.195,1.32],[.1,1.42],[.06,1.45]],g=new T.LatheGeometry(P.map(p=>new T.Vector2(...p)),54),p=g.attributes.position;
 for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),y=p.getY(i),k=1+(.075*Math.sin(a*9+y*2)+.035*Math.sin(a*17+1))*pente(1.35,.2,y);p.setXYZ(i,p.getX(i)*k,y,p.getZ(i)*k*.86)}g.computeVertexNormals();l.pose(robe,g,[],1.3,1.6);
 l.tore(voile,.172,.02,0,.97,0,Math.PI/2);
 for(const k of[-1,1]){l.boule(robe,.057,k*.18,1.32,0,1.1,1,1);l.barre(robe,[k*.185,1.325,0],[k*.25,1.06,.03],.056);l.barre(robe,[k*.25,1.06,.03],[k*.19,.86,.15],.06);l.boule(M.chair(),.042,k*.18,.84,.18);l.boule(M.chair(),.05,k*.09,.03,.17,.9,.6,1.7)}
 l.cyl(M.chair(),.05,.045,.1,0,1.41,0,10);l.boule(M.chair(),.1,0,1.55,.01,.86,1.1,.98);
 l.pose(voile,new T.SphereGeometry(.122,16,10,Math.PI*.82,Math.PI*1.36+.0,0,Math.PI*.62),[0,1.555,-.004],.7,.4);l.pose(voile,new T.CylinderGeometry(.112,.2,.3,16,1,true,Math.PI*.5,Math.PI),[0,1.38,-.01],.6,.3)})}
/* olivier */
export function olivier(l,x,y,z,s=1,graine=1){const r=alea(graine*97+5);l.dans([x,y,z,0,r()*6,0,s],()=>{l.tour(M.tronc(),[[.42,-.2],[.3,.15],[.22,.7],[.26,1.2],[.12,1.5]],0,0,0,9);for(let i=0;i<5;i++){const a=i*1.26+r(),R=.9+r()*.5;l.barre(M.tronc(),[0,1.1,0],[Math.cos(a)*R*.7,2+r()*.5,Math.sin(a)*R*.7],.08,6)}
 const g=relief(graine+3,3);for(let i=0;i<9;i++){const a=i*2.4,R=i?.5+r()*.75:0,o=new T.IcosahedronGeometry(.62+r()*.35,3),p=o.attributes.position;for(let k=0;k<p.count;k++){const f=.72+.62*g(p.getX(k)*3+i*5+20,p.getY(k)*3+p.getZ(k)*2+20);p.setXYZ(k,p.getX(k)*f,p.getY(k)*f*.8,p.getZ(k)*f)}o.computeVertexNormals();l.pose(M.feuille(),o,[Math.cos(a)*R,2.35+r()*.8,Math.sin(a)*R],2,2)}})}
/* flamme de hauteur h */
export function flamme(l,x,y,z,h,m=M.flamme(),t=0){l.pose(m,new T.LatheGeometry([[0,0],[.17,.08],[.21,.22],[.17,.42],[.09,.68],[.03,.88],[0,1]].map(p=>new T.Vector2(p[0],p[1])),10),[x,y,z,t*.18,t*2,t*.14,h])}
