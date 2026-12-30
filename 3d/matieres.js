/* Matières du mode 3D : photographies allégées (Poly Haven et ambientCG, CC0), reliefs calculés, niveaux de détail selon l'appareil. */
import*as T from'../lib/three/three.min.js?v=3566fb0a';
import{MOY,TAILLES}from'./t/moyennes.js?v=3566fb0a';
/* t : taille des images, lod : finesse des sculptures (0 = la plus fine), g : finesse des formes, veg : végétation, o : ombres, px : pixels, fx : occlusion et halo, blocs : pierres et planches modelées une à une */
export const NIVEAUX={
 leger:{n:'Léger',t:0,lod:2,g:.55,veg:.25,o:1024,px:1.25,fx:0,blocs:0,sol:110,sonde:64},
 moyen:{n:'Moyen',t:1,lod:1,g:.8,veg:.55,o:2048,px:1.5,fx:0,blocs:1,sol:190,sonde:128},
 haut:{n:'Élevé',t:2,lod:0,g:1.15,veg:1,o:4096,px:1.5,fx:1,blocs:1,sol:300,sonde:256},
 ultra:{n:'Très élevé',t:2,lod:0,g:1.7,veg:1.8,o:8192,px:2,fx:2,blocs:1,sol:440,sonde:256}};
export const Q={...NIVEAUX.moyen,id:'moyen',aniso:8};
export const seg=(n,min=5)=>Math.max(min,Math.round(n*Q.g));
export const TEMPS={value:0};
/* intérieurs : boîtes où la lumière du ciel n'entre presque pas. a = coin bas et force, b = coin haut et largeur du bord */
const NZ=5,ZA={value:[...Array(NZ)].map(()=>new T.Vector4(0,-1e6,0,1))},ZB={value:[...Array(NZ)].map(()=>new T.Vector4(0,-1e6,0,1))};
export function zones(L=[]){for(let i=0;i<NZ;i++){const z=L[i];if(z){ZA.value[i].set(z.a[0],z.a[1],z.a[2],z.k);ZB.value[i].set(z.b[0],z.b[1],z.b[2],z.m||.5)}else{ZA.value[i].set(0,-1e6,0,1);ZB.value[i].set(0,-1e6-1,0,1)}}}
const base=new URL('./',import.meta.url).href,ATT=new Map(),FAITES=new Map();const VER=new URL(import.meta.url).search;let suf='';
/* images : une seule instance par fichier ; pret() attend celles qui sont demandées */
function image(nom,q,coul,rep=true){const f=nom+'-'+q+Math.min(Q.t,(TAILLES[nom]??3)-1)+'.webp',k=f;let t=FAITES.get(k);if(!t){let ok;ATT.set(k,new Promise(r=>ok=r));t=new T.TextureLoader().load(base+'t/'+f+VER,()=>ok(),undefined,()=>ok());if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=Q.aniso;if(coul)t.colorSpace=T.SRGBColorSpace;FAITES.set(k,t)}return t}
export async function pret(avance){const n=ATT.size;let f=0;await Promise.all([...ATT.values()].map(p=>p.then(()=>avance?.(++f,n))));ATT.clear()}
export function oublie(){for(const x of FAITES.values())x.dispose?.();FAITES.clear();MAILLES.clear()}
/* tout ce qui est créé pendant f appartient à un intérieur : ces matières recevront les reflets pris sur place */
export function interieur(nom,f){const s=suf;suf='@'+nom;try{f()}finally{suf=s}}
export const deInterieur=nom=>[...FAITES.entries()].filter(([k,m])=>k.endsWith('@'+nom)&&m.isMaterial).map(e=>e[1]);
const BRUIT=`float hz(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float bz(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hz(i),hz(i+vec3(1,0,0)),f.x),mix(hz(i+vec3(0,1,0)),hz(i+vec3(1,1,0)),f.x),f.y),mix(mix(hz(i+vec3(0,0,1)),hz(i+vec3(1,0,1)),f.x),mix(hz(i+vec3(0,1,1)),hz(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
/* o : v variation à grande échelle, jour lumière qui traverse l'étoffe, vent, terrain [matière, matière], eau */
function patche(m,o){m.userData.sonde={value:0};/* images du terrain demandées tout de suite, pour qu'on les attende avec les autres */for(const x of o.terrain||[]){image(x.t,'a',1);image(x.t,'n')}m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uZA:ZA,uZB:ZB,uT:TEMPS,uS:m.userData.sonde});
 s.vertexShader='varying vec3 vMo;uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+(o.vent?`{vec4 q=modelMatrix*${'vec4(transformed,1.)'};\n#ifdef USE_INSTANCING\nq=modelMatrix*instanceMatrix*vec4(transformed,1.);\n#endif\nfloat h=clamp(transformed.y,0.,1.5);transformed.x+=${o.vent.toFixed(3)}*h*sin(uT*1.4+q.x*.8+q.z*.5);transformed.z+=${(o.vent*.7).toFixed(3)}*h*sin(uT*1.1+q.z*.9);}`:'')).replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvMo=(modelMatrix*q).xyz;}');
 let f=s.fragmentShader,pre='varying vec3 vMo;uniform vec4 uZA['+NZ+'],uZB['+NZ+'];uniform float uS,uT;\n'+BRUIT+`
 float zoneK(){float k=1.;for(int i=0;i<${NZ};i++){vec3 c=(uZA[i].xyz+uZB[i].xyz)*.5,h=(uZB[i].xyz-uZA[i].xyz)*.5,d=abs(vMo-c)-h;float e=max(d.x,max(d.y,d.z));k=min(k,mix(uZA[i].w,1.,smoothstep(-uZB[i].w,uZB[i].w*.25,e)));}return k;}\n`;
 if(o.v!==0)f=f.replace('#include <color_fragment>',`#include <color_fragment>\n{float n=bz(vMo*.42)*.6+bz(vMo*1.9+7.)*.4;diffuseColor.rgb*=mix(1.,.62+.76*n,${(o.v??.35).toFixed(2)});}`);
 if(o.terrain){const[a,b,c]=o.terrain;Object.assign(s.uniforms,{mA:{value:image(a.t,'a',1)},mB:{value:image(b.t,'a',1)},mC:{value:image(c.t,'a',1)},nA:{value:image(a.t,'n')},nB:{value:image(b.t,'n')},nC:{value:image(c.t,'n')},cA:{value:teinte(a)},cB:{value:teinte(b)},cC:{value:teinte(c)}});s.vertexShader='attribute vec3 mel;varying vec3 vMe,vNo;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvMe=mel;vNo=normal;');
  pre+=`varying vec3 vMe,vNo;uniform sampler2D mA,mB,mC,nA,nB,nC;uniform vec3 cA,cB,cC;vec3 gW;
  vec3 deux(sampler2D t,vec2 u,float d){return mix(texture2D(t,u).rgb,texture2D(t,u*.137+.31).rgb,d);}
  vec3 tri(sampler2D t,vec3 p,vec3 w){return texture2D(t,p.zy).rgb*w.x+texture2D(t,p.xz).rgb*w.y+texture2D(t,p.xy).rgb*w.z;}\n`;
  f=f.replace('#include <map_fragment>',`float dz=length(vViewPosition),ds=smoothstep(12.,90.,dz)*.75;vec3 wT=pow(abs(normalize(vNo)),vec3(4.));wT/=wT.x+wT.y+wT.z;vec3 pC=vMo/${c.m.toFixed(2)};
   vec3 kA=deux(mA,vMo.xz/${a.m.toFixed(2)},ds)*cA,kB=deux(mB,vMo.xz/${b.m.toFixed(2)},ds)*cB,kC=mix(tri(mC,pC,wT),tri(mC,pC*.17,wT),ds)*cC;
   float hA=dot(kA,vec3(.6)),hB=dot(kB,vec3(.8));gW=vMe;gW.y=smoothstep(.25,.75,gW.y+(bz(vMo*1.3)-.5)*.7+(bz(vMo*7.)-.5)*.35);gW.z=smoothstep(.3,.7,gW.z+(bz(vMo*.9)-.5)*.5);diffuseColor.rgb*=mix(mix(kA,kB,gW.y),kC,gW.z)*vMe.x;`)
  .replace('#include <normal_fragment_maps>',`{vec3 a=deux(nA,vMo.xz/${a.m.toFixed(2)},ds)*2.-1.,b=deux(nB,vMo.xz/${b.m.toFixed(2)},ds)*2.-1.,c=tri(nC,pC,wT)*2.-1.;vec3 n=mix(mix(a,b,gW.y),c,gW.z);n.xy*=mix(1.3,.7,ds);vec3 g=normalize(vNo);vec3 tx=normalize(vec3(g.y,-g.x,0.)+vec3(1e-4,0,0)),tz=normalize(cross(tx,g));normal=normalize((viewMatrix*vec4(normalize(g*max(n.z,.25)+tx*n.x-tz*n.y),0.)).xyz);}`)}
 if(o.eau)f=f.replace('#include <normal_fragment_maps>',`{vec2 p=vMo.xz*${o.eau.toFixed(2)};vec2 g=vec2(0.);float a=1.;for(int i=0;i<4;i++){float e=.06;float n0=bz(vec3(p,uT*.35+float(i)*3.));g+=a*vec2(bz(vec3(p+vec2(e,0.),uT*.35+float(i)*3.))-n0,bz(vec3(p+vec2(0.,e),uT*.35+float(i)*3.))-n0)/e;p=mat2(.8,.6,-.6,.8)*p*2.1;a*=.5;}normal=normalize((viewMatrix*vec4(-g.x*${(o.houle||.07).toFixed(3)},1.,-g.y*${(o.houle||.07).toFixed(3)},0.)).xyz);}`);
 f=f.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+(o.jour?`#if NUM_DIR_LIGHTS>0\nreflectedLight.directDiffuse+=BRDF_Lambert(diffuseColor.rgb)*directionalLights[0].color*${o.jour.toFixed(2)}*max(0.,-dot(normal,directionalLights[0].direction))*zoneK();\n#endif\n`:''))
 .replace('#include <aomap_fragment>','#include <aomap_fragment>\n{float k=mix(zoneK(),1.,uS);reflectedLight.indirectDiffuse*=k;reflectedLight.indirectSpecular*=k;}');
 s.fragmentShader=pre+f};m.customProgramCacheKey=()=>JSON.stringify(o);return m}
const lin=h=>new T.Color(h),teinte=o=>{const c=new T.Color(1,1,1);if(o.c==null)return c;const k=lin(o.c),m=MOY[o.t]||[1,1,1];return c.setRGB(k.r/m[0],k.g/m[1],k.b/m[2])};
/* t : photographie, m : mètres couverts, c : teinte moyenne voulue, n : force du relief, r : rugosité, me : métal */
function mat(nom,o,plus={}){const k=nom+suf;let x=FAITES.get(k);if(x)return x;const p={roughness:o.r??1,metalness:o.me||0,side:o.d?T.DoubleSide:T.FrontSide,color:o.t&&!o.nu?teinte(o):lin(o.c??0xffffff),vertexColors:!!o.vc,...plus};
 if(o.t){if(!o.nu)p.map=image(o.t,'a',1);p.normalMap=image(o.t,'n');p.normalScale=new T.Vector2(o.n??1,o.n??1);if(!o.sr){p.roughnessMap=p.aoMap=image(o.t,'r');p.aoMapIntensity=o.ao??1}}
 x=patche(new T.MeshStandardMaterial(p),o);x.userData.m=o.m||1;x.userData.garde=true;x.userData.ombre=o.o!==0;FAITES.set(k,x);return x}
export const M={
 /* pierres */
 pierre:()=>mat('pierre',{t:'pierre',m:2.6,c:0xd8c4a0,vc:1,v:.3}),pierreI:()=>mat('pierreI',{t:'pierre',m:2.6,c:0xc9b48f,v:.3}),rude:()=>mat('rude',{t:'rude',m:2.2,c:0xc8b48e,vc:1,v:.4,n:1.4}),blocs:()=>mat('blocs',{t:'blocs',m:3.2,c:0xd6c6a6,v:.3}),
 dalle:()=>mat('dalle',{t:'pierre',m:3.4,c:0xc4b492,vc:1,v:.45,n:.8}),paves:()=>mat('paves',{t:'dalles',m:4.2,c:0xb3a282,v:.5}),enduit:()=>mat('enduit',{t:'pierre',m:4,c:0xe2d6bc,n:.5,v:.2}),
 marbre:()=>mat('marbre',{t:'pierre',nu:1,sr:1,m:3,c:0xe6dfd0,n:.12,r:.42,vc:1,v:.18}),blanc:()=>mat('blanc',{t:'pierre',m:2.8,c:0xe3d8c0,vc:1,v:.22,n:.8}),grands:()=>mat('grands',{t:'blocs',m:8.4,c:0xdccdae,v:.35}),chaux:()=>mat('chaux',{t:'rude',nu:1,sr:1,m:2.2,c:0xe4dccb,n:1.2,r:.95,vc:1,v:.3}),esplanade:()=>mat('esplanade',{t:'dalles',m:5.4,c:0xcabc9f,vc:1,v:.45}),tuile:()=>mat('tuile',{t:'pierre',nu:1,m:1.4,c:0xa45a3c,n:.6,vc:1,v:.5}),
 roche:()=>mat('roche',{t:'roc',m:3.4,c:0xc2ac88,v:.45,n:1.3,vc:1}),rocheI:()=>mat('rocheI',{t:'rude',m:1.7,c:0xc9bb9e,v:.45,n:1.5,vc:1}),rocher:()=>mat('rocher',{t:'rocher',m:1,c:0xa68f6c,v:.3}),falaise:()=>mat('falaise',{t:'falaise',m:1,c:0xb09a78,v:.35}),
 basalte:()=>mat('basalte',{t:'rude',m:1.1,c:0x66615b,v:.4,n:1.3}),basalteC:()=>mat('basalteC',{t:'rude',m:2.2,c:0x5a4e40,v:.4,vc:1}),basalteM:()=>mat('basalteM',{t:'blocs',m:2.2,c:0x4d4945,vc:1,n:1.6,v:.5}),basalteT:()=>mat('basalteT',{t:'rude',m:2,c:0x5b5753,vc:1,n:.8,v:.35}),perche:()=>mat('perche',{t:'debout',m:1.3,c:0x8a7050,vc:1}),toileV:()=>mat('toileV',{t:'toile',m:.9,c:0xc9b896,d:1}),tissage:()=>mat('tissage',{t:'toile',m:.35,c:0x8c4636,n:1.5}),torchis:()=>mat('torchis',{t:'sol',m:1.3,c:0xa58d6c,vc:1,v:.6,n:.6}),boue:()=>mat('boue',{t:'sol',m:2.4,c:0xa08a6b,vc:1,v:.5}),
 /* bois */
 bois:()=>mat('bois',{t:'bois',m:2.6,c:0xa98258,vc:1}),debout:()=>mat('debout',{t:'debout',m:2.2,c:0x8a6a4a,vc:1}),poix:()=>mat('poix',{t:'poix',m:2.4,c:0x57402f,vc:1,n:1.3,r:.78}),pont:()=>mat('pont',{t:'bois',m:3,c:0xa08b6c,vc:1}),cedre:()=>mat('cedre',{t:'cedre',m:2.4,c:0x86593c,vc:1,r:.8}),vieux:()=>mat('vieux',{t:'vieux',m:2,c:0x6e5744,vc:1}),tronc:()=>mat('tronc',{t:'ecorce',m:1.1,c:0x86755f,n:1.5,vc:1}),branche:()=>mat('branche',{t:'branche',m:1,c:0x5e4c3c}),
 /* métaux */
 or:()=>mat('or',{t:'pierre',nu:1,sr:1,m:1.5,c:0xffd584,r:.24,me:1,n:.1,vc:1,v:.12}),orF:()=>mat('orF',{t:'pierre',nu:1,sr:1,m:1.5,c:0xffc566,r:.36,me:1,n:.1,vc:1,v:.12},{emissive:0x5a3a0e,emissiveIntensity:.55}),orS:()=>mat('orS',{t:'relief',nu:1,m:3.2,c:0xffd588,r:.95,me:1,n:1,v:.12,vc:1}),cedreS:()=>mat('cedreS',{t:'relief',nu:1,m:3.2,c:0x8a4f2c,r:1,n:1,v:.5,vc:1}),orP:()=>mat('orP',{t:'relief',nu:1,m:.62,c:0xffd588,r:.95,me:1,n:.8,v:.1,vc:1}),
 bronze:()=>mat('bronze',{t:'pierre',nu:1,sr:1,m:.9,c:0xc98d4c,r:.36,me:1,n:.22,vc:1,v:.5}),bronzeP:()=>mat('bronzeP',{t:'relief',nu:1,m:.9,c:0xc98d4c,r:1,me:1,n:1,v:.4,vc:1}),argent:()=>mat('argent',{t:'pierre',nu:1,sr:1,m:.7,c:0xd9d9dc,r:.3,me:1,n:.12,vc:1,v:.3}),
 /* étoffes et peaux */
 lin:()=>mat('lin',{t:'lin',m:.55,c:0xeee6d4,d:1,n:.6,jour:.55,v:.12}),corde:()=>mat('corde',{t:'toile',m:.12,c:0xb59a6c,v:.2}),chevre:()=>mat('chevre',{t:'toile',m:.7,c:0x4a3b31,d:1,n:1.5,jour:.12,v:.5}),chevreC:()=>mat('chevreC',{t:'toile',m:.7,c:0x7d6750,d:1,n:1.5,jour:.2,v:.5}),
 belier:()=>mat('belier',{t:'laine',m:.7,c:0x8c2f22,d:1,n:1.5,v:.4}),peau:()=>mat('peau',{t:'cuir',m:1.1,c:0x7c6a58,d:1,n:1.3,v:.6,r:.85}),rideau:()=>mat('rideau',{t:'rideau',m:2.25,d:1,n:.8,jour:.16,v:.15}),voile:()=>mat('voile',{t:'voile',m:2.25,d:1,n:.8,jour:.1,v:.15}),
 chair:()=>mat('chair',{t:'pierre',nu:1,sr:1,m:.12,c:0xffffff,n:.09,r:.6,vc:1,v:.05,d:1}),poil:()=>mat('poil',{t:'laine',nu:1,sr:1,m:.1,c:0xffffff,n:.6,r:.78,vc:1,v:.2,d:1}),
 gens:()=>mat('gens',{t:'toile',nu:1,m:.22,c:0xffffff,n:.55,r:.93,sr:1,vc:1,v:.12,d:1}),laine:()=>mat('laine',{t:'laine',m:.4,c:0xcdbfa4,n:1.5,vc:1,v:.3}),pelage:()=>mat('pelage',{t:'laine',nu:1,sr:1,m:.35,c:0xffffff,n:.35,r:.82,vc:1,v:.45}),
 /* divers */
 argile:()=>mat('argile',{t:'pierre',nu:1,m:1.2,c:0xa9623c,n:.5,r:1,vc:1,v:.5}),pain:()=>mat('pain',{t:'pierre',nu:1,m:.35,c:0xb87838,n:.9,r:.95,vc:1,v:.5}),paille:()=>mat('paille',{t:'toile',m:.5,c:0xb99a55,n:2,v:.6,vc:1}),panier:()=>mat('panier',{t:'panier',m:1,c:0x8d6b42}),linge:()=>mat('linge',{t:'lin',m:.35,c:0xf0eadc,d:1,n:.7,v:.1,vc:1}),
 joint:()=>mat('joint',{t:'pierre',m:2.6,c:0x77684f,v:.4}),jointC:()=>mat('jointC',{t:'pierre',m:2.6,c:0xc4b89e,v:.2}),noir:()=>mat('noir',{c:0x14100d,r:.95,v:0}),charbon:()=>mat('charbon',{t:'roc',m:.6,c:0x1b1613,n:1.6,r:.9}),braise:()=>mat('braise',{t:'roc',m:.7,c:0x2a120a,n:1.5,r:.9,o:0},{emissive:0xff4a0c,emissiveIntensity:1.6,emissiveMap:image('roc','a',1)}),
 eau:()=>mat('eau',{c:0x28433f,r:.05,eau:2.2,houle:.05,v:0,o:0}),lac:()=>mat('lac',{c:0x23464f,r:.1,eau:.3,houle:.085,v:0,o:0}),poisson:()=>mat('poisson',{c:0x98a29e,r:.32,v:.4}),mer:()=>mat('mer',{c:0x1d3b48,r:.13,eau:.05,houle:.12,v:0,o:0}),
 bosquet:()=>mat('bosquet',{t:'pre',m:1.3,c:0x5f6b45,n:1.6,vc:1,v:.6}),feuille:()=>mat('feuille',{t:'buisson',m:1,c:0x5c6e3c,d:1,vc:0,v:.5,vent:.012,r:.75}),olive:()=>mat('olive',{t:'buisson',m:1,c:0x6d7a54,d:1,v:.5,vent:.01,r:.65}),herbe:()=>mat('herbe',{t:'herbe',m:1,c:0x74793a,d:1,v:.7,vent:.06,r:.85}),herbeS:()=>mat('herbeS',{t:'herbe',m:1,c:0xa38f56,d:1,v:.7,vent:.05,r:.9}),
 terrain:(nom,a,b,c)=>mat('terrain-'+nom,{terrain:[a,b,c],r:.96,v:.55})};
/* ---------- mailles sculptées ---------- */
export const MAILLES=new Map();
export async function charge(noms,avance){let f=0;await Promise.all(noms.map(async n=>{if(!MAILLES.has(n)){const r=await fetch(base+'m/'+n.replace('~','')+'-'+(n.endsWith('~')?2/* vu de loin */:Math.min(2,Q.lod+(/^(rocher|panier|branche)/.test(n)?1:0)))+'.bin'+VER);if(!r.ok)throw Error('maille '+n);const b=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),L=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,L)));let o=4+L;const P=new Uint16Array(b,o,h.n*4);o+=h.n*8;const N=new Int8Array(b,o,h.n*4);o+=h.n*4;const p=new Float32Array(h.n*3),q=new Float32Array(h.n*3);for(let i=0;i<h.n;i++)for(let j=0;j<3;j++){p[i*3+j]=h.mn[j]+P[i*4+j]/65535*(h.mx[j]-h.mn[j]);q[i*3+j]=N[i*4+j]/127}const m={pos:p,nor:q,mn:h.mn,mx:h.mx};if(h.uv){m.uv=new Float32Array(b,o,h.n*2);o+=h.n*8}if(h.col){m.col=new Uint8Array(b,o,h.n*4);o+=h.n*4}m.idx=h.g?new Uint32Array(b,o,h.i):new Uint16Array(b,o,h.i);MAILLES.set(n,m)}avance?.(++f,noms.length)}))}
