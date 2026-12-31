/* Sons du mode 3D : pas et ambiance des lieux. Tout est calculé ici, sans aucun fichier à charger, et seulement si le visiteur allume le son. */
const SR=32000,TAU=Math.PI*2;
/* volumes (1 = plein), longueur d'un pas selon la vitesse (m, puis m par m/s), seuil d'un saut de position qui n'est pas un pas (m) */
export const SON={volume:.85,pas:.55,vent:.30,lac:.34,bassin:.13,feu:.42,oiseau:.17,colombe:.15,orage:.60,craque:.22,foulee:.5,allonge:.17,saut:.7,fondu:.5,variantes:6};
/* ce qu'on entend dans chaque lieu : force du vent, attente moyenne entre deux chants (s) */
const LIEUX={tabernacle:{vent:1},'temple-de-salomon':{vent:.6,oiseau:7},'temple-d-herode':{vent:.7,colombe:6,oiseau:13},'arche-de-noe':{vent:.7,oiseau:6},tombe:{vent:.35,oiseau:2.8},bethesda:{vent:.4,oiseau:6,colombe:14,bassin:1},capernaum:{vent:.5,oiseau:7,lac:1},'bateau-de-paul':{orage:1,craque:3.2},'mer-de-bronze':{vent:.5,oiseau:7}};
const alea=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* filtre à variables d'état (Zavarishin, The Art of VA Filter Design) : l passe-bas, b passe-bande, h passe-haut */
function filtre(){let a=0,b=0;const o=(x,f,q)=>{const g=Math.tan(Math.PI*Math.min(f/SR,.48)),k=1/q,h=(x-(g+k)*a-b)/(1+g*(g+k)),v=g*h+a;a=g*h+v;const l=g*v+b;b=g*v+l;o.l=l;o.b=v*k;o.h=h;return o};return o}
const cloche=(t,mont,chute)=>t<0?0:t<mont?t/mont:Math.exp(-(t-mont)/chute);
function norme(B,v){let m=0;for(const b of B)for(const x of b)m=Math.max(m,Math.abs(x));for(const b of B)for(let i=0;i<b.length;i++)b[i]*=v/(m||1);return B}
/* début et fin sans claquement */
function bords(B,s=.004){for(const b of B){const n=s*SR|0;for(let i=0;i<n;i++){b[i]*=i/n;b[b.length-1-i]*=i/n}}return B}
/* son amorti d'une fréquence f qui glisse vers g, ajouté à l'instant t0 */
function tinte(b,t0,f,g,chute,v){let p=0;const i0=t0*SR|0,n=Math.min(b.length-i0,chute*7*SR|0);for(let i=0;i<n;i++){const t=i/SR;p+=TAU*(g+(f-g)*Math.exp(-t/(chute*.8)))/SR;b[i0+i]+=v*Math.sin(p)*Math.min(1,t/.0012)*Math.exp(-t/chute)}}
/* ---------- pas : le talon, puis la pointe ; sandales de cuir ---------- */
const PAS={
 pierre(b,r,t,v){const f=filtre(),h=filtre(),c=1300+800*r();for(let i=t*SR|0,j=0;i<b.length;i++,j++){const u=j/SR,x=r()*2-1;b[i]+=v*(f(x,c,.8).b*1.5*cloche(u,.0012,.017)+h(x,3600,.7).h*.10*cloche(u,.004,.035))}tinte(b,t,190,95,.018,.32*v)},
 bois(b,r,t,v){const f=filtre(),k=.93+.14*r();for(let i=t*SR|0,j=0;i<b.length;i++,j++)b[i]+=v*f(r()*2-1,950,.7).b*.9*cloche(j/SR,.0015,.014);for(const[m,d,a]of[[102,.075,.8],[176,.055,.5],[271,.040,.3],[418,.026,.18]])tinte(b,t,m*k*1.05,m*k,d,a*v)},
 terre(b,r,t,v){const f=filtre(),g=filtre();let q=0;for(let i=t*SR|0,j=0;i<b.length;i++,j++){const u=j/SR,x=r()*2-1;if(r()<.012*Math.exp(-u/.06))q=.5+r()*.5;q*=.93;b[i]+=v*(f(x,620,.7).l*1.7*cloche(u,.004,.040)+g(x*q,2300,.8).b*.8)}tinte(b,t,120,70,.028,.30*v)},
 sable(b,r,t,v){const f=filtre();let g=1;for(let i=t*SR|0,j=0;i<b.length;i++,j++){const u=j/SR;if(j%40===0)g=.55+.45*r();b[i]+=v*f(r()*2-1,1250+900*Math.exp(-u/.05),.6).b*g*cloche(u,.022,.060)}tinte(b,t+.004,80,55,.030,.22*v)},
 galets(b,r,t,v){PAS.terre(b,r,t,v*.45);for(let i=0,n=6+r()*6|0;i<n;i++)tinte(b,t+.13*r()**1.6,1700+2600*r(),1600+2300*r(),.0035+.005*r(),v*(.22+.34*r()))},
 eau(b,r,t,v){const f=filtre();for(let i=t*SR|0,j=0;i<b.length;i++,j++){const u=j/SR;b[i]+=v*f(r()*2-1,520+1300*Math.min(1,u/.12),.8).b*cloche(u,.014,.085)}for(let i=0;i<9;i++){const a=380+800*r();tinte(b,t+.02+.2*r(),a,a*1.5,.014+.014*r(),v*.16)}}};
export function pas(sol,k=0){const r=alea(k*7919+sol.length*131+sol.charCodeAt(0)),b=new Float32Array(SR*.5|0);PAS[sol](b,r,.004,1);PAS[sol](b,r,.070+.030*r(),.5+.2*r());return bords(norme([b],.8))}
/* ---------- fonds qui tournent en boucle : la fin se fond dans le début ---------- */
function boucle(s,fait){const n=s*SR|0,m=2*SR,B=[];for(let c=0;c<2;c++){const b=fait(n+m,c),o=new Float32Array(n);for(let i=0;i<n;i++)o[i]=i<m?b[i]*Math.sqrt(i/m)+b[n+i]*Math.sqrt(1-i/m):b[i];B.push(o)}return B}
const FONDS={
 /* souffle presque rose : le filtre qui le fait vivre est réglé pendant l'écoute */
 vent:()=>norme(boucle(9,(n,c)=>{const r=alea(11+c),b=new Float32Array(n);let p=0,q=0,s=0;for(let i=0;i<n;i++){const x=r()*2-1;p=.99*p+x*.10;q=.90*q+x*.16;s=.55*s+x*.2;b[i]=p+q+s}return b}),.8),
 /* petites vagues qui arrivent, roulent les galets et se retirent */
 lac:()=>norme(boucle(17,(n,c)=>{const e=alea(23),r=alea(31+c),V=[],b=new Float32Array(n),f=filtre(),g=filtre();for(let t=-2;t<n/SR;t+=2.1+1.7*e())V.push([t,.45+.55*e(),.7+.6*e()]);for(let i=0;i<n;i++){const t=i/SR,x=r()*2-1;let a=0,z=0;for(const[t0,k,m]of V){const u=t-t0;if(u<0||u>5)continue;a+=k*(u<m?(u/m)**2:Math.exp(-(u-m)/.55));z+=k*.4*Math.exp(-(((u-m-.8)/.5)**2))}b[i]=f(x,300+1100*Math.min(1,a),.6).l*(.05+a*.9)+g(x,2600,.7).b*z*.45}return b}),.8),
 /* feu de bois : grondement bas, braises qui éclatent */
 feu:()=>norme(boucle(11,(n,c)=>{const e=alea(41),r=alea(43+c),b=new Float32Array(n),f=filtre(),g=filtre();let a=1,v=1,q=0,z=2500;for(let i=0;i<n;i++){const x=r()*2-1;if(i%900===0)v=.5+.9*e();a+=(v-a)*.0006;if(e()<.00035){q=.25+.75*e()**3;z=1200+3400*e()}q*=.990;b[i]=f(x,240,.6).l*.55*a+g(x*q,z,1.1).b*1.3}return b}),.8),
 /* tempête : longues lames qui s'écrasent, et le grondement de la mer */
 orage:()=>norme(boucle(23,(n,c)=>{const e=alea(53),r=alea(59+c),V=[],b=new Float32Array(n),f=filtre(),g=filtre(),h=filtre();for(let t=-4;t<n/SR;t+=3.6+2.6*e())V.push([t,.5+.5*e(),1.3+.9*e()]);for(let i=0;i<n;i++){const t=i/SR,x=r()*2-1;let a=0;for(const[t0,k,m]of V){const u=t-t0;if(u<0||u>9)continue;a+=k*(u<m?(u/m)**3:Math.exp(-(u-m)/1.3))}b[i]=f(x,130,.7).l*1.5*(.5+.5*a)+g(x,380+1500*Math.min(1,a),.5).l*(.10+a*.55)+h(x,4200,.6).h*.045*a}return b}),.8)};
/* ---------- chants et craquements, un par un ---------- */
const CRIS={
 /* trois phrases d'oiseaux : notes [début, durée, fréquence au départ, au milieu, à la fin] */
 oiseau(k){const r=alea(71+k*13),N=[];let t=.02;if(k%3===0)for(let i=0,n=4+r()*5|0,f=3300+900*r();i<n;i++){N.push([t,.055,f,f*1.25,f*.9]);t+=.095+.02*r()}else if(k%3===1)for(let i=0,n=3+r()*3|0;i<n;i++){const f=2300+1500*r();N.push([t,.12+.1*r(),f,f*(.8+.5*r()),f*(.85+.3*r())]);t+=.2+.1*r()}else{const f=4100+600*r();for(let i=0;i<14;i++){N.push([t,.028,f*(1-i*.012),f*1.12,f*.95]);t+=.046}}
  const b=new Float32Array((t+.25)*SR|0);for(const[a,d,f,g,h]of N){let p=0;const v=.7+.3*r();for(let i=0,n=d*SR|0;i<n;i++){const u=i/n,q=u<.5?f+(g-f)*u*2:g+(h-g)*(u*2-1);p+=TAU*q/SR;b[(a*SR|0)+i]+=v*Math.sin(Math.PI*u)**1.4*(Math.sin(p)+.12*Math.sin(2*p))}}return norme([b],.8)},
 /* roucoulement : trois notes graves et roulées */
 colombe(k){const r=alea(97+k*17),b=new Float32Array(SR*2.1|0),f=480+60*r();for(const[a,d,m,v]of[[.05,.28,1,.7],[.45,.62,1.12,1],[1.25,.5,.97,.75]]){let p=0;for(let i=0,n=d*SR|0;i<n;i++){const u=i/n,t=i/SR;p+=TAU*f*m*(1+.05*Math.sin(Math.PI*u))/SR;b[(a*SR|0)+i]+=v*Math.sin(Math.PI*u)**.8*(.72+.28*Math.sin(TAU*24*t))*(Math.sin(p)+.10*Math.sin(2*p))}}return norme([b],.8)},
 /* bois de la coque qui travaille : frottement par à-coups, comme une porte lourde */
 craque(k){const r=alea(113+k*19),d=.5+.8*r(),b=new Float32Array((d+.2)*SR|0),f=filtre(),g=filtre(),z=260+260*r();let q=0,s=0;for(let i=0;i<b.length;i++){const u=i/(d*SR),e=u<1?Math.sin(Math.PI*u)**.7:0;if(--q<0){s=e;q=SR/(34+70*Math.sin(Math.PI*Math.min(1,u))*(.7+.6*r()))}const x=s*(1+.4*(r()-.5));s*=.86;b[i]=f(x,z,5).b+.6*g(x,z*2.7,6).b}return norme([b],.8)}};
export const FABRIQUE={FONDS,CRIS,PAS,SR,LIEUX};
/* ---------- sol sous les pieds ; h : hauteur du terrain à cet endroit ---------- */
export function solDe(id,x,y,z,h,dedans){const d=y-h;switch(id){
 case'tabernacle':return'sable';
 case'temple-de-salomon':return dedans?'bois':d>.3?'pierre':'terre';
 case'temple-d-herode':return y>-.06?'pierre':'terre';
 case'arche-de-noe':return d>.2?'bois':'terre';
 case'tombe':return dedans?'pierre':'terre';
 case'bethesda':/* niveaux de l'eau des deux bassins */return y<(z<0?-2.25:-3)&&Math.abs(x)<28?'eau':Math.abs(x)<35.2&&z>-51&&z<58||dedans?'pierre':'terre';
 case'capernaum':return y<-1.04?'eau':y>2?'terre':d>.03||Math.abs(x-13.4)<1.7&&z>-27&&z<15?'pierre':z>17?'galets':'terre';
 case'bateau-de-paul':return'bois'}return'pierre'}
/* ---------- écoute ---------- */
let C=null,actif=false,sortie,dehors,ecran,echo,sec,Fo={},Bu={},Xv=null,flammes=[],px=null,pz=0,fait=0,cote=0,tR=0,suivant={},idV='',rn=Math.random,tpas=0;
export const allume=()=>actif;
const tampon=(B,sr=SR)=>{const b=C.createBuffer(B.length,B[0].length,sr);B.forEach((x,i)=>b.copyToChannel(x,i));return b};
const vers=(p,v,s=.25)=>p.setTargetAtTime(v,C.currentTime,s);
/* C peut être fourni pour les mesures hors ligne */
export function monte(ctx){C=ctx;sortie=C.createGain();sortie.gain.value=0;const li=C.createDynamicsCompressor();li.threshold.value=-9;li.ratio.value=8;li.attack.value=.004;li.release.value=.2;sortie.connect(li).connect(C.destination);
 /* entre dehors et dedans, les murs étouffent les aigus */ecran=C.createBiquadFilter();ecran.type='lowpass';ecran.frequency.value=14000;ecran.Q.value=.4;dehors=C.createGain();dehors.connect(ecran).connect(sortie);
 /* résonance des salles : bruit qui s'éteint en une seconde environ */const sr=C.sampleRate,n=sr*1.3|0,R=[0,1].map(c=>{const r=alea(131+c),b=new Float32Array(n),f=filtre();for(let i=0;i<n;i++)b[i]=f((r()*2-1),5200-3600*i/n,.6).l*Math.exp(-i/sr/.26)*Math.min(1,i/sr/.006);return b}),cv=C.createConvolver();cv.normalize=true;/* le navigateur exige ici la cadence de sortie */cv.buffer=tampon(R,sr);echo=C.createGain();echo.gain.value=0;echo.connect(cv).connect(sortie);sec=C.createGain();sec.connect(sortie);sec.connect(echo);Fo={};Bu={};Xv=null;px=null}
function fond(n){if(Fo[n])return Fo[n];const s=C.createBufferSource(),g=C.createGain(),p=C.createStereoPanner();s.buffer=tampon(FONDS[n]());s.loop=true;g.gain.value=0;let q=s;const o={g:g.gain,p:p.pan};if(n==='vent'){const f=C.createBiquadFilter(),h=C.createBiquadFilter();f.type='lowpass';f.frequency.value=400;f.Q.value=.8;h.type='highpass';h.frequency.value=70;s.connect(f).connect(h);q=h;o.f=f.frequency}q.connect(g).connect(p).connect(n==='feu'?sortie:dehors);s.start(0,rn()*3);return Fo[n]=o}
function joue(cle,fait,v,pan,ou,vit=1){const s=C.createBufferSource(),g=C.createGain(),p=C.createStereoPanner();s.buffer=Bu[cle]??=tampon(fait());s.playbackRate.value=vit;g.gain.value=v;p.pan.value=pan;s.connect(g).connect(p).connect(ou);s.start()}
/* à appeler dans un clic ou une touche : le navigateur l'exige */
export function bascule(){if(!actif){const K=globalThis.AudioContext||globalThis.webkitAudioContext;if(!K)return false;if(!C)try{monte(new K)}catch(e){C=null;return false}actif=true;px=null;C.resume();sortie.gain.cancelScheduledValues(C.currentTime);vers(sortie.gain,SON.volume,SON.fondu/3)}else{actif=false;vers(sortie.gain,0,.06);const c=C;setTimeout(()=>{if(!actif)c.suspend()},400)}return actif}
export function pause(){if(C&&C.state==='running')C.suspend()}
globalThis.document?.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else if(actif&&enCours)C.resume()});
let enCours=false;export const quitte=()=>{enCours=false;pause()};
const plusPres=(v,a,b)=>Math.max(a,Math.min(b,v));
/* chaque image. id : lieu ; X : scène construite ; cam : caméra ; W : visiteur à pied, ou null ; dedans : dans une pièce ; portique : sous un toit ouvert */
export function suit(dt,id,X,cam,W,dedans,portique){if(!actif)return;enCours=true;if(C.state==='suspended'&&!globalThis.document?.hidden)C.resume();const L=LIEUX[id]||{},c=cam.position;
 if(X!==Xv||id!==idV){Xv=X;idV=id;px=null;suivant={};flammes=[];X.g.traverse(o=>{if(!o.userData.feu||!o.geometry.attributes.f)return;const f=o.geometry.attributes.f,s=o.geometry.attributes.s;if(s)for(let i=0;i<f.count;i++)flammes.push([f.getX(i),f.getY(i),f.getZ(i),s.getX(i)>.5?Math.min(1.3,.5+f.getW(i)*.6):.10])})}
 /* pas : à la distance vraiment parcourue */
 if(W){if(px!=null){const d=Math.hypot(W.x-px,W.z-pz);if(d>SON.saut)fait=0;else if(d>1e-5){fait+=d;tpas=0;const v=Math.hypot(W.vx,W.vz),l=SON.foulee+SON.allonge*v;if(fait>=l){fait=0;foule(id,X,W,dedans,Math.min(1.25,.72+.12*v))}}else if((tpas+=dt)>.12&&fait>.3){/* on s'arrête : le second pied rejoint le premier */fait=0;foule(id,X,W,dedans,.45)}else if(tpas>.12)fait=SON.foulee*.5}px=W.x;pz=W.z}else px=null;
 if((tR-=dt)>0)return;tR=.1;const e=cam.matrixWorld.elements,t=C.currentTime,pan=(x,y,z)=>{const a=x-c.x,b=y-c.y,d=z-c.z,n=Math.hypot(a,b,d)||1;return plusPres((a*e[0]+b*e[1]+d*e[2])/n,-1,1)*.8};
 vers(ecran.frequency,dedans?650:portique?6500:14000,.2);vers(dehors.gain,dedans?.42:1,.2);vers(echo.gain,dedans?.55:portique?.16:.0,.15);
 /* rafales : trois ondes lentes de périodes sans rapport */const ra=.5+.22*Math.sin(t*.37)+.17*Math.sin(t*.83+1.3)+.11*Math.sin(t*1.9+4);
 for(const n of['vent','lac','feu','orage'])if(Fo[n]||n==='vent'&&L.vent||n==='lac'&&(L.lac||L.bassin)||n==='feu'&&flammes.length||n==='orage'&&L.orage){const f=fond(n);let v=0,p=0;
  if(n==='vent'){v=(L.vent||(L.orage?1.3:0))*SON.vent*(.35+.95*ra)*(1+Math.min(1,Math.max(0,c.y-3)/40));vers(f.f,220+620*ra*(L.orage?1.5:1),.4)}
  else if(n==='lac'){if(L.lac){const zr=26+.0008*c.x*c.x,d=Math.hypot(Math.max(0,zr-c.z),Math.max(0,c.y-1));v=SON.lac/(1+(d/11)**1.5);p=pan(c.x,c.y,zr+1)*Math.min(1,d/6)}else if(L.bassin){let m=1e9,q=null;for(const s of[-1,1]){const x=plusPres(c.x,-27,27),z=s*plusPres(s*c.z,4,42),d=Math.hypot(x-c.x,z-c.z,c.y);if(d<m){m=d;q=[x,0,z]}}v=SON.bassin/(1+(m/7)**1.6);p=pan(...q)}}
  else if(n==='feu'){let m=0,q=null;for(const o of flammes){const k=o[3]/(1+(Math.hypot(o[0]-c.x,o[1]-c.y,o[2]-c.z)/3.2)**1.8);if(k>m){m=k;q=o}}v=m*SON.feu;if(q)p=pan(q[0],q[1],q[2])}
  else v=(L.orage||0)*SON.orage;vers(f.g,v,.3);vers(f.p,p,.12)}
 for(const n of['oiseau','colombe','craque'])if(L[n]){suivant[n]??=t+rn()*L[n];if(t>=suivant[n]){suivant[n]=t-Math.log(1-rn()*.95)*L[n]+.6;const k=rn()*9|0,loin=.25+.75*rn();joue(n+k,()=>CRIS[n](k),SON[n]*loin,rn()*1.6-.8,n==='craque'?sec:dehors,.94+.12*rn())}}}
function foule(id,X,W,dedans,force){const s=solDe(id,W.x,W.y,W.z,X.sol(W.x,W.z),dedans),k=rn()*SON.variantes|0;cote=1-cote;joue('p-'+s+k,()=>pas(s,k),SON.pas*force*(.86+.28*rn()),cote?.09:-.09,sec,.94+.12*rn());compte[s]=(compte[s]||0)+1}
/* pour les contrôles */
export const compte={};export const controle={hasard:f=>{rn=f},force(v){actif=v},get ctx(){return C},get sortie(){return sortie},get flammes(){return flammes}};
/* le bouton n'apparaît que là où il y a quelque chose à entendre */
export function audible(id,X,visite){if(LIEUX[id]||visite)return true;let f=false;X?.g.traverse(o=>{if(o.userData.feu)f=true});return f}
