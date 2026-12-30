/* Mode 3D : affichage, caméra, visite à pied, repères et panneau de texte. app-2.js le charge au premier passage dans le mode et lui prête ses outils (P). */
import{OrbitControls,EffectComposer,RenderPass,GTAOPass,UnrealBloomPass,OutputPass}from'../lib/three/three.min.js?v=c06ea0e5';
import{T,M}from'./outils.js?v=c06ea0e5';
import{Q,NIVEAUX,TEMPS,zones,charge,pret,oublie,deInterieur}from'./matieres.js?v=c06ea0e5';
import{SCENES}from'./scenes.js?v=c06ea0e5';
import{DETAILS}from'./details.js?v=c06ea0e5';
import{RECITS}from'./recits.js?v=c06ea0e5';
import{Murs,Marcheur}from'./visite.js?v=c06ea0e5';
/* s soleil [x,y,z], c couleur, f force ; i image du ciel ; k force du ciel ; b brume ; e exposition */
const CIEL={desert:{s:[-.3,.62,.7],c:0xffe0b4,f:4.6,i:'clair',k:1.15,b:0xd9cdb8,br:[220,1300],e:.8},
 jour:{s:[.6,.72,.62],c:0xfff0d6,f:4.4,i:'nuages',k:1.0,b:0xc9d5dc,br:[260,1500],e:.8},
 jourO:{s:[.5,.8,.6],c:0xfff0d8,f:3.8,i:'nuages',k:1.0,b:0xd9e2e4,e:.85},
 esplanade:{s:[.66,.62,.5],c:0xfff0d6,f:4.1,i:'nuages',k:.95,b:0xc3d0d9,br:[900,4600],e:.77},
 montagne:{s:[.5,.55,.72],c:0xffe8cc,f:4.3,i:'nuages',k:1.0,b:0xcfd9df,br:[350,2600],e:.8},
 aube:{s:[.66,.42,.66],c:0xffcf98,f:4.4,i:'aube',k:.9,b:0xe4cbb0,br:[70,520],e:.82},
 salle:{s:[.5,.85,.65],c:0xffe6c0,f:3.4,b:0x1b1d22,g:0x33291e,k:.75,e:1,o:1}};
const UCIEL={clair:.5996,nuages:.5947,aube:.6001};
let P,R,Sc,Ca,Or,Dome,Env,Soleil,Amb,Co,Ao,Hl,boite,rep,S=null,X=null,W=null,Mu=null,ouvert=false,noms=true,pt=null,raf=0,vol=null,bouge=null,sale=true,actif=false,tour=0,roul=1,choix='auto',px=1,expo=1,tA=0,lents=0,img=0,dernier=0,ombreC=null,sondes=[],Feux=false,taches=0,nomPres=-1,G=null;
const $=s=>document.querySelector(s),V=(a,i=0)=>new T.Vector3(a[i],a[i+1],a[i+2]),tactile=()=>matchMedia('(pointer:coarse)').matches;
export const liste=SCENES.map(s=>({id:s.id,slug:s.slug,n:s.n}));

/* ---------- niveau de détail selon l'appareil ---------- */
function devine(){const g=R.getContext(),x=g.getExtension('WEBGL_debug_renderer_info'),n=String(x?g.getParameter(x.UNMASKED_RENDERER_WEBGL):g.getParameter(g.RENDERER)),mem=navigator.deviceMemory||4,co=navigator.hardwareConcurrency||4,petit=Math.min(screen.width,screen.height)<700;
 if(/SwiftShader|llvmpipe|Software|Basic Render/i.test(n))return'leger';if(tactile()&&petit)return mem>=8&&co>=8||/Apple GPU/.test(n)&&(devicePixelRatio||1)>=3?'moyen':'leger';if(tactile())return'moyen';
 if(/RTX\s?(20[78]0|30[6-9]0|40[6-9]0|50[6-9]0|A\d000)|RX\s?(6[789]|7[789]|90)\d\d|M\d+ (Max|Ultra)/i.test(n))return'ultra';if(/RTX|GTX\s?(10[678]|16)|RX\s?[56789]\d\d\d?|Quadro|Arc\(?|M\d+ Pro|Apple M\d/i.test(n))return'haut';return mem>=8&&co>=8&&!/Intel|Mali|Adreno|PowerVR/i.test(n)?'haut':'moyen'}
function niveau(id){Object.assign(Q,NIVEAUX[id],{id,aniso:id==='leger'?2:id==='moyen'?6:R.capabilities.getMaxAnisotropy()});Q.o=Math.min(Q.o,R.capabilities.maxTextureSize);px=Math.min(devicePixelRatio||1,Q.px);Soleil.shadow.mapSize.set(Q.o,Q.o);Soleil.shadow.map?.dispose();Soleil.shadow.map=null;Co?.dispose();Co=null;
 if(Q.fx){const rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4});Co=new EffectComposer(R,rt);Co.addPass(new RenderPass(Sc,Ca));Ao=new GTAOPass(Sc,Ca,4,4);Ao.updateGtaoMaterial({radius:.55,distanceExponent:1.4,thickness:1,scale:1.15,samples:Q.fx>1?20:12});Ao.blendIntensity=.95;Ao.setSceneClipBox(new T.Box3(new T.Vector3(-90,-12,-70),new T.Vector3(110,40,90)));Co.addPass(Ao);Hl=new UnrealBloomPass(new T.Vector2(4,4),.05,.4,2.2);Co.addPass(Hl);Co.addPass(new OutputPass)}}

function installe(){
 boite=document.createElement('div');boite.id='trois';boite.innerHTML='<div id="t-rep"></div><p id="t-att" role="status">Construction du modèle…</p><div id="t-nom" hidden></div><div id="t-pin"></div><div id="t-sur" hidden></div><i id="t-mire" hidden></i><section id="t-exp" aria-live="polite" hidden></section><div id="t-joy" hidden aria-hidden="true"><i></i></div><p id="t-aide" hidden></p><section id="t-rec" aria-label="Visite guidée" hidden></section><div id="t-cmd"></div>';$('#carte').append(boite);rep=$('#t-rep');
 try{R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})}catch(e){boite.remove();throw Error('webgl')}
 R.toneMapping=T.ACESFilmicToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.shadowMap.autoUpdate=false;boite.prepend(R.domElement);R.domElement.setAttribute('aria-label','Modèle en 3D. Glissez pour tourner, molette ou deux doigts pour zoomer.');R.domElement.setAttribute('role','img');
 R.domElement.addEventListener('webglcontextrestored',()=>{sale=true;R.shadowMap.needsUpdate=true});
 Sc=new T.Scene;Ca=new T.PerspectiveCamera(42,1,.08,5000);Or=new OrbitControls(Ca,R.domElement);Or.enableDamping=!P.doux;Or.dampingFactor=.09;Or.zoomSpeed=.8;Or.screenSpacePanning=true;Or.addEventListener('change',()=>{sale=true});Or.addEventListener('start',()=>{vol=null});
 Dome=new T.Mesh(new T.SphereGeometry(4000,48,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{t:{value:null},a:{value:0},k:{value:1},b:{value:new T.Color},g:{value:new T.Color},o:{value:0}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 d;uniform sampler2D t;uniform vec3 b,g;uniform float a,k,o;void main(){vec3 r=normalize(d);float y=r.y;vec3 c;if(o>.5){c=mix(b,g,smoothstep(.15,-.5,y))*(1.+.8*smoothstep(-.2,.9,y));}else{vec2 u=vec2(atan(r.z,r.x)/6.2831853+a,.5+asin(clamp(y,-1.,1.))/3.1415927);vec3 q=textureLod(t,u,0.).rgb;c=q*q*4.*k;c=mix(b,c,smoothstep(-.005,.13,y));}gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`}));Dome.frustumCulled=false;Dome.renderOrder=-1;Dome.isLine=true;
 Soleil=new T.DirectionalLight(0xffffff,3);Soleil.castShadow=true;Soleil.shadow.bias=-.00025;Amb=new T.HemisphereLight(0xffffff,0x888888,.5);Sc.add(Dome,Soleil,Soleil.target,Amb);
 try{choix=localStorage.getItem('atlas3d-detail')||'auto'}catch(e){}if(choix!=='auto'&&!NIVEAUX[choix])choix='auto';niveau(choix==='auto'?devine():choix);
 new ResizeObserver(taille).observe(boite);
 $('#t-cmd').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;if(a==='vue'){pt=null;vers(ouvert&&S.vueO||S.vue);panneau()}if(a==='ouvre')ouvrir(!ouvert,true);if(a==='noms'){noms=!noms;cmd();sale=true}if(a==='roule')roule(roul>.5?0:1);if(a==='pied')W?sort():marche();if(a==='recit')recit()});brancheRecit();
 $('#t-cmd').addEventListener('change',e=>{if(e.target.id!=='t-det')return;choix=e.target.value;try{localStorage.setItem('atlas3d-detail',choix)}catch(e){}change(choix==='auto'?devine():choix)});
 rep.addEventListener('click',e=>{const b=e.target.closest('button');if(b)point(+b.dataset.k)});$('#t-nom').addEventListener('click',e=>{if(e.target.closest('button')&&nomPres>=0){pt=nomPres;panneau();P.montre?.()}});
 brancheExp();
 /* le panneau reçoit ses clics ici : les attributs data-t3 et data-p3 sont propres au mode 3D */
 $('#corps').addEventListener('click',e=>{if(!actif)return;const b=e.target.closest('button');if(!b)return;if(b.dataset.r3!=null){recit();P.montre?.()}else if(b.dataset.p3!=null)point(+b.dataset.p3);else if(b.dataset.t3)P.va(b.dataset.t3)});
 $('#tete').addEventListener('change',e=>{if(actif&&e.target.id==='s3')P.va(e.target.value)});
 /* manette tactile */const j=$('#t-joy'),i=j.firstChild;let id=null;const pos=e=>{const b=j.getBoundingClientRect(),r=b.width/2,x=(e.clientX-b.left-r)/r,y=(e.clientY-b.top-r)/r,n=Math.hypot(x,y),k=n>1?1/n:1;i.style.transform=`translate(${x*k*r*.6}px,${y*k*r*.6}px)`;if(W){W.joy[0]=Math.abs(x*k)<.12?0:x*k;W.joy[1]=Math.abs(y*k)<.12?0:y*k;W.joy[2]=n>1.25;if(W.joy[2]){W.joy[0]*=1.05;W.joy[1]*=1.05}}boucle()},fin=()=>{id=null;i.style.transform='';if(W)W.joy=[0,0,0]};
 j.addEventListener('pointerdown',e=>{id=e.pointerId;j.setPointerCapture(id);pos(e);e.preventDefault()});j.addEventListener('pointermove',e=>{if(e.pointerId===id)pos(e)});j.addEventListener('pointerup',fin);j.addEventListener('pointercancel',fin);
 addEventListener('keydown',e=>{if(e.key!=='Escape'||!actif||document.pointerLockElement)return;if(ex)return ferme();if(G)return finRecit();if(W)sort()})}

function taille(){if(!R||!actif)return;const w=boite.clientWidth,h=boite.clientHeight;if(!w||!h)return;R.setPixelRatio(px);R.setSize(w,h,false);if(Co){Co.setPixelRatio(px);Co.setSize(w,h)}Ca.aspect=w/h;Ca.fov=W||G?(w<h?72:60):w<h?56:42;Ca.updateProjectionMatrix();sale=true;dessine()}
/* ombres du soleil : tout le modèle, ou seulement les environs du visiteur, plus fines */
function ombre(x,z,r,y=0){const c=CIEL[S.ciel],o=Soleil.shadow.camera,q=new T.Vector3(x,y,z),D=Math.max(r*2.2,90);o.left=o.bottom=-r;o.right=o.top=r;o.near=1;o.far=D*2.4;o.updateProjectionMatrix();Soleil.target.position.copy(q);Soleil.position.copy(q).addScaledVector(V(c.s).normalize(),D*1.1);Soleil.shadow.normalBias=r*.0009+.006;Soleil.shadow.radius=2;R.shadowMap.needsUpdate=true;ombreC=[x,z]}
const large=()=>{const r=S.portee||{'arche-de-noe':95,'temple-de-salomon':58,tabernacle:37,tombe:21}[S.id]||S.max*.42;ombre(S.id==='temple-de-salomon'?14:0,S.id==='tombe'?3:0,r)};
async function lumiere(){const c=CIEL[S.ciel],u=Dome.material.uniforms,s=V(c.s).normalize();u.o.value=c.o?1:0;u.b.value.set(c.b);u.g.value.set(c.g??c.b);u.k.value=c.k*.8;u.a.value=(UCIEL[c.i]||0)-Math.atan2(s.z,s.x)/(2*Math.PI);
 u.t.value?.dispose();u.t.value=null;if(c.i)u.t.value=await new Promise(ok=>{const t=new T.TextureLoader().load(new URL(`./t/ciel-${c.i}${Q.t?1:0}.webp`,import.meta.url).href,()=>ok(t),undefined,()=>ok(null));t.wrapS=T.RepeatWrapping;t.generateMipmaps=false;t.minFilter=T.LinearFilter});
 expo=c.e;R.toneMappingExposure=c.e;Sc.fog=c.br?new T.Fog(c.b,...c.br):null;
 const pm=new T.PMREMGenerator(R),e=new T.Scene,d=Dome.clone();if(c.o)for(const[x,y,z,w,h,k]of[[6,6,3,5,5,11],[-7,4,2,3,7,5],[0,9,-2,8,4,6],[2,3,-8,9,4,1.6],[-1,2.5,9,8,3.5,6],[-5,1.5,-6,1.2,6,9]]){const q=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(1,.9,.76).multiplyScalar(k),side:T.DoubleSide}));q.position.set(x,y,z);q.lookAt(0,0,0);e.add(q)}e.add(d);Env?.dispose();Env=pm.fromScene(e,.01,.1,6000);pm.dispose();e.traverse(o=>{if(o.isMesh&&o!==d){o.geometry.dispose();o.material.dispose()}});Sc.environment=Env.texture;Sc.environmentIntensity=c.o?.9:1.05;
 Soleil.color.set(c.c);Soleil.intensity=c.f;/* le sol éclairé renvoie sa couleur vers le haut */Amb.color.set(0xffffff);Amb.groundColor.set(c.o?0x33291e:0xb89468);Amb.intensity=c.o?.1:.55}
function vide(){ferme();G=null;$('#t-rec').hidden=true;boite.classList.remove('guide');Or.enabled=true;sur(null);if(pins)pins.innerHTML='';pinE=[];if(!X)return;W?.fin();W=null;Sc.remove(X.g);X.g.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.dispose?.();if(!o.material.userData.garde)o.material.dispose()}if(o.isLight)o.dispose()});X=null;for(const s of sondes)s.t.dispose();sondes=[];zones()}
/* reflets des intérieurs : image prise sur place, plusieurs fois, pour que la lumière rebondisse d'une paroi à l'autre */
function reflets(){zones(X.zones);R.shadowMap.needsUpdate=true;for(const q of X.sondes||[]){const L=deInterieur(q.n);let t=null;for(let i=0;i<2;i++){const pm=new T.PMREMGenerator(R),n=pm.fromScene(Sc,0,.05,4000,{position:V(q.p),size:Q.sonde});pm.dispose();for(const m of L){m.envMap=n.texture;m.envMapIntensity=1.1;m.userData.sonde.value=1;m.needsUpdate=true}t?.dispose();t=n}sondes.push({t,L})}}
function dedans(o){/* modèle ouvert : le jour entre partout */zones(o?[]:X.zones);/* l'or garde ses reflets d'intérieur, sinon il prend la couleur du ciel */const or=S.id==='tabernacle'||S.id.startsWith('temple');for(const s of sondes)for(const m of s.L){m.envMap=o&&!or?null:s.t.texture;m.envMapIntensity=o&&or?1.7:1.1;m.userData.sonde.value=o&&!or?0:1;m.needsUpdate=true}}
const souffle=()=>new Promise(r=>setTimeout(r,16));
async function change(id){if(id===Q.id)return cmd();const s=S,k=G?.k;vide();S=null;oublie();niveau(id);await entre(P,s.id);if(k!=null&&S===s&&X)recit(k)}

/* ---------- entrée, sortie ---------- */
export async function entre(p,id){
 P=p;const n=++tour;actif=true;if(!R)installe();boite.hidden=false;const s=SCENES.find(x=>x.id===id)||SCENES[0],perime=()=>n!==tour||!actif;
 if(S!==s||!X){const att=$('#t-att');S=s;pt=null;ouvert=false;roul=1;bouge=vol=null;vide();rep.innerHTML='';$('#t-cmd').hidden=true;$('#t-nom').hidden=$('#t-joy').hidden=$('#t-aide').hidden=true;att.hidden=false;att.textContent='Chargement des formes…';tete();panneau();$('#corps').scrollTop=0;
  R.setRenderTarget(null);R.setClearColor(0x17323c,1);R.clear();
  try{await charge(S.besoin||[],(a,b)=>{if(!perime())att.textContent=`Chargement des formes… ${Math.round(a/b*100)} %`});if(perime())return;await lumiere();if(perime())return;att.textContent='Construction du modèle…';await souffle();if(perime())return;
   const x=S.fait();await pret((a,b)=>{if(!perime())att.textContent=`Chargement des matières… ${Math.round(a/b*100)} %`});if(perime()){x.g.traverse(o=>o.isMesh&&o.geometry.dispose());return}att.textContent='Mise en lumière…';await souffle();if(perime())return;
   X=x;Sc.add(X.g);Ao?.setSceneClipBox(S.vaste?new T.Box3(new T.Vector3(-160,-45,-300),new T.Vector3(220,70,300)):new T.Box3(new T.Vector3(-90,-12,-70),new T.Vector3(110,40,90)));Feux=false;X.g.traverse(o=>{if(o.userData.feu||o.material===M.eau())Feux=true;/* feuillages découpés, flammes : hors du calcul des creux, qui les verrait pleins */if(o.isMesh&&(o.material.alphaTest>0||o.material.transparent))o.isLine=true});(X.lampes||[]).forEach((l,i)=>{const o=new T.PointLight(l[3],l[4],l[5]*1.7,1.7);o.position.set(l[0],l[1],l[2]);o.userData.i=l[4];if(Q.fx&&i<(S.vaste?1:2)){o.castShadow=true;o.shadow.mapSize.set(1024,1024);o.shadow.bias=-.003;o.shadow.normalBias=.02;o.shadow.radius=4;o.shadow.camera.near=.12}X.g.add(o)});X.L=X.g.children.filter(o=>o.isPointLight);
   Mu=X.murs?new Murs(X.murs):null;large();reflets()}catch(e){if(!perime()){att.textContent='Ce modèle n\'a pas pu être chargé. Vérifiez la connexion, puis choisissez-le à nouveau.';console.error(e)}return}
  rep.innerHTML=S.pts.map((q,k)=>`<button data-k="${k}" aria-label="${P.esc(q.n)}"><i>${k+1}</i><span>${P.esc(q.n)}</span></button>`).join('');att.hidden=true;$('#t-cmd').hidden=false;Or.maxDistance=S.max;Or.minDistance=.25;lents=img=0;panneau()}
 else{tete();panneau()}
 cmd();taille();if(!vol&&pt==null&&!W&&!G)place(S.vue);boucle()}
export function quitte(){if(boite)ferme();actif=false;tour++;cancelAnimationFrame(raf);raf=0;if(document.pointerLockElement)document.exitPointerLock();if(boite)boite.hidden=true}
export function relit(){if(actif)panneau()}

/* ---------- caméra ---------- */
/* en écran étroit, on recule pour garder tout le modèle dans l'image */
function vue(v,ensemble){const c=V(v),t=V(v,3);if(ensemble&&Ca.aspect<1.25)c.sub(t).multiplyScalar(Math.min(1.9,(1.25/Ca.aspect)**.75)).add(t);return[c,t]}
const deEnsemble=v=>v===S.vue||v===S.vueO;
function place(v){const[c,t]=vue(v,deEnsemble(v));Ca.position.copy(c);Or.target.copy(t);Or.update();sale=true}
function vers(v){if(P.doux)return place(v);const[c,t]=vue(v,deEnsemble(v));vol={t0:performance.now(),d:1300,c0:Ca.position.clone(),t0v:Or.target.clone(),c,t};boucle()}
function ouvrir(o,bougeVue){ouvert=o;if(X.couvre)X.couvre.visible=!o;dedans(o);R.shadowMap.needsUpdate=true;if(bougeVue){pt=null;vers(o&&S.vueO||S.vue);panneau()}cmd();sale=true}
function roule(k,net){if(!X.roule)return;const a=roul,t0=performance.now();roul=k;const fin=()=>{if(X.bl){X.bl.m.setPosition(-1.62*k,.77,.27);Mu=new Murs(X.murs);if(W)W.murs=Mu}};if(P.doux||net){bouge=null;X.roule(k);fin();R.shadowMap.needsUpdate=sale=true}else bouge=t=>{const u=Math.min(1,(t-t0)/2200),e=u*u*(3-2*u);X.roule(a+(k-a)*e);R.shadowMap.needsUpdate=true;sale=true;if(u>=1){bouge=null;fin()}};cmd();boucle()}
function point(k){const q=S.pts[k];if(G)finRecit(true);ferme();pt=k;if(W){debout(q);panneau();P.montre?.();return}if(q.dans&&!ouvert&&X.couvre)ouvrir(true);if(q.ferme&&ouvert)ouvrir(false);vers(q.vue);panneau();P.montre?.()}

/* ---------- visite à pied ---------- */
function debout(q){const[x,z,y]=q.pied,p=q.mob&&X.pierre?X.pierre.position.toArray():q.p,dx=p[0]-x,dz=p[2]-z,h=(y??X.sol(x,z)+.6);W.pose(x,z,Math.atan2(-dx,-dz),h);W.tan=Math.max(-.55,Math.min(.3,Math.atan2(Math.min(p[1],W.y+4.5)-.35-(W.y+W.oeil),Math.hypot(dx,dz))));W.camera();sale=true;suit(true);boucle()}
function suit(force){/* les ombres fines suivent le visiteur */if(!ombreC||force||Math.hypot(W.x-ombreC[0],W.z-ombreC[1])>9)ombre(W.x,W.z,S.id==='tombe'?21:S.pres||(Q.lod?30:36),W.y)}
function marche(){if(!Mu||W)return;if(G)finRecit(true);if(ouvert)ouvrir(false);vol=null;pt=null;Or.enabled=false;W=new Marcheur(Ca,R.domElement,Mu,X.sol,X.lim);W.reveil=()=>boucle();W.clic=(e,pris)=>explique(e,pris);ferme();W.t0=performance.now();const v=S.visite;W.pose(v[0],v[1],v[2],X.sol(v[0],v[1])+.6);suit(true);const t=tactile();$('#t-joy').hidden=!t;const a=$('#t-aide');a.textContent=t?'Manette à gauche pour marcher. Glissez ailleurs pour regarder. Touchez un élément pour savoir ce que c\'est.':'Flèches ou Z Q S D pour marcher, Maj pour aller plus vite. Cliquez sur un élément pour savoir ce que c\'est, ailleurs pour regarder à la souris (Échap la libère).';a.hidden=false;clearTimeout(tA);tA=setTimeout(()=>{a.hidden=true},9000);boite.classList.add('pied');cmd();panneau();taille();R.domElement.focus?.();boucle()}
function sort(){if(!W)return;ferme();sur(null);pins.innerHTML='';pinE=[];$('#t-mire').hidden=true;W.fin();W=null;Or.enabled=true;boite.classList.remove('pied');$('#t-joy').hidden=$('#t-aide').hidden=$('#t-nom').hidden=true;nomPres=-1;pt=null;Ca.rotation.set(0,0,0);large();cmd();panneau();taille();place(S.vue);boucle()}
/* nom et explication du repère proche */
const dansZone=(x,y,z)=>(X.zones||[]).some(q=>!q.clair&&x>q.a[0]&&x<q.b[0]&&y>q.a[1]-.5&&y<q.b[1]&&z>q.a[2]&&z<q.b[2]);
function proche(){let b=-1,d=1e9;const ici=dansZone(W.x,W.y+1,W.z);S.pts.forEach((q,k)=>{const p=q.mob&&X.pierre?X.pierre.position.toArray():q.p,e=Math.hypot(p[0]-W.x,p[2]-W.z),dy=p[1]-W.y;if(!!q.dans!==ici)return;const m=q.pied?Math.hypot(q.pied[0]-p[0],q.pied[1]-p[2])+1.4:4;const dir=(-(p[0]-W.x)*Math.sin(W.cap)-(p[2]-W.z)*Math.cos(W.cap))/(e||1);if(k===pt&&e<m&&dir>.2){d=-1;b=k}if(e<Math.min(m,16)&&dir>.35&&dy>-2&&e/m<d){d=e/m;b=k}});if(b===nomPres)return;nomPres=b;const n=$('#t-nom');n.hidden=b<0;if(b>=0){const q=S.pts[b];n.innerHTML=`<b>${P.esc(q.n)}</b><span>${P.esc(q.t)}</span><button>${P.esc(P.refT(...q.r))}</button>`}}

/* ---------- visites guidées ---------- */
/* La caméra passe d'une étape à l'autre à hauteur d'homme. En chemin, elle regarde devant elle ; à l'arrivée, vers le sujet. On peut tourner la tête à tout moment. */
const capDe=(a,b)=>[Math.atan2(-(b.x-a.x),-(b.z-a.z)),Math.atan2(b.y-a.y,Math.hypot(b.x-a.x,b.z-a.z))],ecart=a=>Math.atan2(Math.sin(a),Math.cos(a));
function recit(k=0){if(!X||!RECITS[S.id])return;if(W)sort();ferme();sur(null);vol=null;pt=null;if(ouvert)ouvrir(false);Or.enabled=false;const d=new T.Euler().setFromQuaternion(Ca.quaternion,'YXZ');G={k:-1,cap:d.y,tan:d.x,c:null};boite.classList.add('guide');taille();etape(k);boucle()}
function finRecit(garde){if(!G)return;G=null;ferme();$('#t-rec').hidden=true;boite.classList.remove('guide');Or.enabled=true;Ca.rotation.set(0,0,0);if(X.roule&&roul<.5)roule(1);large();cmd();panneau();taille();if(!garde){place(S.vue);R.domElement.focus?.()}boucle()}
function etape(k){const E=RECITS[S.id].e,q=E[k],avant=G.k,A=q&&V(q.p);if(!q)return;ferme();const suite=k===avant+1&&avant>=0,retour=k===avant-1,par=suite?q.par||[]:retour?[...(E[avant].par||[])].reverse():[];
 const L=[Ca.position.clone(),...par.map(p=>V(p)),A],direct=P.doux||avant<0;G.k=k;G.but=capDe(A,V(q.o));/* le sujet passe au-dessus de la carte de texte */G.but[1]-=Ca.aspect<1?.2:.13;G.libre=false;
 if(direct){G.c=null;Ca.position.copy(A);[G.cap,G.tan]=G.but;Ca.rotation.set(G.tan,G.cap,0,'YXZ')}
 else{G.c=new T.CatmullRomCurve3(L,false,'centripetal');G.c.arcLengthDivisions=240;G.L=G.c.getLength();G.d=Math.max(1.3,Math.min(10,G.L/3.4));G.t=0;G.via=par.length>0||G.L>7}
 if(q.pierre!=null&&X.roule&&(roul>.5?1:0)!==q.pierre)roule(q.pierre,avant<0);ombreRecit(true);carte();sale=true;boucle()}
const ombreRecit=f=>{const p=Ca.position;if(f||!ombreC||Math.hypot(p.x-ombreC[0],p.z-ombreC[1])>9)ombre(p.x,p.z,S.id==='tombe'?21:S.pres||(Q.lod?30:36),p.y-1.6)};
function suitRecit(dt){const p=Ca.position;let vise=G.but;if(G.c){G.t=Math.min(1,G.t+dt/G.d);const u=Math.min(1,G.t*G.t*G.t*(G.t*(6*G.t-15)+10));G.c.getPointAt(u,p);if(G.via&&u<1-Math.min(.45,2.4/G.L)){w.copy(p);const q=G.c.getPointAt(Math.min(1,u+Math.min(.2,1.6/G.L)));if(q.distanceToSquared(w)>.01){vise=capDe(w,q);vise[1]=Math.max(-.6,Math.min(.4,vise[1]*.6))}}if(G.t>=1)G.c=null;ombreRecit();sale=true}
 if(!G.libre){const k=1-Math.exp(-dt*(G.c?3.4:4.2)),a=ecart(vise[0]-G.cap),b=vise[1]-G.tan;if(Math.abs(a)+Math.abs(b)>.0008){G.cap+=a*k;G.tan+=b*k;sale=true}}
 Ca.rotation.set(G.tan,G.cap,0,'YXZ')}
function carte(){const e=P.esc,Z=RECITS[S.id],q=Z.e[G.k],n=Z.e.length,c=$('#t-rec'),fin=G.k===n-1;c.hidden=false;
 c.innerHTML=`<div class="hd"><span>${e(Z.n)}. Étape ${G.k+1} sur ${n}</span><button data-s="fin" aria-label="Quitter la visite guidée">Quitter</button></div><div class="tx" tabindex="0" aria-live="polite"><h3>${e(q.n)}</h3><p>${e(q.t)}</p><div id="t-rv"></div></div><div class="nav"><button data-s="-1" ${G.k?'':'disabled'}>Précédent</button><i aria-hidden="true">${Z.e.map((_,i)=>`<b${i<=G.k?' class="v"':''}></b>`).join('')}</i><button data-s="${fin?'fin':'1'}" class="t-fort">${fin?'Terminer':'Suivant'}</button></div>`;
 c.querySelector('.nav .t-fort').focus({preventScroll:true});const[b,ch,a,z]=q.r,L=[];for(let i=a;i<=z;i++)L.push(P.dit(P.glob(b,ch,i)));const g=G,k=G.k,ici=()=>G===g&&g.k===k&&$('#t-rv');
 Promise.all(L).then(t=>{const v=ici();if(v)v.innerHTML=`<p class="rf">${e(P.refT(...q.r))}</p>`+t.map((x,i)=>`<p class="v"><span class="nv">${a+i+1}</span>${e(P.brut(x.t))}</p>`).join('')}).catch(()=>{const v=ici();if(v)v.innerHTML='<p>Le texte n\'a pas pu être chargé.</p>'})}
function brancheRecit(){const c=R.domElement;let d=null;$('#t-rec').addEventListener('click',e=>{const s=e.target.closest('button')?.dataset.s;if(!s||!G)return;s==='fin'?finRecit():etape(G.k+ +s)});
 c.addEventListener('pointerdown',e=>{if(!G)return;d=[e.clientX,e.clientY];c.setPointerCapture?.(e.pointerId)});
 c.addEventListener('pointermove',e=>{if(!G||!d)return;const f=e.pointerType==='touch'?-.0052:.0038,x=e.clientX-d[0],y=e.clientY-d[1];if(!G.libre&&Math.hypot(x,y)<5)return;d=[e.clientX,e.clientY];G.libre=true;G.cap-=x*f;G.tan=Math.max(-1.35,Math.min(1.35,G.tan-y*f));sale=true;boucle()});for(const n of['pointerup','pointercancel'])c.addEventListener(n,()=>{d=null});
 addEventListener('keydown',e=>{if(!G||!actif||e.ctrlKey||e.metaKey||e.altKey||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;const s=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0,k=G.k+s;if(s&&k>=0&&k<RECITS[S.id].e.length){e.preventDefault();etape(k)}})}

/* ---------- explications au clic ---------- */
let SR=null,SM=null,ex=null,exP=null,exD=0,pins=null,pinE=[],tP=0,tS=0,surE=null;const px4=new Uint8Array(4),avant=new T.Vector3,rayon=new T.Vector3;
/* point du décor visible en (x, y), en pixels de l'image : une image d'un seul pixel où la couleur code la distance */
function touche(x,y){const L=boite.clientWidth,H=boite.clientHeight;if(!X||!L||!H)return null;if(!SR){SR=new T.WebGLRenderTarget(1,1);SM=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:'varying float d;\n#include <common>\nvoid main(){\n#include <begin_vertex>\n#include <project_vertex>\nd=-mvPosition.z;}',fragmentShader:'varying float d;void main(){vec4 e=fract(clamp(d/2048.,0.,.999999)*vec4(1.,255.,65025.,16581375.));e-=e.yzww*vec4(1./255.,1./255.,1./255.,0.);gl_FragColor=e;}'})}
 const c=R.getClearColor(new T.Color).clone(),a=R.getClearAlpha(),n=R.shadowMap.needsUpdate;R.shadowMap.needsUpdate=false;Dome.visible=false;Sc.overrideMaterial=SM;Ca.updateMatrixWorld();Ca.setViewOffset(L,H,x-.5,y-.5,1,1);R.setRenderTarget(SR);R.setClearColor(0,0);R.clear();R.render(Sc,Ca);R.readRenderTargetPixels(SR,0,0,1,1,px4);R.setRenderTarget(null);R.setClearColor(c,a);Ca.clearViewOffset();Sc.overrideMaterial=null;Dome.visible=true;R.shadowMap.needsUpdate=n;
 const d=2048*(px4[0]/255+px4[1]/65025+px4[2]/16581375+px4[3]/4228250625);if(d<.02)return null;rayon.set(x/L*2-1,1-y/H*2,.5).unproject(Ca).sub(Ca.position);Ca.getWorldDirection(avant);return rayon.multiplyScalar(d/rayon.dot(avant)).add(Ca.position).clone()}
const M0=.05,contient=(b,p,m=M0)=>p.x>b[0]-m&&p.y>b[1]-m&&p.z>b[2]-m&&p.x<b[3]+m&&p.y<b[4]+m&&p.z<b[5]+m;
/* la plus petite boîte qui contient le point */
function trouve(p){if(!p)return null;let r=null,v=1e12;for(const e of DETAILS[S.id]||[])for(const b of e.b){const k=(b[3]-b[0])*(b[4]-b[1])*(b[5]-b[2]);if(k<v&&contient(b,p)){v=k;r=e}}return r}
function ou(e){if(!e)return[boite.clientWidth/2,boite.clientHeight/2];const b=boite.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]}
/* vrai si le clic a servi. À pied, un clic de souris sur un simple mur ou sur le sol prend la souris, comme avant */
function explique(e,pris){if(!DETAILS[S.id])return false;const p=touche(...ou(pris?null:e)),q=trouve(p),souris=e.pointerType==='mouse';if(!q||q.g&&W&&souris&&!pris){const o=!!ex;ferme();return o||!W||!souris||pris}montre(q,p);return true}
function montre(q,p){ex=q;exP=p.clone();exD=p.distanceTo(Ca.position);const e=P.esc,c=$('#t-exp');c.innerHTML=`<button id="t-fer" aria-label="Fermer l'explication">×</button><h3>${e(q.n)}</h3><p>${e(q.q)}</p><h4>À quoi ça sert</h4><p>${e(q.u)}</p>${q.r?`<div id="t-ev"></div><button data-lire="${P.glob(q.r[0],q.r[1],q.r[2])}">Lire ${e(P.refT(...q.r))}</button>`:''}${q.s?`<p class="src">${e(q.s)}</p>`:''}`;c.hidden=false;c.scrollTop=0;boite.classList.add('exp');sur(null);if(!q.r)return;
 const[b,ch,a,z]=q.r,l=[];const fin=z-a>3?a+2:z;for(let i=a;i<=fin;i++)l.push(P.dit(P.glob(b,ch,i)));Promise.all(l).then(t=>{const v=ex===q&&$('#t-ev');if(v)v.innerHTML=t.map((x,i)=>`<p class="v"><span class="nv">${a+i+1}</span>${e(P.brut(x.t))}</p>`).join('')}).catch(()=>0)}
function ferme(){if(!ex)return;ex=null;$('#t-exp').hidden=true;boite.classList.remove('exp')}
/* l'explication se ferme quand on s'éloigne */
function loin(){if(ex&&exP.distanceTo(Ca.position)>Math.max(9,exD+7))ferme()}
/* nom de ce que l'on vise, à la souris */
function sur(q,x,y){const n=$('#t-sur');if(!n)return;if(!q){n.hidden=true;surE=null;R.domElement.style.cursor='';return}if(q!==surE){n.textContent=q.n;surE=q}n.hidden=false;n.style.transform=`translate(${Math.min(x+16,boite.clientWidth-n.offsetWidth-8).toFixed(0)}px,${(y+18).toFixed(0)}px)`;R.domElement.style.cursor='pointer'}
function survole(e,t){if(t-tS<140||vol||!DETAILS[S?.id])return;tS=t;const[x,y]=ou(e),q=trouve(touche(x,y));sur(q&&q!==ex&&!q.g?q:null,x,y)}
function brancheExp(){const c=R.domElement;pins=$('#t-pin');let d=null;c.addEventListener('pointerdown',e=>{d=[e.clientX,e.clientY,0];sur(null)});
 c.addEventListener('pointermove',e=>{if(d){d[2]=Math.max(d[2],Math.hypot(e.clientX-d[0],e.clientY-d[1]));return}if(e.pointerType==='mouse'&&!e.buttons&&X&&actif&&document.pointerLockElement!==c)survole(e,performance.now())});
 c.addEventListener('pointerup',e=>{const q=d;d=null;if(q&&q[2]<6&&!W&&X&&!e.button)explique(e,false)});c.addEventListener('pointercancel',()=>{d=null});c.addEventListener('pointerleave',()=>sur(null));
 document.addEventListener('pointerlockchange',()=>{const o=document.pointerLockElement===c;$('#t-mire').hidden=!o;sur(null)});
 $('#t-exp').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='t-fer'){ferme();c.focus?.()}else if(b.dataset.lire)P.lire(+b.dataset.lire)});
 pins.addEventListener('click',e=>{const b=e.target.closest('button'),q=b&&pinE.find(q=>q.el===b);if(q)montre(q.e,new T.Vector3(...q.p))})}
/* pastilles des éléments proches, à pied : six au plus, jamais à travers un mur */
function libre(p,b){const c=Ca.position,n=Math.ceil(Math.hypot(p[0]-c.x,p[1]-c.y,p[2]-c.z)/.3);for(let i=2;i<n;i++){const u=i/n;rayon.set(c.x+(p[0]-c.x)*u,c.y+(p[1]-c.y)*u,c.z+(p[2]-c.z)*u);if(contient(b,rayon,.4))return true;for(const o of Mu.pres(rayon.x,rayon.z)){if(rayon.y<o.bas||rayon.y>o.haut)continue;avant.copy(rayon).applyMatrix4(o.i);if(Math.abs(avant.x)<o.x&&Math.abs(avant.y)<o.y&&Math.abs(avant.z)<o.z)return false}}return true}
/* points d'ancrage : calculés une fois par élément, ils ne dépendent pas du visiteur. Au-dessus d'un petit objet, à 1,50 m sur un grand, tous les 14 m sur un mur */
const ANCRES=new WeakMap;
function ancres(e){let A=ANCRES.get(e);if(A)return A;A=[];if(e.i)for(const p of e.i)A.push({p,b:e.b.find(b=>contient(b,rayon.set(...p),.5))||[...p,...p]});else for(const b of e.b){const h=b[4]-b[1],y=h<2?b[4]:b[1]+1.5,n=l=>l>16?Math.ceil(l/14):1,nx=n(b[3]-b[0]),nz=n(b[5]-b[2]);for(let i=0;i<nx;i++)for(let k=0;k<nz;k++)A.push({p:[b[0]+(b[3]-b[0])*(i+.5)/nx,y,b[2]+(b[5]-b[2])*(k+.5)/nz],b})}ANCRES.set(e,A);return A}
/* choix des pastilles, quatre fois par seconde : une pastille affichée garde son point tant qu'il reste visible */
function pastilles(t){const D=DETAILS[S.id];if(!D||t-tP<250)return;tP=t;const c=Ca.position,A=[];Ca.updateMatrixWorld();
 for(const e of D){if(e.g&&!e.i)continue;const o=pinE.find(q=>q.e===e),L=[];for(const a of ancres(e)){const p=a.p,d=Math.hypot(p[0]-c.x,p[1]-c.y,p[2]-c.z),tenu=o&&o.p===p;if(d<.6||d>(tenu?16:14))continue;w.set(...p).project(Ca);const m=tenu?1.1:.97;if(w.z>=1||Math.abs(w.x)>m||Math.abs(w.y)>m)continue;L.push([tenu?-1:d,a,d])}L.sort((a,b)=>a[0]-b[0]);
  let m=null;for(let k=0;k<L.length&&k<3&&!m;k++)if(libre(L[k][1].p,L[k][1].b))m=L[k];if(m)A.push({e,p:m[1].p,b:m[1].b,d:m[2]-(o?2:0),rate:0});else if(o&&++o.rate<2)A.push(o)}
 A.sort((a,b)=>a.d-b.d);A.length=Math.min(6,A.length);for(const q of A){const o=pinE.find(x=>x.e===q.e);if(o){q.el=o.el;continue}const b=q.el=document.createElement('button');b.textContent='?';b.title=q.e.n;b.setAttribute('aria-label','Expliquer : '+q.e.n);pins.append(b)}
 for(const o of pinE)if(!A.some(q=>q.el===o.el))o.el.remove();pinE=A;placePins()}
/* après chaque image, avec la caméra qui vient de la dessiner */
function placePins(){const L=boite.clientWidth,H=boite.clientHeight;for(const q of pinE){w.set(...q.p).project(Ca);const x=(w.x*.5+.5)*L,y=(.5-w.y*.5)*H,e=q.el;e.hidden=w.z>=1||x<12||x>L-12||y<12||y>H-60;e.setAttribute('aria-pressed',q.e===ex);e.style.transform=`translate(${x.toFixed(2)}px,${y.toFixed(2)}px)`}}

/* ---------- image ---------- */
const w=new T.Vector3;
/* grands lieux : formes légères au loin, plan proche reculé en vue d'ensemble */
function recul(){const p=Ca.position;for(const e of X.etages||[]){const v=Math.hypot(p.x-e.x,p.z-e.z)+Math.max(0,p.y-20)<e.d;if(v!==e.v){e.v=v;for(const o of e.A)o.visible=v;for(const o of e.B)o.visible=!v}}const n=!S.vaste?.08:W||G?.14:Math.min(2,Math.max(.1,p.distanceTo(Or.target)*.006));if(Math.abs(n/Ca.near-1)>.2){Ca.near=n;Ca.updateProjectionMatrix()}}
function dessine(){if(!X||!actif)return;recul();Co?Co.render():R.render(Sc,Ca);if(W)placePins();const L=boite.clientWidth,H=boite.clientHeight,b=rep.children,pl=[];for(let k=0;k<b.length;k++){const q=S.pts[k],e=b[k];let ok=noms&&!W&&!G;if(ok){if(q.mob&&X.pierre){w.copy(X.pierre.position);w.y+=1.03}else w.set(...q.p);w.project(Ca)}const x=(w.x*.5+.5)*L,y=(.5-w.y*.5)*H;ok=ok&&w.z<1&&x>14&&x<L-14&&y>14&&y<H-60&&!(q.dans&&!ouvert)&&!(q.ferme&&ouvert);e.hidden=!ok;if(ok){e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;e.classList.toggle('g',x>L*.62);e.setAttribute('aria-pressed',pt===k);pl.push([k===pt?-1:w.z,e,x,y,x>L*.62])}}/* noms qui se chevauchent : seul le plus proche garde le sien */
 const pris=pl.map(p=>[p[2]-14,p[3]-14,p[2]+14,p[3]+14]);pl.sort((a,b)=>a[0]-b[0]).forEach(([,e,x,y,g])=>{const n=e._l??=e.lastChild.offsetWidth||0,q=g?[x-20-n,y-13,x-16,y+13]:[x+16,y-13,x+20+n,y+13],ko=pris.some(p=>q[0]<p[2]&&q[2]>p[0]&&q[1]<p[3]&&q[3]>p[1]);e.classList.toggle('m',ko);if(!ko)pris.push(q)});sale=false}
/* l'œil s'habitue à la pénombre des intérieurs */
function pupille(dt){let e=expo;if(!ouvert)for(const z of X.zones||[]){const p=Ca.position;if(p.x>z.a[0]&&p.x<z.b[0]&&p.y>z.a[1]&&p.y<z.b[1]&&p.z>z.a[2]&&p.z<z.b[2])e*=z.e}const d=e-R.toneMappingExposure;if(Math.abs(d)>.004){R.toneMappingExposure+=d*(1-Math.exp(-dt*2.6));sale=true}}
/* si l'appareil peine, on baisse la finesse de l'image, puis le niveau de détail */
function surveille(dt){if(document.hidden||dt>.5)return;img++;if(img<12)return;lents=lents*.94+dt*.06;if(img<70)return;if(lents>.042){img=0;lents=.02;if(px>.8){px=Math.max(.75,px*.8);taille()}else if(choix==='auto'&&Q.id!=='leger'){const o=Object.keys(NIVEAUX);change(o[o.indexOf(Q.id)-1])}}}
function boucle(){if(raf||!actif)return;dernier=0;const f=t=>{raf=0;if(!actif)return;raf=requestAnimationFrame(f);if(!X)return;const dt=dernier?Math.min(.1,(t-dernier)/1000):.016,brut=dernier?(t-dernier)/1000:0;dernier=t;
  if(W){if(W.rot)W.regarde(-W.rot*dt*1.7,0);if(W.avance(dt)){sale=true;suit();loin();if(!$('#t-aide').hidden&&t-W.t0>3500)$('#t-aide').hidden=true}proche();}
  else if(G)suitRecit(dt);
  else{if(vol){const u=Math.min(1,(t-vol.t0)/vol.d),e=u<0?0:u*u*u*(u*(6*u-15)+10);Ca.position.lerpVectors(vol.c0,vol.c,e);Or.target.lerpVectors(vol.t0v,vol.t,e);if(u>=1)vol=null;sale=true}Or.update();if(Ca.position.y<.35&&S.ciel!=='montagne'&&S.id!=='tombe'){Ca.position.y=.35;sale=true}}
  bouge?.(t);pupille(dt);const vite=sale;/* flammes et eau : animées en continu, à cadence réduite quand rien d'autre ne bouge */if(Feux&&!P.doux&&(sale||t-taches>(Q.id==='leger'?90:33))){taches=t;TEMPS.value=t/1000%1000;X.L.forEach((l,i)=>{l.intensity=l.userData.i*(1+.05*Math.sin(t*.011+i*2)+.04*Math.sin(t*.023+i))});sale=true}
  if(sale)dessine();if(W)pastilles(t);if(W&&document.pointerLockElement===R.domElement&&vite)survole(null,t);if(vite&&brut)surveille(brut)};raf=requestAnimationFrame(f)}

/* ---------- textes ---------- */
function cmd(){const B=(a,t,p,c)=>`<button data-a="${a}"${c?` class="${c}"`:''}${p==null?'':` aria-pressed="${p}"`}>${t}</button>`;$('#t-cmd').innerHTML=(!W&&RECITS[S.id]?B('recit','Suivre le récit',null,'t-fort'):'')+(S.visite?B('pied',W?'Quitter la visite':'Visiter à pied',null,W||RECITS[S.id]?'':'t-fort'):'')+(W?'':B('vue','Vue d\'ensemble')+(S.ouvre?B('ouvre',S.ouvre[ouvert?1:0],ouvert):''))+(S.roule?B('roule',S.roule[roul>.5?0:1]):'')+(W?'':B('noms','Repères',noms)+`<label id="t-dl">Détail <select id="t-det"><option value="auto" ${choix==='auto'?'selected':''}>Auto (${NIVEAUX[Q.id].n.toLowerCase()})</option>${Object.entries(NIVEAUX).map(([k,v])=>`<option value="${k}" ${choix===k?'selected':''}>${v.n}</option>`).join('')}</select></label>`)}
function tete(){$('#tete').innerHTML=`<div class="rang"><select id="s3" aria-label="Choisir un modèle en 3D">${['Lieux','Objets'].map(g=>`<optgroup label="${g}">${SCENES.filter(s=>s.g===g).map(s=>`<option value="${s.id}" ${s===S?'selected':''}>${P.esc(s.n)}</option>`).join('')}</optgroup>`).join('')}</select></div><h2 style="margin-top:10px">${P.esc(S.n)}</h2><p class="note">${P.esc(S.s)}</p>`}
async function versets(q,k){const el=()=>pt===k&&$('#t-vs');const[b,c,a,z]=q.r,L=[];try{for(let i=a;i<=z;i++)L.push(P.dit(P.glob(b,c,i)));const T0=await Promise.all(L);if(!el())return;el().innerHTML=T0.map((x,i)=>`<p class="v"><span class="nv">${a+i+1}</span>${P.esc(P.brut(x.t))}</p>`).join('')}catch(e){if(el())el().innerHTML='<p class="note">Le texte n\'a pas pu être chargé.</p>'}}
function panneau(){const e=P.esc,y=$('#corps').scrollTop,L=SCENES.filter(s=>s!==S),aide=W?'Vous visitez à pied. Touchez un nom de la liste pour vous y rendre directement.'+(DETAILS[S.id]?' Touchez un élément du décor pour savoir ce que c\'est et à quoi il sert.':''):'Glissez pour tourner, molette ou deux doigts pour zoomer. Touchez un repère pour vous en approcher.'+(DETAILS[S.id]?' Touchez aussi un élément du décor : son nom et son usage s\'affichent.':'')+(S.visite?' Pour y entrer, choisissez « Visiter à pied ».':'');
 $('#corps').innerHTML=`<p>${e(S.t)}</p>${RECITS[S.id]?`<button class="t-rb" data-r3><b>Suivre le récit</b><span>${e(RECITS[S.id].n)}, ${e(RECITS[S.id].r)}. ${RECITS[S.id].e.length} étapes</span></button>`:''}<p class="note">${aide}</p><h3>À voir</h3><ol class="t-pts">${S.pts.map((q,k)=>`<li><button data-p3="${k}" aria-expanded="${pt===k}"><i>${k+1}</i>${e(q.n)}</button>${pt===k?`<div><p>${e(q.t)}</p><div id="t-vs"><p class="note">Chargement du texte…</p></div><button class="bt" data-g="${P.glob(q.r[0],q.r[1],q.r[2])}">Lire ${e(P.refT(...q.r))}</button></div>`:''}</li>`).join('')}</ol>
 <h3>Dimensions</h3><table class="t-dim">${S.d.map(r=>`<tr><th scope="row">${e(r[0])}</th><td>${e(r[1])}</td><td>${e(r[2])}</td></tr>`).join('')}</table><p class="note">Une coudée est comptée à 45 cm. Une coudée plus longue, d'environ 52 cm, a aussi existé. Les personnages mesurent de 1,55 à 1,70 m.</p>
 <h3>Ce que l'on sait</h3><p>${e(S.sait)}</p><h3>Ce qui est supposé dans ce modèle</h3><p>${e(S.sup)}</p><h3>Sources</h3><ul>${S.src.map(x=>`<li><a href="${e(x[1])}">${e(x[0])}</a></li>`).join('')}</ul><p class="note">Modèle dessiné pour cet atlas d'après le texte biblique, sans relecture par un spécialiste. Visages, vêtements et décors sont imaginés. Matières, ciels et quelques objets numérisés : Poly Haven et ambientCG (CC0). Affichage : three.js (licence MIT).</p>
 <h3>Autres modèles</h3><div class="puces">${L.map(s=>`<button data-t3="${s.id}">${e(s.n)}</button>`).join('')}</div>`;
 $('#corps').scrollTop=y;if(pt!=null){versets(S.pts[pt],pt);const b=$(`[data-p3="${pt}"]`),c=$('#corps');if(b){const d=b.getBoundingClientRect().top-c.getBoundingClientRect().top;if(d<0||d>c.clientHeight*.45)c.scrollTop+=d-8}}}
/* pour les contrôles : état lu par les essais */
export const etat=()=>({niveau:Q.id,px,lents,scene:S?.id,pret:!!X,pied:W&&{x:W.x,y:W.y,z:W.z,oeil:W.oeil},tri:R?.info.render.triangles,appels:R?.info.render.calls});
export const essai={recit,etape,finRecit,suitRecit,get G(){return G},touche,trouve,montre,ferme,get ex(){return ex},get pinE(){return pinE},get W(){return W},get R(){return R},get X(){return X},get Ca(){return Ca},get Or(){return Or},pas:dt=>W.avance(dt),dessine,marche,sort,point,ouvrir,change,temps(){const g=R.getContext(),b=new Uint8Array(4),t=performance.now();for(let i=0;i<10;i++){dessine();g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,b)}return(performance.now()-t)/10}};
