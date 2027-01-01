/* Lecteur audio : lit le chapitre affiché, verset après verset, avec une voix de synthèse calculée par le navigateur. */
const BASE=new URL('data/voix/',import.meta.url).href,LIBO=new URL('lib/ort/',import.meta.url).href,POIDS=121e6,SR=24000;
let A,bar,W=null,pret=null,ctx=null,g=0,etat='arret',pos=null,suite=[],T0=0,att=null,sources=new Set,lent=false,manuel=0,tic=0,choix='estelle',vu=null,dernier='';
const $=s=>document.querySelector(s),attends=ms=>new Promise(o=>setTimeout(o,ms));
try{choix=localStorage.getItem('atlas-voix')||choix}catch(e){}
const U=['zéro','un','deux','trois','quatre','cinq','six','sept','huit','neuf','dix','onze','douze','treize','quatorze','quinze','seize','dix-sept','dix-huit','dix-neuf'],D=['','','vingt','trente','quarante','cinquante','soixante','soixante','quatre-vingt','quatre-vingt'];
export function nombre(n){if(n<20)return U[n];if(n<100){const d=n/10|0,r=d===7||d===9?n-d*10+10:n%10;return r===0?D[d]+(d===8?'s':''):D[d]+((r===1||r===11)&&d<8?' et ':'-')+U[r]}if(n<1000){const c=n/100|0,r=n%100;return(c>1?U[c]+' ':'')+'cent'+(r?' '+nombre(r):c>1?'s':'')}if(n<1e6){const m=n/1000|0,r=n%1000;return(m>1?nombre(m).replace(/(cent|vingt)s$/,'$1')+' ':'')+'mille'+(r?' '+nombre(r):'')}return String(n)}
const titre=(b,c)=>{const L=A.LIV[b],m=L.match(/^(\d) (.+)$/),n=!m?L:/Samuel/.test(m[2])?`${m[1]>1?'Deuxième':'Premier'} livre de Samuel`:/Rois|Chroniques/.test(m[2])?`${m[1]>1?'Deuxième':'Premier'} livre des ${m[2]}`:`${['','Première','Deuxième','Troisième'][m[1]]} lettre ${/Corinthiens|Thess/.test(m[2])?'aux':/Tim/.test(m[2])?'à':'de'} ${m[2]}`;return b===18?`Psaume ${nombre(c+1)}.`:A.grille[b].length===1?n+'.':`${n}, chapitre ${nombre(c+1)}.`};
export const propre=t=>t.replace(/\[\d+\]/g,' ').replace(/[^\p{L}\p{M}\d\s.,;:!?'’"«»()“”…—–\-]/gu,' ').replace(/\d+/g,n=>nombre(+n)).replace(/(?<!\p{L})E(?!nivr|norg)(?=(?:[cpt]h[rl]?|[bcdfgkpt][rl]|gn|[bcdfghjklmnpqrstvz])[aeiouyéèêëïîôâ])/gu,'É').replace(/[—–]/g,',').replace(/\p{Lu}{3,}/gu,m=>m[0]+m.slice(1).toLowerCase()).replace(/\s+/g,' ').trim();
/* la voix est faite pour des phrases courtes : on coupe aux points, puis aux virgules */
export function morceaux(t,max=170){const R=[];for(let p of t.match(/[^.!?…]+[.!?…]*[»"”'’)]*\s*/g)||[]){p=p.trim();if(!/[\p{L}]/u.test(p))continue;
  while(p.length>max){const z=p.slice(0,max);let k=Math.max(z.lastIndexOf('; '),z.lastIndexOf(': '));if(k<60)k=z.lastIndexOf(', ');if(k<40)k=z.lastIndexOf(' ');R.push(p.slice(0,k+1).trim());p=p.slice(k+1).trim()}
  const d=R[R.length-1];if(d&&R.ok&&d.length+p.length<max&&p.length<40)R[R.length-1]=d+' '+p;else R.push(p);R.ok=1}return R}
const langue=()=>A.LANGV[A.E.v1]||'fr',parle=()=>choix==='appareil'||langue()!=='fr';
const voixSys=l=>{const V=window.speechSynthesis?.getVoices()||[],L=V.filter(v=>v.lang.toLowerCase().startsWith(l));return L.find(v=>/natural|premium|enhanced|améliorée/i.test(v.name))||L.find(v=>/google|siri/i.test(v.name))||L[0]};
const dis=(t,x)=>{const e=bar.querySelector('.lmot');if(t!==dernier){dernier=t;e.innerHTML='';e.append(t)}if(x)e.append(x);bar.classList.toggle('long',!!x||t.length>26)};
function monte(){
 if(bar)return;bar=document.createElement('div');bar.id='lecteur';bar.setAttribute('role','region');bar.setAttribute('aria-label','Lecteur audio');
 const ic=p=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="${p}"/></svg>`;
 bar.innerHTML=`<button class="bt" data-l="av" aria-label="Verset précédent" title="Verset précédent">${ic('M6 5h2.5v14H6zM19 5v14L9.5 12z')}</button><button class="bt lj" data-l="jeu"></button><button class="bt" data-l="ap" aria-label="Verset suivant" title="Verset suivant">${ic('M15.5 5H18v14h-2.5zM5 5v14l9.500-7z')}</button><span class="lmot" aria-live="off"></span><select aria-label="Voix"><option value="estelle">Voix jeune</option><option value="appareil">Voix de l'appareil</option></select><button class="bt" data-l="fin" aria-label="Fermer le lecteur" title="Fermer le lecteur">✕</button>`;
 bar.querySelector('select').value=choix;bar.querySelector('select').onchange=e=>{choix=e.target.value;try{localStorage.setItem('atlas-voix',choix)}catch(x){}const p=vu||pos;coupe();p&&depart(p)};
 bar.onclick=e=>{const a=e.target.closest('button')?.dataset.l;if(!a)return;if(a==='fin')return ferme();if(a==='tele')return depart(pos,true);
  if(a==='jeu')return etat==='joue'?pause():etat==='pause'?reprends():depart(vu||pos||ici());const p=vu||pos;if(p)saute(p,a==='ap'?1:-1)};
 $('#texte').append(bar);$('#corps').addEventListener('wheel',()=>manuel=Date.now(),{passive:true});$('#corps').addEventListener('touchmove',()=>manuel=Date.now(),{passive:true});bouton()}
function bouton(){const j=etat==='joue',b=bar.querySelector('.lj');b.innerHTML=`<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="${j?'M6 5h4v14H6zM14 5h4v14h-4z':'M7 4.500v15L20 12z'}"/></svg>`;b.setAttribute('aria-label',j?'Pause':'Lire');b.title=j?'Pause':'Lire'}
const ici=()=>({b:A.E.b,c:A.E.c,v:A.E.v?A.E.v[0]:A.repere()||0});
export function ouvre(api){A=api;monte();bar.hidden=false;if(etat==='joue')return pause();if(etat==='pause')return reprends();depart(ici())}
function marque(p){for(const e of document.querySelectorAll('#corps .dit'))e.classList.remove('dit');if(p)el(p)?.classList.add('dit')}
const el=p=>p.b===A.E.b&&A.E.mode==='lire'?(A.E.roman?$(`#r${p.c}-${p.v}`):p.c===A.E.c?$('#corps #v'+p.v):null):null;
function coupe(){g++;W?.postMessage({t:'stop'});for(const s of sources)try{s.stop()}catch(e){}sources.clear();window.speechSynthesis?.cancel();att?.();att=null;suite=[];T0=0;clearInterval(tic);etat='arret';marque(null);if(bar)bouton()}
export function ferme(){coupe();vu=pos=null;if(bar)bar.hidden=true;ctx?.suspend()}
function pause(){etat='pause';bouton();if(parle()){g++;window.speechSynthesis.cancel()}else ctx.suspend()}
function reprends(){if(parle())return depart(vu||pos);etat='joue';bouton();ctx.resume()}
async function saute(p,d){let{b,c,v}=p;v+=d;if(v<0){if(!c)v=0;else{c--;v=A.grille[b][c]-1}}else if(v>=A.grille[b][c]){const s=apres(b,c);if(!s)return;({b,c,v}=s)}depart({b,c,v})}
const apres=(b,c)=>c+1<A.grille[b].length?{b,c:c+1,v:0}:b<65?{b:b+1,c:0,v:0}:null;
/* l'utilisateur a changé de chapitre ou de version : la lecture le suit */
export function change(){if(!bar||bar.hidden||!pos)return;const p=vu||pos,{E}=A;if(E.b===p.b&&E.c===p.c&&E.v1===p.v1||Date.now()-A.moi<1500)return;const j=etat==='joue';coupe();vu=null;pos=ici();pos.v1=E.v1;dis('');if(j)depart(ici());else dis(A.refT(pos.b,pos.c,pos.v))}
async function dejaLa(){try{return!!(await(await caches.open('atlas-voix-1')).match(BASE+'flow_lm_main_int8.onnx'))}catch(e){return false}}
function moteur(){if(pret)return pret;W=new Worker(new URL('voix-travail.js?v=10fa8e05',import.meta.url));
 pret=new Promise((o,n)=>{W.onerror=e=>n(Error(e.message||'moteur'));W.onmessage=({data:d})=>{if(d.t==='charge')dis(d.n>=d.total*.995?'Préparation de la voix…':`Téléchargement de la voix : ${Math.round(d.n/1e6)} Mo sur ${Math.round(d.total/1e6)}`);else if(d.t==='pret')o();else if(d.t==='erreur')n(Error(d.m))};W.postMessage({t:'charge',base:BASE,ort:LIBO,total:POIDS})});
 pret.catch(()=>{W?.terminate();W=null;pret=null});return pret}
async function depart(p,oui){
 coupe();const n=g,{E}=A;if(!p)p=ici();pos={...p,v1:E.v1};vu=null;const l=langue();
 bar.querySelector('select').hidden=l!=='fr';
 if(l==='la'){dis('Je n\'ai pas de voix pour le latin.');return}
 if(parle()){if(!window.speechSynthesis){dis('Ce navigateur n\'a pas de voix.');return}if(!voixSys(l))await attends(400);if(n!==g)return;if(!voixSys(l)){dis(l==='en'?'Aucune voix anglaise sur cet appareil.':'Aucune voix française sur cet appareil.');return}}
 else{ctx??=new AudioContext({sampleRate:SR});try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}ctx.resume();
  if(!pret&&!oui&&!await dejaLa()){if(n!==g)return;const b=document.createElement('button');b.className='bt ltele';b.dataset.l='tele';b.textContent='Télécharger la voix (121 Mo)';dernier='?';dis('',b);b.title='Une seule fois, elle reste ensuite sur cet appareil';return}
  if(n!==g)return;etat='joue';bouton();
  try{await moteur()}catch(e){if(n!==g)return;etat='arret';bouton();dis('La voix n\'a pas pu être chargée. Essayez la voix de l\'appareil.');return}
  if(n!==g)return}
 etat='joue';bouton();dis('La voix se prépare…');tic=setInterval(suis,150);lis(n,p).catch(e=>{if(n===g){coupe();dis('La lecture s\'est arrêtée : '+(e.message||e))}})}
async function lis(n,p){
 let{b,c,v}=p,premier=v===0;const v1=A.E.v1;
 for(;;){
  const V=(await A.chap(v1,b,c)).map(A.brut);if(n!==g)return;
  if(!V.some(Boolean)){if(b===p.b&&c===p.c){coupe();dis('Ce chapitre est absent de cette version.');return}}
  else{const fr=langue()==='fr';
   if(premier&&fr)await dit(n,titre(b,c),{b,c,v:0},.6);
   for(;v<V.length;v++){if(n!==g)return;const t=propre(V[v]||'');if(!t)continue;const M=parle()?[fr?t:V[v]]:morceaux(t);for(let i=0;i<M.length;i++){await dit(n,M[i],{b,c,v},i<M.length-1?.15:.4);if(n!==g)return}}}
  const s=apres(b,c);if(!s){suite.push({t:T0,fin:1});return}({b,c,v}=s);premier=true;T0+=.6}}
/* un morceau : calculé puis placé à la suite des autres, avec au plus 40 secondes d'avance */
async function dit(n,texte,p,blanc){
 if(parle())return new Promise(o=>{const u=new SpeechSynthesisUtterance(texte);u.voice=voixSys(langue());u.lang=u.voice?.lang||langue();u.onstart=()=>{if(n===g)voit(p)};u.onend=u.onerror=()=>{u.fini=1;o()};att=o;dit.u=u;speechSynthesis.speak(u)});
 while(n===g&&T0-ctx.currentTime>40)await attends(300);if(n!==g)return;
 const z=performance.now();let s=0,tas=[],m=0;const pose=x=>{const t=Math.max(T0,ctx.currentTime+.06);if(!m){m=1;suite.push({t,...p})}const B=ctx.createBuffer(1,x.length,SR);B.copyToChannel(x,0);const o=ctx.createBufferSource();o.buffer=B;o.connect(ctx.destination);o.onended=()=>sources.delete(o);sources.add(o);o.start(t);T0=t+x.length/SR};
 await new Promise((o,ko)=>{att=o;W.onmessage=({data:d})=>{if(n!==g)return o();if(d.t==='son'){s+=d.pcm.length/SR;lent&&T0<ctx.currentTime+8?tas.push(d.pcm):(tas.forEach(pose),tas=[],pose(d.pcm))}else if(d.t==='fin'&&d.id===n)o();else if(d.t==='erreur')ko(Error(d.m))};W.postMessage({t:'lis',id:n,texte})});
 att=null;if(n!==g)return;tas.forEach(pose);const r=s/((performance.now()-z)/1000);if(s>1.5)lent=r<1.25;bar.dataset.vitesse=r.toFixed(2);T0+=blanc}
function suis(){if(etat!=='joue'||!ctx)return;const t=ctx.currentTime;if(parle()){if(vu&&!$('#corps .dit'))marque(vu);return}
 let d=null;while(suite.length&&suite[0].t<=t+.02)d=suite.shift();if(d?.fin){coupe();dis('Fin de la Bible.');return}
 if(d)voit(d);else if(vu){if(!$('#corps .dit'))marque(vu);if(T0<t-.7)dis('La voix se prépare…');else dis(A.refT(vu.b,vu.c,vu.v))}}
function voit(p){const{E}=A,ch=!vu||vu.b!==p.b||vu.c!==p.c,meme=vu&&!ch&&vu.v===p.v;vu={b:p.b,c:p.c,v:p.v,v1:E.v1};dis(A.refT(p.b,p.c,p.v));
 if(E.mode!=='lire')return;if(ch&&!el(vu)){A.moi=Date.now();A.va(p.b,p.c)}
 marque(vu);if(meme||Date.now()-manuel<6000)return;const e=el(vu),C=$('#corps');if(!e)return;const r=e.getBoundingClientRect(),k=C.getBoundingClientRect();if(r.top<k.top+60||r.bottom>k.bottom-40)C.scrollTo({top:C.scrollTop+r.top-k.top-k.height*.25,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
