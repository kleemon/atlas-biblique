/* Mode 3D : affichage, caméra, repères et panneau de texte. app-2.js le charge au premier passage dans le mode et lui prête ses outils (P). */
import{OrbitControls}from'../lib/three/three.min.js';
import{T}from'./outils.js';
import{SCENES}from'./scenes.js';
const CIEL={ /* soleil [x,y,z], couleur, force ; ciel haut, horizon, sol ; lumière ambiante ; brume ; exposition */
 desert:{s:[-.35,.75,.62],c:0xffe2b8,f:3.6,h:0x3f78b8,b:0xe6d6ba,g:0xb08d62,a:.75,br:[180,1100],e:.92,n:.25},
 jour:{s:[.55,.8,.7],c:0xfff0d8,f:3.4,h:0x3a74b6,b:0xcfdde6,g:0x9a8c6c,a:.8,br:[220,1300],e:.95,n:.5},
 jourO:{s:[.5,.8,.6],c:0xfff0d8,f:3.2,h:0x3a74b6,b:0xd9e2e4,g:0x9a8c6c,a:.8,e:.95,n:.5,o:1},
 montagne:{s:[.5,.5,.72],c:0xffe6c6,f:3.5,h:0x3b6ea6,b:0xdfe3e2,g:0x64767a,a:.75,br:[350,2300],e:.95,n:.5},
 aube:{s:[-.62,.42,.66],c:0xffc88e,f:3.7,h:0x5583b4,b:0xf6d3ae,g:0x8d7c5c,a:.65,br:[60,420],e:.95,n:.6},
 salle:{s:[.5,.85,.65],c:0xffe6c0,f:3.6,h:0x2b2c33,b:0x75624b,g:0x5c4c3a,a:.6,e:1,n:0,o:1}};
let P,E3=null,R,Sc,Ca,Or,Dome,Env,Soleil,Amb,boite,rep,S=null,X=null,ouvert=false,noms=true,pt=null,raf=0,vol=null,bouge=null,sale=true,actif=false,tour=0,roul=1;
const $=s=>document.querySelector(s),V=(a,i=0)=>new T.Vector3(a[i],a[i+1],a[i+2]);
export const liste=SCENES.map(s=>({id:s.id,slug:s.slug,n:s.n}));

function installe(){
 boite=document.createElement('div');boite.id='trois';boite.innerHTML='<div id="t-rep"></div><p id="t-att" role="status">Construction du modèle…</p><div id="t-cmd"></div>';$('#carte').append(boite);rep=$('#t-rep');
 try{R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})}catch(e){boite.remove();throw Error('webgl')}
 R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.toneMapping=T.ACESFilmicToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;boite.prepend(R.domElement);R.domElement.setAttribute('aria-label','Modèle en 3D. Glissez pour tourner, molette ou deux doigts pour zoomer.');R.domElement.setAttribute('role','img');
 R.domElement.addEventListener('webglcontextrestored',()=>{sale=true;R.shadowMap.needsUpdate=true});
 Sc=new T.Scene;Ca=new T.PerspectiveCamera(42,1,.08,5000);Or=new OrbitControls(Ca,R.domElement);Or.enableDamping=!P.doux;Or.dampingFactor=.09;Or.zoomSpeed=.8;Or.screenSpacePanning=true;Or.addEventListener('change',()=>{sale=true});Or.addEventListener('start',()=>{vol=null});
 /* ciel dessiné par le calcul : dégradé, halo du soleil, nuages légers */
 Dome=new T.Mesh(new T.SphereGeometry(4000,48,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{h:{value:new T.Color},b:{value:new T.Color},g:{value:new T.Color},c:{value:new T.Color},s:{value:new T.Vector3},n:{value:0}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 d;uniform vec3 h,b,g,c,s;uniform float n;float k(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float v(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(k(i),k(i+vec2(1,0)),f.x),mix(k(i+vec2(0,1)),k(i+vec2(1,1)),f.x),f.y);}
  float w(vec2 p){float t=0.,a=.5;for(int i=0;i<6;i++){t+=a*v(p);p=p*2.03+7.1;a*=.5;}return t;}
  void main(){vec3 r=normalize(d);float y=r.y;vec3 o=mix(b,h,pow(clamp(y*1.25,0.,1.),.55));float q=max(dot(r,s),0.);o+=c*(pow(q,900.)*3.+pow(q,24.)*.16+pow(q,5.)*.08);if(y>.01&&n>0.){vec2 p=r.xz/(y+.18)*1.5;float m=smoothstep(.52,.8,w(p+w(p*.7)*.8))*smoothstep(.05,.4,y)*n;o=mix(o,mix(vec3(1.),c,.2)*1.75,m*.75);}o=mix(o,g,smoothstep(0.,-.06,y));gl_FragColor=vec4(o,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`}));Dome.frustumCulled=false;
 Soleil=new T.DirectionalLight(0xffffff,3);Soleil.castShadow=true;const m=Math.min(innerWidth,innerHeight)<600?2048:4096;Soleil.shadow.mapSize.set(m,m);Soleil.shadow.bias=-.0004;Amb=new T.HemisphereLight(0xffffff,0x888888,.5);Sc.add(Dome,Soleil,Soleil.target,Amb);
 new ResizeObserver(taille).observe(boite);
 $('#t-cmd').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;if(a==='vue'){pt=null;vers(ouvert&&S.vueO||S.vue);panneau()}if(a==='ouvre')ouvrir(!ouvert,true);if(a==='noms'){noms=!noms;cmd();sale=true}if(a==='roule')roule(roul>.5?0:1)});
 rep.addEventListener('click',e=>{const b=e.target.closest('button');if(b)point(+b.dataset.k)});
 /* le panneau reçoit ses clics ici : les attributs data-t3 et data-p3 sont propres au mode 3D */
 $('#corps').addEventListener('click',e=>{if(!actif)return;const b=e.target.closest('button');if(!b)return;if(b.dataset.p3!=null)point(+b.dataset.p3);else if(b.dataset.t3)P.va(b.dataset.t3)});
 $('#tete').addEventListener('change',e=>{if(actif&&e.target.id==='s3')P.va(e.target.value)})}

function taille(){if(!R||!actif)return;const w=boite.clientWidth,h=boite.clientHeight;if(!w||!h)return;R.setSize(w,h,false);Ca.aspect=w/h;Ca.fov=w<h?56:42;Ca.updateProjectionMatrix();sale=true;dessine()}
function lumiere(){const c=CIEL[S.ciel],u=Dome.material.uniforms;u.h.value.set(c.h);u.b.value.set(c.b);u.g.value.set(c.g);u.c.value.set(c.c);u.n.value=c.n;u.s.value.copy(V(c.s).normalize());R.toneMappingExposure=c.e;Sc.fog=c.br?new T.Fog(c.b,...c.br):null;
 const tm=R.toneMapping;R.toneMapping=0;const pm=new T.PMREMGenerator(R),s=new T.Scene,d=Dome.clone();if(c.o){/* objets : de grandes sources claires et sombres, pour que l'or ait de quoi briller */for(const[x,y,z,w,h,k]of[[6,6,3,5,5,9],[-7,4,2,3,7,4],[0,9,-2,8,4,5],[2,3,-8,9,4,1.6],[-1,2.5,9,8,3.5,6]]){const q=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(1,.88,.7).multiplyScalar(k),side:T.DoubleSide}));q.position.set(x,y,z);q.lookAt(0,0,0);s.add(q)}}const h0=u.h.value.clone();u.h.value.lerp(new T.Color(1,.93,.8),.6);s.add(d);Env?.dispose();Env=pm.fromScene(s,.02,.1,6000);u.h.value.copy(h0);pm.dispose();s.traverse(o=>{if(o.isMesh&&o!==d){o.geometry.dispose();o.material.dispose()}});R.toneMapping=tm;Sc.environment=Env.texture;Sc.environmentIntensity=c.a;
 Soleil.color.set(c.c);Soleil.intensity=c.f;Amb.color.set(c.h).lerp(new T.Color(1,1,1),.6);Amb.groundColor.set(c.g);Amb.intensity=c.a*.45;
 const r={'arche-de-noe':95,'temple-de-salomon':56,tabernacle:36,tombe:21}[S.id]||(S.max*.42),q=S.id==='temple-de-salomon'?V([14,0,0]):V([0,0,S.id==='tombe'?3:0]),o=Soleil.shadow.camera;o.left=o.bottom=-r;o.right=o.top=r;o.near=1;o.far=r*6;o.updateProjectionMatrix();Soleil.target.position.copy(q);Soleil.position.copy(q).addScaledVector(V(c.s).normalize(),r*3);Soleil.shadow.normalBias=r*.0012}
function vide(){if(!X)return;Sc.remove(X.g);X.g.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(!o.material.userData.garde)o.material.dispose()}if(o.isLight)o.dispose()});X=null}

/* ---------- entrée, sortie ---------- */
export async function entre(p,id){
 P=p;const n=++tour;actif=true;if(!R)installe();boite.hidden=false;const s=SCENES.find(x=>x.id===id)||SCENES[0];
 if(S!==s||!X){const neuf=S!==s;S=s;pt=null;ouvert=false;roul=1;bouge=vol=null;vide();rep.innerHTML='';$('#t-cmd').hidden=true;$('#t-att').hidden=false;$('#t-att').textContent='Construction du modèle…';tete();panneau();$('#corps').scrollTop=0;
  R.setRenderTarget(null);R.setClearColor(0x17323c,1);R.clear();await new Promise(r=>setTimeout(r,40));if(n!==tour||!actif)return;
  lumiere();X=S.fait();Sc.add(X.g);for(const l of X.lampes||[]){const o=new T.PointLight(l[3],l[4],l[5]*1.6,1.6);o.position.set(l[0],l[1],l[2]);X.g.add(o)}
  rep.innerHTML=S.pts.map((q,k)=>`<button data-k="${k}" aria-label="${P.esc(q.n)}"><i>${k+1}</i><span>${P.esc(q.n)}</span></button>`).join('');$('#t-att').hidden=true;$('#t-cmd').hidden=false;Or.maxDistance=S.max;Or.minDistance=.25;R.shadowMap.needsUpdate=true}
 else{tete();panneau()}
 cmd();taille();if(!vol&&pt==null)place(S.vue);boucle()}
export function quitte(){actif=false;tour++;cancelAnimationFrame(raf);raf=0;if(boite)boite.hidden=true}
export function relit(){if(actif)panneau()}

/* ---------- caméra ---------- */
/* en écran étroit, on recule pour garder tout le modèle dans l'image */
function vue(v,ensemble){const c=V(v),t=V(v,3);if(ensemble&&Ca.aspect<1.25)c.sub(t).multiplyScalar(Math.min(1.9,(1.25/Ca.aspect)**.75)).add(t);return[c,t]}
const deEnsemble=v=>v===S.vue||v===S.vueO;
function place(v){const[c,t]=vue(v,deEnsemble(v));Ca.position.copy(c);Or.target.copy(t);Or.update();sale=true}
function vers(v){if(P.doux)return place(v);const[c,t]=vue(v,deEnsemble(v));vol={t0:performance.now(),d:1300,c0:Ca.position.clone(),t0v:Or.target.clone(),c,t};boucle()}
function ouvrir(o,bougeVue){ouvert=o;if(X.couvre)X.couvre.visible=!o;R.shadowMap.needsUpdate=true;if(bougeVue){pt=null;vers(o&&S.vueO||S.vue);panneau()}cmd();sale=true}
function roule(k){if(!X.roule)return;const a=roul,t0=performance.now();roul=k;if(P.doux){X.roule(k);R.shadowMap.needsUpdate=sale=true}else bouge=t=>{const u=Math.min(1,(t-t0)/2200),e=u*u*(3-2*u);X.roule(a+(k-a)*e);R.shadowMap.needsUpdate=true;sale=true;if(u>=1)bouge=null};cmd();boucle()}
function point(k){const q=S.pts[k];pt=k;if(q.dans&&!ouvert&&X.couvre)ouvrir(true);if(q.ferme&&ouvert)ouvrir(false);vers(q.vue);panneau();P.montre?.()}
const w=new T.Vector3;
function dessine(){if(!X||!actif)return;R.render(Sc,Ca);const L=boite.clientWidth,H=boite.clientHeight,b=rep.children,pl=[];for(let k=0;k<b.length;k++){const q=S.pts[k],e=b[k];if(q.mob&&X.pierre){w.copy(X.pierre.position);w.y+=1.03}else w.set(...q.p);w.project(Ca);const x=(w.x*.5+.5)*L,y=(.5-w.y*.5)*H,ok=noms&&w.z<1&&x>14&&x<L-14&&y>14&&y<H-60&&!(q.dans&&!ouvert)&&!(q.ferme&&ouvert);e.hidden=!ok;if(ok){e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;e.classList.toggle('g',x>L*.62);e.setAttribute('aria-pressed',pt===k);pl.push([k===pt?-1:w.z,e,x,y,x>L*.62])}}/* noms qui se chevauchent : seul le plus proche garde le sien */
 const pris=pl.map(p=>[p[2]-14,p[3]-14,p[2]+14,p[3]+14]);pl.sort((a,b)=>a[0]-b[0]).forEach(([,e,x,y,g])=>{const n=e._l??=e.lastChild.offsetWidth||0,q=g?[x-20-n,y-13,x-16,y+13]:[x+16,y-13,x+20+n,y+13],ko=pris.some(p=>q[0]<p[2]&&q[2]>p[0]&&q[1]<p[3]&&q[3]>p[1]);e.classList.toggle('m',ko);if(!ko)pris.push(q)});sale=false}
function boucle(){if(raf||!actif)return;const f=t=>{raf=0;if(!actif)return;if(vol){const u=Math.min(1,(t-vol.t0)/vol.d),e=u<0?0:u*u*u*(u*(6*u-15)+10);Ca.position.lerpVectors(vol.c0,vol.c,e);Or.target.lerpVectors(vol.t0v,vol.t,e);if(u>=1)vol=null;sale=true}bouge?.(t);Or.update();if(Ca.position.y<.35&&S.ciel!=='montagne'&&S.id!=='tombe'){Ca.position.y=.35;sale=true}if(sale)dessine();raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}

/* ---------- textes ---------- */
function cmd(){const B=(a,t,p)=>`<button data-a="${a}"${p==null?'':` aria-pressed="${p}"`}>${t}</button>`;$('#t-cmd').innerHTML=B('vue','Vue d\'ensemble')+(S.ouvre?B('ouvre',S.ouvre[ouvert?1:0],ouvert):'')+(S.roule?B('roule',S.roule[roul>.5?0:1]):'')+B('noms','Repères',noms)}
function tete(){$('#tete').innerHTML=`<div class="rang"><select id="s3" aria-label="Choisir un modèle en 3D">${['Lieux','Objets'].map(g=>`<optgroup label="${g}">${SCENES.filter(s=>s.g===g).map(s=>`<option value="${s.id}" ${s===S?'selected':''}>${P.esc(s.n)}</option>`).join('')}</optgroup>`).join('')}</select></div><h2 style="margin-top:10px">${P.esc(S.n)}</h2><p class="note">${P.esc(S.s)}</p>`}
async function versets(q,k){const el=()=>pt===k&&$('#t-vs');const[b,c,a,z]=q.r,L=[];try{for(let i=a;i<=z;i++)L.push(P.dit(P.glob(b,c,i)));const T0=await Promise.all(L);if(!el())return;el().innerHTML=T0.map((x,i)=>`<p class="v"><span class="nv">${a+i+1}</span>${P.esc(P.brut(x.t))}</p>`).join('')}catch(e){if(el())el().innerHTML='<p class="note">Le texte n\'a pas pu être chargé.</p>'}}
function panneau(){const e=P.esc,y=$('#corps').scrollTop,L=SCENES.filter(s=>s!==S);
 $('#corps').innerHTML=`<p>${e(S.t)}</p><p class="note">Glissez pour tourner, molette ou deux doigts pour zoomer. Touchez un repère pour vous en approcher.</p><h3>À voir</h3><ol class="t-pts">${S.pts.map((q,k)=>`<li><button data-p3="${k}" aria-expanded="${pt===k}"><i>${k+1}</i>${e(q.n)}</button>${pt===k?`<div><p>${e(q.t)}</p><div id="t-vs"><p class="note">Chargement du texte…</p></div><button class="bt" data-g="${P.glob(q.r[0],q.r[1],q.r[2])}">Lire ${e(P.refT(...q.r))}</button></div>`:''}</li>`).join('')}</ol>
 <h3>Dimensions</h3><table class="t-dim">${S.d.map(r=>`<tr><th scope="row">${e(r[0])}</th><td>${e(r[1])}</td><td>${e(r[2])}</td></tr>`).join('')}</table><p class="note">Une coudée est comptée à 45 cm. Une coudée plus longue, d'environ 52 cm, a aussi existé. Les personnages mesurent environ 1,65 m.</p>
 <h3>Ce que l'on sait</h3><p>${e(S.sait)}</p><h3>Ce qui est supposé dans ce modèle</h3><p>${e(S.sup)}</p><h3>Sources</h3><ul>${S.src.map(x=>`<li><a href="${e(x[1])}">${e(x[0])}</a></li>`).join('')}</ul><p class="note">Modèle dessiné pour cet atlas d'après le texte biblique, sans relecture par un spécialiste. Affichage : three.js (licence MIT).</p>
 <h3>Autres modèles</h3><div class="puces">${L.map(s=>`<button data-t3="${s.id}">${e(s.n)}</button>`).join('')}</div>`;
 $('#corps').scrollTop=y;if(pt!=null){versets(S.pts[pt],pt);const b=$(`[data-p3="${pt}"]`),c=$('#corps');if(b){const d=b.getBoundingClientRect().top-c.getBoundingClientRect().top;if(d<0||d>c.clientHeight*.45)c.scrollTop+=d-8}}}
