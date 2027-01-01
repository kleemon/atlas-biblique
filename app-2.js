{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LIV=['Genèse','Exode','Lévitique','Nombres','Deutéronome','Josué','Juges','Ruth','1 Samuel','2 Samuel','1 Rois','2 Rois','1 Chroniques','2 Chroniques','Esdras','Néhémie','Esther','Job','Psaumes','Proverbes','Ecclésiaste','Cantique','Ésaïe','Jérémie','Lamentations','Ézéchiel','Daniel','Osée','Joël','Amos','Abdias','Jonas','Michée','Nahum','Habacuc','Sophonie','Aggée','Zacharie','Malachie','Matthieu','Marc','Luc','Jean','Actes','Romains','1 Corinthiens','2 Corinthiens','Galates','Éphésiens','Philippiens','Colossiens','1 Thessaloniciens','2 Thessaloniciens','1 Timothée','2 Timothée','Tite','Philémon','Hébreux','Jacques','1 Pierre','2 Pierre','1 Jean','2 Jean','3 Jean','Jude','Apocalypse'];
const VER={lsg:'Louis Segond 1910',ncl:'Néo-Crampon Libre 2022',dby:'Darby',cra:'Crampon 1923',mar:'Martin 1744',ost:'Ostervald',bbb:'Bovet-Bonnet 1900',pgr:'Perret-Gentil et Rilliet',syn:'Synodale 1921 (NT, Psaumes)',olt:'Oltramare 1874 (NT)',sta:'Stapfer 1889 (NT)',lxx:'Septante, Giguet 1872 (AT)',vul:'Vulgate (latin)',kjv:'King James (anglais)',bsb:'Berean (anglais)'};
const GVER=[['En français, Bible entière',['lsg','ncl','dby','cra','mar','ost','bbb','pgr']],['En français, une partie',['syn','olt','sta','lxx']],['Autres langues',['vul','kjv','bsb']]],SEUL={syn:g=>g>1,olt:g=>g>2,sta:g=>g>2,lxx:g=>g<3},LANGV={vul:'la',kjv:'en',bsb:'en'};
const COURT={lsg:'Segond',ncl:'Néo-Crampon',dby:'Darby',cra:'Crampon',mar:'Martin',ost:'Ostervald',syn:'Synodale',bbb:'Bovet-Bonnet',pgr:'Perret-Gentil',olt:'Oltramare',sta:'Stapfer',lxx:'Septante',vul:'Vulgate',kjv:'King James',bsb:'Berean'};
const TYPES={settlement:'Ville ou village',region:'Région',mountain:'Montagne',river:'Fleuve ou rivière',valley:'Vallée',campsite:'Campement',gate:'Porte',island:'Île',hill:'Colline',spring:'Source','body of water':"Étendue d'eau",special:'Lieu particulier','natural area':'Zone naturelle',structure:'Édifice',wadi:'Ouadi'};
const GR=[[0,5],[5,17],[17,39],[39,66]],OG=[1,4,9,12,18,23,33,41,45,65];
let OBJ=[],OK={},OPT={};
const E={mode:'voyage',j:3,i:0,b:43,c:12,v:null,v1:'lsg',v2:'dby',duo:false,lieu:null,zone:'auto',idx:'mots',q:'',mot:null,strong:null,filtre:null,n:60,ouv:null,tous:true,t:4,pres:'auto',vuP:null};
try{const s=JSON.parse(localStorage.getItem('atlas')||'{}');for(const k of['v1','v2'])if(VER[s[k]])E[k]=s[k];E.duo=!!s.duo;E.tous=s.tous!==false;if(s.zone!=null)E.zone=s.zone;E.roman=!!s.roman;E.che=!!s.che;E.sansch=!!s.sansch;E.gros=[0,1,2,3,4].includes(s.gros)?s.gros:1}catch(e){}
const garde=()=>{try{localStorage.setItem('atlas',JSON.stringify({v1:E.v1,v2:E.v2,duo:E.duo,tous:E.tous,zone:E.zone,roman:E.roman,che:E.che,sansch:E.sansch,gros:E.gros}))}catch(e){}};
const cache={},js=u=>cache[u]??=fetch('data/'+u).then(r=>{if(!r.ok)throw Error(u);return r.json()}).catch(e=>{delete cache[u];throw e});
const TXT={};
async function groupe(v,g){const k=v+'-'+(g+1);if(SEUL[v]&&!SEUL[v](g))return;if(TXT[k])return;const R=await js(k+'.json');for(const[b,c,t]of R)((TXT[v]??={})[b]??=[])[c]=t;TXT[k]=1}
const gdu=b=>GR.findIndex(g=>b<g[1]);
const chap=async(v,b,c)=>{await groupe(v,gdu(b));return TXT[v]?.[b]?.[c]||[]};
let grille,off=[],LIEUX,PID={},SITES={},SLUG={},VOY,PV=new Map();
const glob=(b,c,v)=>off[b][c]+v;
const loc=n=>{let b=0;while(b<65&&off[b+1][0]<=n)b++;let c=0;while(c<off[b].length-1&&off[b][c+1]<=n)c++;return[b,c,n-off[b][c]]};
const refT=(b,c,v,w)=>`${LIV[b]} ${c+1}${v==null?'':'.'+(v+1)+(w>v?'-'+(w+1):'')}`;
const deco=s=>{let n=0;return s.split(' ').map(x=>n+=parseInt(x,16))};
const sansAcc=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();

/* ---------- carte ---------- */
const map=L.map('map',{minZoom:3,maxZoom:12,zoomControl:false,zoomSnap:.5,maxBounds:[[1,-22],[66,89.5]],maxBoundsViscosity:1});
L.control.zoom({position:'topright',zoomInTitle:'Agrandir',zoomOutTitle:'Réduire'}).addTo(map);
map.attributionControl.setPrefix(false).addAttribution('Relief : Mapzen, SRTM, GMTED, ETOPO1 · Natural Earth · Eau : © OpenStreetMap · Lieux : OpenBible.info (CC BY 4.0)');
const DISPO={5:[7,4,11,7],6:[16,11,20,13],7:[33,22,41,27],8:[66,45,82,55]};
/* relief fin (img/f/) : pour chaque zoom et chaque ligne, suites de blocs [première colonne, nombre, ...] */
const FINS={9:{45:[66,17],46:[66,17],47:[66,17],48:[66,17],49:[66,17],50:[66,17],51:[66,17],52:[66,17],53:[66,17],54:[66,17],55:[66,17]},10:{96:[134,1,137,2,143,4,148,3,152,1,154,3,159,2],97:[134,1,142,3,146,7,154,1,159,1,162,2],99:[135,1,138,2,143,16,160,2],100:[135,1,138,1,144,6,153,9],94:[136,2],95:[136,3,143,3],102:[137,1,152,4,157,5],103:[137,1,143,1,152,3,159,4],98:[138,2,141,12,154,1,160,1],93:[139,1],104:[140,2,149,7,159,4],101:[144,3,150,9,160,3],105:[149,9,160,3],106:[149,5,155,1,157,1,160,2],108:[150,2,154,2,158,1],109:[150,2,156,1,158,1,163,1],107:[151,5,157,1],110:[151,1,156,1],91:[152,1],92:[152,1]},11:{193:[268,2,287,1,292,1,296,1,299,2,305,1,313,1,319,2],199:[270,1,277,1,287,2,294,2,298,3,305,2,309,6,317,1,321,1],190:[273,2,287,2],191:[274,1,287,2,290,1],206:[274,1,286,2,304,5,318,2,321,1],192:[275,2,287,4,292,1,299,2,309,1,319,2],200:[276,1,294,5,306,6,316,2,321,1],201:[276,1,306,3,310,2,317,1],198:[277,1,287,2,293,2,297,1,301,3,307,1,310,2,314,4,320,1],186:[278,2],197:[278,1,282,2,288,2,291,1,293,5,300,1,302,2],187:[279,1],208:[281,1,299,1,301,1,304,6,320,2,323,2],195:[285,1,293,3,299,5,308,2,326,1],196:[287,2,293,4,300,1,305,1,308,2],202:[289,3,293,1,302,3,306,3,312,2,317,1,320,6],203:[290,2,301,2,306,5,315,1,322,4],194:[293,2,296,1,301,3,318,2,326,1],209:[298,1,301,7,309,1,320,4],212:[299,2,302,6,314,2,322,1],210:[300,8,321,2,324,1],211:[300,1,302,6,312,1,314,2],213:[302,4,311,1],217:[302,1,316,1],218:[302,1,316,1,326,1],220:[302,1,312,1],214:[303,1,305,4,310,2],184:[304,1],205:[304,5,316,4,321,1],207:[304,5,319,2,324,1],204:[306,4,315,5,322,2],216:[309,2],215:[310,1,315,1],219:[312,1]},12:{387:[537,2,592,2,610,1],398:[541,1,555,1,575,2,588,2,599,2,611,2,618,3,622,2,625,2,629,1],399:[541,1,588,3,596,2,599,1,611,1,618,3,622,2,625,2,634,2,643,1],380:[547,1],381:[548,2,575,2],382:[548,2],412:[549,1,573,2,608,8,637,3,642,1],413:[549,1,573,2,608,9,638,2],384:[551,2,579,3,619,1],402:[552,2,614,1,616,1,620,1,622,2,635,1],394:[556,1,565,2,579,1,582,2,589,2,600,1,605,2],372:[557,2],373:[557,3],374:[558,2],417:[562,2,598,1,602,2,608,8,618,2,640,3,646,2],395:[565,2,576,2,579,1,582,2,588,2,594,2,604,3],391:[570,2,587,1,589,3,599,2,602,2],385:[574,2,577,2,584,1,599,2,619,1,639,2],392:[575,2,591,1,610,2,617,2],404:[579,2,582,2,586,2,608,1,616,1,625,3,634,2,641,2,645,1],405:[579,2,582,1,605,2,608,1,613,2,616,1,626,2,641,2],383:[580,2],406:[580,1,582,1,603,2,613,4,620,2,649,2],386:[584,1,599,2,626,1,639,2],388:[586,1,602,2,637,2],389:[586,3,602,2,637,2],393:[586,1,588,2,591,3,600,1],390:[587,1,589,1,605,2,652,1],397:[587,1,605,3,614,2,622,1,628,3,633,2],396:[588,2,603,2,629,2,641,1],400:[592,1,595,1,597,1,615,4,620,1,632,1,634,2,643,1],401:[595,1,597,1,613,6,620,1,632,1,634,2],418:[596,2,602,14,618,2,640,3,646,2],425:[599,2,605,6,644,1],421:[600,2,603,13,648,2],422:[600,2,604,12,625,1],423:[600,2,604,3,608,8,625,1,629,2],420:[601,5,608,8,643,2,648,2],419:[602,4,608,8,619,1,642,3,646,2],436:[604,1,633,1,652,2],441:[604,2],424:[605,1,608,8],426:[605,7],427:[607,5,622,2],428:[607,1,612,1,622,2],368:[608,2],410:[608,8,633,2,637,2],411:[608,8,637,3,642,1],414:[608,9,638,2,648,2],415:[608,8,640,1,649,1],416:[608,9,647,2],409:[612,5,637,2],429:[612,1,614,4,621,1],407:[613,5,620,2,631,1,645,2],408:[613,6,631,1,637,2],433:[619,2],430:[621,1,630,1],403:[622,1,634,2],439:[625,1],440:[625,1],437:[652,2]}};
const aFin=(n,X,Y)=>{const l=FINS[n]?.[Y];if(l)for(let i=0;i<l.length;i+=2)if(X>=l[i]&&X<l[i]+l[i+1])return true;return false};
/* chaque tuile de 512 px pose d'abord un morceau du fond léger, puis du bloc de 1024 px le plus précis disponible */
const blocs=new Map(),prets=new Set(),bloc=u=>{let q=blocs.get(u);if(!q){q=new Promise((ok,ko)=>{const i=new Image();i.decoding='async';i.onload=()=>{prets.add(u);ok(i)};i.onerror=()=>{blocs.delete(u);ko(Error(u))};i.src=u});blocs.set(u,q)}return q};
const source=(c,n)=>{const f=2**(n-c.z),x=Math.floor(c.x*f),y=Math.floor(c.y*f),b=DISPO[n],X=x>>1,Y=y>>1,T=1024/f;if(b?x<b[0]||x>b[2]||y<b[1]||y>b[3]:!aFin(n,X,Y))return;const u=`img/${b?'':'f/'}w${n}-${X}-${Y}.webp`;return{u,css:`url(${u}) ${X*T-c.x*512}px ${Y*T-c.y*512}px / ${T}px ${T}px no-repeat`}};
/* écran à forte densité : un niveau de détail de plus */
const PLUS=devicePixelRatio>=1.5?1:0;
const Relief=L.GridLayer.extend({createTile(c,fin){const d=L.DomUtil.create('div','rel'),k=2**(c.z-5),fond=`url(img/fond.webp) ${3584*k-c.x*512}px ${2048*k-c.y*512}px / ${2560*k}px ${2048*k}px no-repeat`;let S=null,A='';
 for(let n=Math.min(12,Math.max(5,c.z+(c.z>7?PLUS:0)));n>4;n--){const q=source(c,n);if(!q)continue;if(!S){S=q;if(prets.has(q.u))break}else if(prets.has(q.u)){A=q.css+',';break}}
 if(!S){d.style.background=fond;setTimeout(()=>fin(null,d),0);return d}
 const net=()=>{d.style.background=S.css+','+fond};if(prets.has(S.u))net();else{d.style.background=A+fond;bloc(S.u).then(net,()=>setTimeout(()=>bloc(S.u).then(net,()=>0),1500))}setTimeout(()=>fin(null,d),0);return d},
 _getTiledPixelBounds(c){const b=L.GridLayer.prototype._getTiledPixelBounds.call(this,c),m=L.point(700,700);return L.bounds(b.min.subtract(m),b.max.add(m))}});
/* fond léger toujours présent : rien de vide ne doit se voir pendant un zoom */
map.createPane('fond').style.zIndex=150;L.imageOverlay('img/fond.webp',[[0,-22.5],[66.51326044311186,90]],{pane:'fond',className:'fond'}).addTo(map);
new Relief({tileSize:512,minZoom:3,maxZoom:12,keepBuffer:3,updateWhenZooming:true,updateInterval:60}).addTo(map);
setTimeout(()=>{const L0=[];for(const z of[6,7])for(let x=DISPO[z][0]>>1;x<=DISPO[z][2]>>1;x++)for(let y=DISPO[z][1]>>1;y<=DISPO[z][3]>>1;y++)L0.push(`img/w${z}-${x}-${y}.webp`);(async()=>{for(const u of L0)await bloc(u).catch(()=>0)})()},3500);
map.createPane('zones').style.zIndex=380;const cZone=L.layerGroup().addTo(map),cEt=L.layerGroup().addTo(map);
const cRoute=L.layerGroup().addTo(map),cPts=L.layerGroup().addTo(map),cAlt=L.layerGroup().addTo(map),cLien=L.layerGroup().addTo(map);
let marques=[];
/* si un déplacement animé est en cours, on le fige proprement avant de dessiner : sinon les nouveaux points sont calés sur l'ancienne vue */
let vol=false;map.on('movestart zoomstart',()=>{vol=true});map.on('moveend',()=>{vol=false});
const fige=()=>{if(!vol)return;if(map._animatingZoom)return map._onZoomTransitionEnd();map._stop();if(vol)map._moveEnd(true)};
const doux=matchMedia('(prefers-reduced-motion:reduce)').matches;
function desencombre(){const pris=[];for(const m of[...marques].sort((a,b)=>b.pr-a.pr)){const e=m.m.getTooltip()?.getElement();if(!e)continue;e.classList.remove('cache');const r=e.getBoundingClientRect();if(m.pr<90&&pris.some(p=>r.left<p.right+3&&r.right>p.left-3&&r.top<p.bottom+1&&r.bottom>p.top-1))e.classList.add('cache');else pris.push(r)}nomZones(pris);nommer(pris)}
/* tous les lieux : un point par emplacement, noms des plus cités selon la place libre */
map.createPane('tous').style.zIndex=390;map.createPane('noms').style.zIndex=640;map.getPane('noms').style.pointerEvents='none';
const cTous=L.layerGroup(),cNoms=L.layerGroup().addTo(map),toile=L.canvas({pane:'tous',padding:.3,tolerance:6});let GRP=[];const MEME={};
function grouper(){const m=new Map();for(const p of LIEUX){if(!p.c.length)continue;const k=p.c[0][0]+','+p.c[0][1];(m.get(k)||m.set(k,[]).get(k)).push(p)}
 GRP=[...m.values()].map(l=>{l.sort((a,b)=>b.r.length-a.r.length);l.forEach(p=>MEME[p.id]=l);return{ll:l[0].c[0].slice(0,2),l,n:l.reduce((s,p)=>s+p.r.length,0)}}).sort((a,b)=>b.n-a.n);
 for(const g of[...GRP].reverse())L.circleMarker(g.ll,{renderer:toile,pane:'tous',radius:g.n>40?5:g.n>8?4:3.2,color:'#fff',weight:1.2,fillColor:'#17495b',fillOpacity:.95,bubblingMouseEvents:false}).bindTooltip(g.l.slice(0,4).map(p=>esc(p.n)).join(', ')+(g.l.length>4?` et ${g.l.length-4} autres`:'')).on('click',()=>{stop();ouvre(g.l[0].id,false)}).addTo(cTous);
 basculeTous()}
function basculeTous(){E.tous&&E.mode!=='temps'?cTous.addTo(map):cTous.remove();$('#tous').setAttribute('aria-pressed',E.tous);desencombre()}
function nommer(pris){cNoms.clearLayers();if(!E.tous||E.mode==='temps')return;const z=map.getZoom(),o=map.getContainer().getBoundingClientRect(),B=map.getBounds(),deja=new Set(marques.map(m=>m.m.getLatLng().lat+','+m.m.getLatLng().lng));let k=0;const max=E.mode==='voyage'&&z<7?0:o.width<500?18:60;
 for(const g of GRP){if(k>=max)break;if(!B.contains(g.ll)||deja.has(g.ll+''))continue;const p=map.latLngToContainerPoint(g.ll),l=o.left+p.x+7,t=o.top+p.y-8,r={left:l,right:l+g.l[0].n.length*7+6,top:t,bottom:t+16};
  if(r.right>o.right||pris.some(q=>r.left<q.right+4&&r.right>q.left-4&&r.top<q.bottom+2&&r.bottom>q.top-2))continue;pris.push(r);k++;L.marker(g.ll,{pane:'noms',interactive:false,keyboard:false,icon:L.divIcon({className:'nom petit',iconSize:null,html:esc(g.l[0].n)})}).addTo(cNoms)}}
/* zones : royaumes, tribus, provinces, pays actuels */
const PAL=['#a80f3c','#6a3fa0','#8a5a00','#1f6b52','#c2410c','#0b6299','#8a1f78','#4d6b00','#b0326f','#2f4f94'];
let ZONES=[],ETEND={},zoneVue='';const cZN=L.layerGroup().addTo(map);
const dansA=(a,x,y)=>{let d=false;for(let i=0,j=a.length-1;i<a.length;j=i++){const[yi,xi]=a[i],[yj,xj]=a[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)d=!d}return d};
const dans=(P,[y,x])=>P.some(q=>dansA(q[0],x,y)&&!q.slice(1).some(h=>dansA(h,x,y)));
const quelle=(id,ll)=>ZONES.find(z=>z.id===id)?.z.find(z=>dans(z[4],ll));
function zoneAuto(){if(E.mode==='temps')return EPO[E.t].z;if(E.mode==='obj')return E.ob?EPO[OK[E.ob].t].z:'';if(E.mode==='gens')return E.ge?EPO[GK[E.ge].t].z:'';if(E.mode==='voyage')return V()?.zone||'';if(E.mode!=='lire'&&!(E.mode==='par'&&E.par!=null))return'';const[b,c]=E.mode==='par'?loc(PAR[E.par][2][0][0]):[E.b,E.c];
 if(b===0)return c>8&&c<11?'nations':c>10?'bronze':'nations';if(b<5)return'nouvelempire';if(b<8)return'tribus';if(b<10||b===10&&c<11||b===12||b===13&&c<9||b===18||b===19||b===21)return'davidique';if(b===10||b===11&&c<14||b===13&&c<27||[27,29].includes(b))return'deux';if(b===11&&c<23||b===13&&c<35||[22,31,32,33,35].includes(b))return'assyrie';if([11,13,23,24,25,26,30,34].includes(b))return'babylone';if([14,15,16,36,37,38].includes(b))return'perse';if(b>38&&b<43)return'jesus';return b>42?'romain':''}
function zones(){const id=E.mode==='temps'||E.zone==='auto'?zoneAuto():E.zone,k=id;const o=$('#zones option[value=auto]'),Z=ZONES.find(z=>z.id===id);if(o)o.textContent='Zones selon le récit'+(E.zone==='auto'&&Z?` : ${Z.n}`:'');
 if(k===zoneVue)return;fige();zoneVue=k;const vieux=[];cZone.eachLayer(l=>vieux.push(l));if(vieux.length&&E.mode==='temps'&&!doux){vieux.forEach(l=>l._path?.classList.add('part'));setTimeout(()=>vieux.forEach(l=>cZone.removeLayer(l)),420)}else cZone.clearLayers();map.closePopup();const L0=$('#legende');L0.hidden=!Z;if(Z){L0.innerHTML=`<summary>${esc(Z.n)}, ${esc(Z.d.charAt(0).toLowerCase()+Z.d.slice(1))}</summary><p>${esc(Z.note)}</p><p>Touchez une zone pour la connaître.</p>`;
  for(const z of Z.z)L.polygon(z[4],{pane:'zones',interactive:false,color:PAL[z[1]],weight:2.2,opacity:.9,dashArray:id==='actuel'?null:'7 4',fillColor:PAL[z[1]],fillOpacity:.17,smoothFactor:.6,className:E.mode==='temps'&&!doux?'vient':''}).addTo(cZone)}desencombre()}
function nomZones(pris){cZN.clearLayers();const Z=ZONES.find(z=>z.id===zoneVue);if(!Z)return;const o=map.getContainer().getBoundingClientRect(),t=o.width<500?12:14;
 for(const z of Z.z){let mx=0;for(const q of z[4]){const b=L.latLngBounds(q[0]),w=map.latLngToContainerPoint(b.getNorthEast()).x-map.latLngToContainerPoint(b.getSouthWest()).x;mx=Math.max(mx,w)}const mots=z[0].length*t*.68;if(mx<mots*.5)continue;const p=map.latLngToContainerPoint(z[2]);if(p.x<20||p.x>o.width-20||p.y<20||p.y>o.height)continue;
  for(const dy of[0,-20,20,-40,40]){if(Math.abs(dy)*2>mx)break;const x=o.left+p.x,y=o.top+p.y+dy,r={left:x-mots/2,right:x+mots/2,top:y-9,bottom:y+9};if(pris.some(q=>r.left<q.right+4&&r.right>q.left-4&&r.top<q.bottom+1&&r.bottom>q.top-1))continue;pris.push(r);
   L.marker(map.containerPointToLatLng([p.x,p.y+dy]),{pane:'noms',interactive:false,keyboard:false,icon:L.divIcon({className:'zn',iconSize:[mots+30,20],html:`<span style="color:${PAL[z[1]]};font-size:${t}px">${esc(z[0])}</span>`})}).addTo(cZN);break}}}
map.on('click',e=>{const Z=ZONES.find(z=>z.id===zoneVue);if(!Z)return;const z=quelle(Z.id,[e.latlng.lat,e.latlng.lng]);if(z)L.popup({maxWidth:260,autoPan:false}).setLatLng(e.latlng).setContent(`<b>${esc(z[0])}</b>${z[3]?`<br>${esc(z[3])}`:''}<br><small>${esc(Z.n)}, ${esc(Z.d.charAt(0).toLowerCase()+Z.d.slice(1))}</small>`).openOn(map)});
let dq=0;map.on('zoomend moveend',()=>{clearTimeout(dq);dq=setTimeout(desencombre,60)});map.on('zoomstart',()=>map.getPane('noms').classList.add('zoome'));map.on('zoomend',()=>map.getPane('noms').classList.remove('zoome'));
function point(ll,nom,o){const m=L.circleMarker(ll,{radius:o.r||6,color:'#fff',weight:2,fillColor:o.c||'#8d0a31',fillOpacity:1,bubblingMouseEvents:false,...o.st}).addTo(o.sur||cPts);m.bindTooltip(esc(nom),{permanent:true,direction:o.dir||'right',offset:[o.dir==='left'?-8:8,0],className:'nom'+(o.sel?' sel':'')});if(o.clic)m.on('click',o.clic);marques.push({m,pr:o.pr||1});return m}
function cadre(pts,max=9,anim=true){if(!pts.length)return;const bas=$('#frise').hidden?30:$('#frise').offsetHeight+24;map.invalidateSize();map.flyToBounds(L.latLngBounds(pts),{paddingTopLeft:[46,innerWidth>1080?120:60],paddingBottomRight:[70,bas],maxZoom:max,duration:.9,animate:anim&&!doux})}

/* ---------- voyages ---------- */
const V=()=>VOY[E.j],site=s=>SITES[s];
/* choix temporaires de l'utilisateur : voyage, puis lieu, donne le rang de l'option */
const CHX=new Map(),choixV=(j=V())=>CHX.get(j.id)||new Map(),choix=k=>E.mode==='voyage'?choixV().get(k):undefined;
const posL=(k,j=V())=>{const n=choixV(j).get(k);return n==null?site(k).ll:OPT[site(k).id][n].slice(2,4)};
const direct=(j,i)=>{const b=j.stops[i].s;if(!i)return[posL(b,j)];const a=j.stops[i-1].s,c=choixV(j);return[posL(a,j),...(c.has(a)||c.has(b)?[]:j.stops[i].via),posL(b,j)]};
/* chemins supposés (option) : tracés préparés pour les parcours d'origine, calculés sur place quand un lieu est déplacé */
let CHE=null;const CAL=new Map(),bouge=(j,i)=>{const c=choixV(j);return i>0&&(c.has(j.stops[i].s)||c.has(j.stops[i-1].s))},cleC=(j,i)=>j.stops[i].sea+'|'+direct(j,i).join('|');
const suppose=(j,i)=>!E.che||!i?null:bouge(j,i)?CAL.get(cleC(j,i)):CHE?.[j.id]?.[i];
/* trajet en bateau : rangs des points où l'on embarque et où l'on débarque */
const parEau=(j,i)=>{if(!j.stops[i].sea)return null;const t=suppose(j,i);return t?bouge(j,i)?t.mer:CHE._mer?.[j.id]?.[i]:null};
const trajet=(j,i)=>suppose(j,i)||direct(j,i);
async function prepare(j=V()){if(!E.che)return;try{const D=j.stops.map((s,i)=>i).filter(i=>bouge(j,i)&&!CAL.has(cleC(j,i))).map(i=>[cleC(j,i),direct(j,i),j.stops[i].sea]);const[C]=await Promise.all([js('chemins-3.json'),D.length?import('./chemins.js?v=36c2cb21').then(m=>m.charge()).then(m=>{for(const[k,t,mer]of D)CAL.set(k,m.chemin(t[0],t[t.length-1],t.slice(1,-1),mer))}):0]);CHE=C;E.cheKo=false}catch(e){E.cheKo=true;if(E.mode==='voyage')tete()}}
const manque=j=>E.che&&!E.cheKo&&(!CHE||j.stops.some((s,i)=>bouge(j,i)&&!CAL.has(cleC(j,i))));
async function chemins(){stop();E.che=!E.che;E.cheKo=false;garde();tete();$('#tete [data-a=chemins]')?.focus();await prepare();if(E.mode==='voyage'){frise();dessineVoyage(false)}}
async function choisir(k,n){stop();const j=V();if(!CHX.has(j.id))CHX.set(j.id,new Map());const c=CHX.get(j.id),o=OPT[site(k).id]?.[n];if(!o||map.distance(o.slice(2,4),site(k).ll)<1500)c.delete(k);else c.set(k,n);await prepare(j);if(E.mode==='voyage'&&V()===j)redessine()}
function redessine(){const f=!$('#fiche').hidden,y=$('#fiche').scrollTop,j=V();frise();dessineVoyage(false);if(f){fiche(E.lieu,E.slug);$('#fiche').scrollTop=y}cadre([...trajet(j,E.i),...(E.i<j.stops.length-1?trajet(j,E.i+1):[])],10.5)}
const modif=document.createElement('div');modif.className='modif';modif.hidden=true;$('#carte').append(modif);modif.onclick=e=>{if(e.target.closest('button')){CHX.delete(V().id);redessine()}};
const calerModif=()=>{modif.style.bottom=$('#frise').offsetHeight+10+'px'};new ResizeObserver(calerModif).observe($('#frise'));
function montreModif(){const n=E.mode==='voyage'?choixV().size:0;modif.hidden=!n;if(n){modif.innerHTML=`<span role="status">Tracé modifié : ${n} lieu${n>1?'x déplacés':' déplacé'}</span><button>Tracé d'origine</button>`;calerModif()}}
const km=a=>a.reduce((s,p,i)=>i?s+map.distance(a[i-1],p)/1000:0,0);
let jeu=null,pion=null;
function dessineVoyage(vue=true){
 fige(); cRoute.clearLayers();cPts.clearLayers();cAlt.clearLayers();cEt.clearLayers();marques=[];pion=null;const j=V();zones();
 j.stops.forEach((s,i)=>{if(!i)return;const t=trajet(j,i),fait=i<=E.i;
  L.polyline(t,{color:'#fff',weight:fait?7:5,opacity:fait?.95:.65,lineJoin:'round'}).addTo(cRoute);
  const m=parEau(j,i),trait=(q,mer)=>{if(q.length>1)L.polyline(q,{color:fait?'#b0123f':'#5b2b3a',weight:fait?4:2,opacity:fait?1:.75,dashArray:mer?'2 8':j.libre?'10 7':null,lineJoin:'round'}).addTo(cRoute)};
  if(m){trait(t.slice(0,m[0]+1));trait(t.slice(m[0],m[1]+1),1);trait(t.slice(m[1]))}else trait(t,s.sea)});
 const vus=new Map();j.stops.forEach((s,i)=>{if(!vus.has(s.s)||i===E.i)vus.set(s.s,i)});
 for(const[k,i]of vus){const s=site(k),sel=i===E.i,ll=posL(k);point(ll,s.n,{sel,r:sel?9:6,c:i<=E.i?'#b0123f':'#fff',st:i<=E.i?{}:{color:'#5b2b3a'},pr:sel?100:50-i,clic:()=>sel?ficheEtape():etape(i)});if(sel&&OPT[E.lieu])autres(E.lieu,ll)}montreModif();
 if(vue)cadre(E.i?trajet(j,E.i):j.stops.flatMap((s,i)=>trajet(j,i)),E.i?10.5:11);
 requestAnimationFrame(desencombre);
}
function frise(){
 const j=V(),i=E.i,s=j.stops[i];let tot=0;for(let k=1;k<=i;k++)tot+=km(trajet(j,k));const t=trajet(j,i),eau=parEau(j,i),d=km(t),f=n=>n<15?Math.max(1,Math.round(n)):Math.round(n/10)*10;
 $('#frise').innerHTML=`<div class="cmd"><button data-a="prec" ${i?'':'disabled'} aria-label="Étape précédente">Précédent</button><p><button class="nom" data-a="fiche" title="Ouvrir la fiche du lieu">${esc(site(s.s).n)}</button>. ${esc(s.t)}${i?(j.libre?`<br>Étape ${i+1} sur ${j.stops.length}, dans l'ordre du texte`:`<br>Environ ${f(d)} km ${eau?km(t.slice(eau[0],eau[1]+1))/d>.9?'en bateau':`dont ${f(km(t.slice(eau[0],eau[1]+1)))} en bateau`:s.sea?'surtout par mer':'par terre'}${suppose(j,i)?', par un chemin supposé':''}, ${f(tot)} km depuis le départ`):`<br>${j.stops.length} étapes`}</p><button class="jouer" data-a="jouer">${jeu?'Pause':'Parcourir'}</button><button data-a="suiv" ${i<j.stops.length-1?'':'disabled'} aria-label="Étape suivante">Suivant</button></div>
 <div class="etapes">${j.stops.map((x,k)=>`<button data-e="${k}" class="${k<=i?'fait':''}" ${k===i?'aria-current="step"':''}>${esc(site(x.s).n)}</button>`).join('')}</div>`;
 const c=$('#frise [aria-current]'),p=$('#frise .etapes');p.scrollLeft=c.offsetLeft-p.clientWidth/2+c.offsetWidth/2;
}
async function etape(i,{vue=true,hash=true}={}){
 const j=V();E.i=Math.max(0,Math.min(j.stops.length-1,i));const s=j.stops[E.i];[E.b,E.c]=s.r;E.v=[s.r[2],s.r[3]];E.ouv=null;E.lieu=site(s.s).id;E.slug=s.s;
 if(manque(j))prepare(j).then(()=>{if(E.mode==='voyage'&&V()===j&&!jeu){frise();dessineVoyage(false)}});
 frise();if(innerWidth>1080||!$('#fiche').hidden)fiche(E.lieu,s.s);if(vue)dessineVoyage();if(hash)ecrit();await texte();
}
function stop(){if(jeu){cancelAnimationFrame(jeu.raf);clearTimeout(jeu.t);jeu=null;if(E.mode==='temps'){const b=$('#frise .jouer');if(b)b.textContent='Défiler'}else frise()}}
async function joue(){
 if(jeu)return stop();const j=V();if(E.i>=j.stops.length-1){await etape(0)}jeu={};const J0=jeu;frise();
 const pas=()=>{if(jeu!==J0)return;if(E.i>=j.stops.length-1)return stop();const n=E.i+1,t=trajet(j,n),D=km(t),dur=doux?1:Math.min(5000,1400+D*2.2);
  cadre(t,10.5);pion=L.marker(t[0],{icon:L.divIcon({className:'',html:'<div class="pas"></div>',iconSize:[20,20]}),interactive:false,zIndexOffset:999}).addTo(cRoute);
  J0.t=setTimeout(()=>{const t0=performance.now();const im=async x=>{if(jeu!==J0)return;const p=Math.min(1,(x-t0)/dur);let r=p*D,k=1;for(;k<t.length-1;k++){const l=map.distance(t[k-1],t[k])/1000;if(r<=l)break;r-=l}
   const l=map.distance(t[k-1],t[k])/1000||1,q=Math.min(1,r/l);pion.setLatLng([t[k-1][0]+(t[k][0]-t[k-1][0])*q,t[k-1][1]+(t[k][1]-t[k-1][1])*q]);
   if(p<1)J0.raf=requestAnimationFrame(im);else{E.i=n;await etape(n,{vue:false});dessineVoyage(false);if(jeu===J0)J0.t=setTimeout(pas,3200)}};J0.raf=requestAnimationFrame(im)},doux?50:950)};
 pas();
}
$('#frise').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(E.mode==='temps'){if(b.dataset.a==='jouer')return defile();stop();return temps(b.dataset.e?+b.dataset.e:E.t+(b.dataset.a==='suiv'?1:-1))}if(b.dataset.a==='jouer')return joue();stop();if(b.dataset.a==='fiche')return ficheEtape();if(b.dataset.e)etape(+b.dataset.e);else etape(E.i+(b.dataset.a==='suiv'?1:-1))});

/* ---------- chronologie ---------- */
let EPO=[];
const LARGE=[[23.5,19],[43.5,53]],PRES=[[30.3,33.9],[33.6,36.9]];
function temps(i,{vue=false}={}){
 E.t=Math.max(0,Math.min(EPO.length-1,i));const x=EPO[E.t],Z=ZONES.find(z=>z.id===x.z);fige();
 cRoute.clearLayers();cPts.clearLayers();cAlt.clearLayers();cEt.clearLayers();marques=[];
 const vus=new Set();for(const[,ph,,s]of x.ev)if(s&&!vus.has(s)){vus.add(s);point(SITES[s].ll,SITES[s].n,{r:7,pr:90-vus.size,clic:()=>ouvre(SITES[s].id)})}
 zones();ecrit();
 const enS=document.activeElement?.id==='se';$('#tete').innerHTML=`<div class="rang" style="margin-bottom:8px"><select id="se" aria-label="Choisir une époque">${EPO.map((e,k)=>{const d=ZONES.find(z=>z.id===e.z).d;return`<option value="${k}" ${k===E.t?'selected':''}>${esc(e.n)}, ${esc(d.charAt(0).toLowerCase()+d.slice(1))}</option>`}).join('')}</select></div><div class="seg">${[['auto','Vue adaptée'],['large',"Tout l'Orient"],['pres','Pays de près']].map(b=>`<button data-pres="${b[0]}" aria-pressed="${E.pres===b[0]}">${b[1]}</button>`).join('')}</div>`;if(enS)$('#se').focus();
 $('#corps').innerHTML=`<p class="note epd">${esc(Z.d)}</p><h2 class="ept">${esc(x.n)}</h2><p>${esc(x.t)}</p>${x.ev.length?`<h3>Repères</h3><ul class="reperes">${x.ev.map(([d,ph,rf,s])=>`<li>${d?`<b>${esc(d)}</b>`:''}<span>${esc(ph)}${rf||s?'<br>':''}${rf?`<button data-g="${glob(rf[0],rf[1],rf[2])}">${refT(rf[0],rf[1],rf[2],rf[3])}</button>`:''}${s?`<button data-l="${SITES[s].id}">${esc(SITES[s].n)}</button>`:''}</span></li>`).join('')}</ul>`:''}
 ${objetsEpoque(E.t).length?`<h3>Objets de cette époque</h3>${rangO(objetsEpoque(E.t))}`:''}${blocG('Personnages de cette époque',gensEpoque(E.t))}${x.j.length?`<h3>Parcours de cette époque</h3><div class="puces">${x.j.map(k=>VOY.find(v=>v.id===k)).filter(Boolean).map(v=>`<button data-voy="${v.id}">${esc(v.n)}</button>`).join('')}</div>`:''}
 <h3>Sur la carte</h3><p>${esc(Z.note)}</p>${x.z==='actuel'?'':`<ul class="pays">${Z.z.map(z=>`<li><i style="background:${PAL[z[1]]}"></i><span><b>${esc(z[0])}.</b> ${esc(z[3])}</span></li>`).join('')}</ul>`}<p class="note">Les dates suivent la chronologie la plus courante. Avant David, elles sont très discutées. Les frontières sont des tracés simplifiés, pas des limites exactes.</p>`;$('#corps').scrollTop=0;
 const F=document.createElement('div'),cur=$('#curseur');F.innerHTML=`<div class="cmd"><button data-a="prec" ${E.t?'':'disabled'} aria-label="Époque précédente">Précédent</button><p><b>${esc(x.n)}.</b> ${esc(Z.d)}</p><button class="jouer" data-a="jouer">${jeu?'Pause':'Défiler'}</button><button data-a="suiv" ${E.t<EPO.length-1?'':'disabled'} aria-label="Époque suivante">Suivant</button></div>
 <div class="glisse"><input type="range" id="curseur" min="0" max="${EPO.length-1}" value="${E.t}" aria-label="Époque" aria-valuetext="${esc(x.n)}, ${esc(Z.d)}"></div><div class="etapes epoques">${EPO.map((e,k)=>`<button data-e="${k}" class="${k<=E.t?'fait':''}" ${k===E.t?'aria-current="step"':''} title="${esc(e.n)}">${e.a.startsWith('Aujourd')?'Auj.':esc(e.a)}</button>`).join('')}</div>`;
 /* le curseur reste en place : le recréer interromprait le geste en cours */
 if(cur){cur.value=E.t;cur.setAttribute('aria-valuetext',`${x.n}, ${Z.d}`);$('#frise .cmd').replaceWith(F.querySelector('.cmd'));$('#frise .etapes').replaceWith(F.querySelector('.etapes'))}else $('#frise').replaceChildren(...F.childNodes);
 const c=$('#frise [aria-current]'),p=$('#frise .etapes');p.scrollLeft=c.offsetLeft-p.clientWidth/2+c.offsetWidth/2;
 const pr=E.pres==='auto'?['tribus','davidique','deux','hasmonee','jesus'].includes(x.z):E.pres==='pres';if(vue||pr!==E.vuP){E.vuP=pr;cadre(pr?PRES:x.z==='romain'&&E.pres==='auto'?[[30,9],[44,44]]:LARGE,pr?9:7)}requestAnimationFrame(desencombre)}
function defile(){if(jeu)return stop();if(E.t>=EPO.length-1)E.t=-1;const J0=jeu={};const pas=()=>{if(jeu!==J0)return;if(E.t>=EPO.length-1)return stop();temps(E.t+1);J0.t=setTimeout(pas,3000)};pas()}
$('#frise').addEventListener('input',e=>{if(e.target.id!=='curseur')return;const v=+e.target.value;stop();temps(v);$('#curseur')?.focus()});

/* ---------- texte ---------- */
const parts=t=>t?t.split('¦').map(x=>{const m=x.match(/^(\d+)\.(\d+)\|/);return m?{l:m[1]+'.'+m[2],t:x.slice(m[0].length)}:{t:x}}):[];
const brut=t=>parts(t).map(p=>p.t).join(' ');
const MOT=/[A-Za-zÀ-ÖØ-öø-ÿœŒ]+/g;
const regex=new Map();
function formes(ids,v){const L=[];for(const id of ids){const p=PID[id];for(const f of(p.f[v]||p.f.lsg||[]))L.push([f,id])}return L.sort((a,b)=>b[0].length-a[0].length)}
function habille(t,ids,v,mots=true){
 const F=formes(ids,v),bouts=[];let reste=[{t}];
 for(const[f,id]of F){let r=regex.get(f);if(!r){r=new RegExp('(?<![\\wÀ-ÿ])'+f.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![\\wÀ-ÿ])','g');regex.set(f,r)}
  reste=reste.flatMap(x=>{if(x.id)return[x];const o=[];let p=0;for(const m of x.t.matchAll(r)){if(m.index>p)o.push({t:x.t.slice(p,m.index)});o.push({t:m[0],id});p=m.index+m[0].length}if(p<x.t.length)o.push({t:x.t.slice(p)});return o})}
 return reste.map(x=>x.id?`<button class="pl" data-l="${x.id}">${esc(x.t)}</button>`:mots?x.t.replace(/[A-Za-zÀ-ÖØ-öø-ÿœŒ]+|[&<>"]/g,m=>m.length<3?esc(m):`<span class="w">${m}</span>`):esc(x.t)).join('');
}
const verset=(t,v,ids)=>parts(t).map(p=>(p.l?`<span class="lab">(${p.l}) </span>`:'')+habille(p.t,ids,v)).join(' ')||'<span class="lab">Pas de verset séparé ici : texte réuni au verset voisin, ou absent de cette version.</span>';
const CREDITS=`<details class="note"><summary>Sources et licences</summary><p>Textes du domaine public : Louis Segond 1910 (dépôt midvash/bible-data), et les autres versions, sauf la néo-Crampon (dépôt scrollmapper/bible_databases). Ostervald : domaine public, eBible.org. Lecture audio : voix de synthèse calculée par votre navigateur, Pocket TTS de Kyutai (CC BY 4.0), conversion ONNX de Vincweb. La Berean Standard Bible est dans le domaine public depuis 2023. <b>Sainte Bible néo-Crampon Libre</b> : © 2022 Fraternité de Tibériade, <a href="https://ebible.org/francl/" target="_blank" rel="noopener">eBible.org</a>, licence <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.fr" target="_blank" rel="noopener">CC BY-SA 4.0</a>. Modifications faites ici : versets renumérotés sur la Segond, guillemets et apostrophes simplifiés, titres et notes de l'éditeur retirés. Le texte ainsi adapté reste sous la même licence. La numérotation des autres versions a été alignée automatiquement sur celle de Segond. Le numéro d'origine est indiqué entre parenthèses quand il diffère. Dans la Septante, dont l'ordre et le contenu diffèrent parfois de l'hébreu, quelques versets peuvent être mal placés. Les livres et ajouts absents de la Segond ne sont pas affichés.</p><p>Mots grecs et hébreux : STEPBible.org (CC BY 4.0). Dictionnaire de Strong : Open Scriptures (CC BY-SA). <b>Numéros Strong de la Segond</b> : © <a href="https://concordance.bible/" target="_blank" rel="noopener">Concordances et Traductions de la Bible</a>, licence <a href="https://creativecommons.org/licenses/by-nc-nd/4.0/deed.fr" target="_blank" rel="noopener">CC BY-NC-ND 4.0</a>, fichiers non modifiés. Dans les autres versions, le lien entre un mot et son numéro Strong est calculé. Septante grecque : édition de Swete, First1KGreek et nathans/lxx-swete (CC BY-SA 4.0), mots rattachés aux numéros de Strong grâce aux lemmes de l'Open Scriptures Septuagint Project (CC BY 4.0). Environ 7 mots sur 100, absents du Nouveau Testament, n'ont pas de numéro. Pour l'Ecclésiaste, qui manque dans cette copie, les mots sont donnés sous leur forme de dictionnaire. Daniel suit la version de Théodotion. Le lien entre un mot traduit et son mot hébreu ou grec est calculé automatiquement, il peut se tromper. Sens en français des mots les plus employés : rédigés pour cet atlas, sans relecture par un spécialiste. Lieux, étendue des régions et références croisées : OpenBible.info (CC BY 4.0). Récits parallèles : liste établie pour cet atlas. Pays actuels : Natural Earth ; rivières et lacs de près : © contributeurs OpenStreetMap (ODbL), par Overture Maps. Tribus, royaumes et empires : tracés simplifiés dessinés pour cet atlas, à prendre comme des ordres de grandeur. Relief : Mapzen Terrain Tiles (SRTM, GMTED2010, ETOPO1). Côtes et fleuves : Natural Earth. Images : Copernicus Sentinel-2, données modifiées. Photos des lieux : Wikimedia Commons, sélection et recadrage d'OpenBible.info. Photos des objets : Wikimedia Commons, sauf la lettre de Lakis (British Museum, usage non commercial). Auteur et licence sont indiqués sur chaque fiche.</p><p>La carte montre les côtes et les fleuves actuels. Certains ports antiques, comme Éphèse et Milet, étaient alors en bord de mer. Les tracés des voyages sont indicatifs. Les chemins supposés sont calculés d'après le relief et les routes antiques de l'Ancient World Mapping Center (Barrington Atlas, licence ODbL).</p></details>`;
let tour=0;
/* ---------- lecteur audio ---------- */
let LEC=null;const AL={E,LIV,LANGV,grille:null,refT:(...a)=>refT(...a),chap:(...a)=>chap(...a),brut:t=>brut(t),va:(b,c)=>va(b,c),moi:0,repere:()=>{noteRepere();const v=repere;repere=null;return v}};
function ecoute(){AL.grille=grille;import('./lecteur.js?v=e8ee3a49').then(m=>{LEC=m;m.ouvre(AL)},()=>{$('#becoute')?.setAttribute('title','Le lecteur n\'a pas pu être chargé. Réessayez.')})}
async function texte(){
 peau();LEC?.change();if(E.mode==='lire'&&E.roman)return roman();
 const n=++tour,{b,c}=E;tete();zones();cLien.clearLayers();let A,B;
 try{[A,B]=await Promise.all([chap(E.v1,b,c),E.duo?chap(E.v2,b,c):0])}catch(e){$('#corps').innerHTML='<p class="note">Le texte n\'a pas pu être chargé.</p><button class="bt" data-a="re">Réessayer</button>';return}
 if(n!==tour)return;const N=grille[b][c],ids=new Set();let h='';
 for(let v=0;v<N;v++){const g=glob(b,c,v),L=PV.get(g)||[];L.forEach(x=>ids.add(x));const ici=E.v&&v>=E.v[0]&&v<=E.v[1],rc=(PDEB.get(g)||[]).map(([i,k])=>`<div class="recit"><b>${esc(PAR[i][0])}</b>${PAR[i][2].map((x,j)=>j===k?'':`<button data-g="${x[0]}">${refP(x)}</button>`).join('')}<button class="cmp" data-par="${i}">Comparer</button></div>`).join(''),nv=`<button class="nv" data-v="${v}" aria-expanded="${E.ouv===v}" aria-label="Verset ${v+1}, mots grecs ou hébreux et textes liés">${v+1}</button>`,bl=(t,v)=>`<p class="v${ici?' ici':''}"${LANGV[v]?` lang="${LANGV[v]}"`:''}>${t}</p>`;
  h+=rc;h+=E.duo?`<div class="paire" id="v${v}">${bl(nv+verset(A[v],E.v1,L),E.v1)}${bl(verset(B[v],E.v2,L),E.v2)}</div>`:`<div id="v${v}">${bl(nv+verset(A[v],E.v1,L),E.v1)}</div>`;
  if(E.ouv===v)h+=`<div class="orig" id="orig"><span class="note">Chargement…</span></div><div class="liens" id="liens"></div>`}
 const pl=[...ids].map(i=>PID[i]);
 $('#corps').innerHTML=(E.duo?`<div class="paire note"><b>${COURT[E.v1]}</b><b>${COURT[E.v2]}</b></div>`:'')+(E.mode==='lire'&&pl.length?`<div class="puces">${pl.map(p=>`<button data-l="${p.id}">${esc(p.n)}</button>`).join('')}</div>`:'')+(E.mode==='lire'&&gensChap(b,c).length?`<details class="note lo"><summary>Personnages de ce chapitre</summary><div class="puces" style="margin-top:6px">${gensChap(b,c).slice(0,24).map(puceG).join('')}</div></details>`:'')+(E.mode==='lire'&&objetsChap(b,c).length?`<details class="note lo" ${matchMedia('(max-width:640px)').matches?'':'open'}><summary>Objets archéologiques liés à ce chapitre</summary>${rangO(objetsChap(b,c))}</details>`:'')+h+`<p class="note">Touchez un numéro de verset pour voir les mots grecs ou hébreux et les textes liés, un mot pour voir le mot hébreu ou grec et son numéro de Strong, un lieu pour sa fiche.</p>${CREDITS}`;
 if(E.mode==='lire')carteLieux(pl.map(p=>[p.id,1]),`${LIV[b]}`);
 if(E.ouv!=null){original();liens()}
 const cible=E.v&&$('#corps #v'+E.v[0]);const rp=repere!=null&&E.ouv==null&&$('#corps #v'+repere);repere=null;$('#corps').scrollTop=rp?Math.max(0,rp.offsetTop-14):cible&&E.ouv==null?Math.max(0,cible.offsetTop-14):E.ouv!=null?defil:0;
}
let defil=0;
async function original(){
 const{b,c,ouv}=E,g=OG.findIndex(x=>b<=x)+1;let R;try{R=await js(`original-${g}.json`)}catch(e){return}
 const el=$('#orig');if(!el||E.ouv!==ouv)return;const w=R.find(r=>r[0]===b&&r[1]===c)?.[2][ouv]||[];if(b<39)el.dir='rtl';
 el.innerHTML=w.map(x=>{const[m,t,s,gl]=x.split('\t');return`<button ${s?`data-s="${s}"`:''}><b lang="${b<39?'he':'grc'}">${esc(m)}</b><i>${esc(t)}</i>${esc(gl)}<br><small>${s}</small></button>`}).join('')||'<span class="note">Pas de texte original pour ce verset.</span>';
 if(b<39&&!$('#sep')){el.insertAdjacentHTML('afterend','<details class="note" id="sep"><summary>Ce verset dans la Septante grecque</summary><p>Chargement…</p></details>');
  $('#sep').addEventListener('toggle',async e=>{const d=e.target;if(!d.open||d.fait)return;d.fait=1;const x=off[b][c]+ouv;try{await septs(gdu(b));const W=motsS(x);d.lastElementChild.outerHTML=W.length?`<div>${refS(x)?`Numéro dans la Septante : ${refS(x)}`:''}<p class="ori" lang="grc">${W.map(([w,k])=>k?`<span data-s="G${k}">${esc(w)}</span>`:esc(w)).join(' ')}</p>Touchez un mot pour voir ses emplois dans la Septante et le Nouveau Testament.</div>`:'<p>Ce verset manque dans la Septante.</p>'}catch(z){d.fait=0;d.lastElementChild.textContent='Le texte n\'a pas pu être chargé. Refermez puis rouvrez.'}})}
}
/* ---------- mode roman : le texte seul, en paragraphes, chapitre après chapitre ---------- */
let suite=null,repere=null;
const peau=()=>{const o=E.mode==='lire'&&!!E.roman;document.body.classList.toggle('roman',o);document.body.classList.toggle('sansch',o&&!!E.sansch);document.body.style.setProperty('--gros',[17,19,21,24,28][E.gros??1]+'px')};
const POEME=(b,c)=>[18,19,21,24].includes(b)||b===17&&c>1&&c<41;
const DEBUT=/^(Après|Or,?|Alors|Cependant|Lorsque?|Quand|Ensuite|Puis|Au bout|Voici (les|la|le|l'|ce)|En ces? |Dans ce temps|Le lendemain|Le jour|Le soir|Le matin|(Et )?[Ii]l arriva|Vers |Comme |Pendant |Dès |De là|Tandis)\b/,PARLE=/^.{0,60}?\b(dit|dirent|répondit|répondirent|reprit|s'écria|s'écrièrent)\b[^.:]{0,70}:/;
/* les versions n'ont pas de paragraphes : on coupe en fin de phrase, quand un récit ou une prise de parole commence */
function alineas(V,poeme,fr){const R=[];let p=[],n=0,av='';V.forEach((t,v)=>{if(!t)return;if(p.length&&(poeme||/[.!?»"”]\s*$/.test(av)&&(n>520||fr&&(n>200&&DEBUT.test(t)||n>140&&PARLE.test(t))))){R.push(p);p=[];n=0}p.push([v,t]);n+=t.length;av=t});if(p.length)R.push(p);return R}
const vers=t=>t.replace(/([,;:.!?])\s+(?=[A-ZÀÂÇÉÈÊÎÔ])(?!(Éternel|Eternel|Dieu|Seigneur|Israël|Sion|Jérusalem|David|Juda|Jacob)\b)/g,'$1\n');
async function chapitreR(b,c){
 const V=(await chap(E.v1,b,c)).map(brut),lg=LANGV[E.v1]||'fr',fr=lg==='fr',po=POEME(b,c),typo=t=>fr?t.replace(/\s*([:;!?])/g,'\u202f$1'):t;
 const P=alineas(V,po,fr),une=grille[b].length===1;
 return`<section class="chr${po?' poeme':''}" data-c="${c}" lang="${lg}">${c?'':`<h2>${esc(LIV[b])}</h2>`}${une?'':`<h3>${b===18?'Psaume':'Chapitre'} ${c+1}</h3>`}${P.length?P.map(p=>`<p>${p.map(([v,x])=>`<span id="r${c}-${v}"${E.v&&c===E.c&&v>=E.v[0]&&v<=E.v[1]?' class="ici"':''}>${esc(typo(po&&E.v1==='lsg'?vers(x):x))}</span>`).join(' ')}</p>`).join(''):'<p class="note">Ce chapitre est absent de cette version. Choisissez-en une autre en haut de la page.</p>'}</section>`}
async function roman(){
 const n=++tour,{b,c}=E;tete();cLien.clearLayers();const el=$('#corps');let h;
 try{h=await chapitreR(b,c)}catch(e){if(n===tour)el.innerHTML='<p class="note">Le texte n\'a pas pu être chargé.</p><button class="bt" data-a="re">Réessayer</button>';return}
 if(n!==tour)return;suite={n,b,c,a:c,occupe:false,occA:false};el.innerHTML=`<div id="debr"></div><div id="livre">${h}</div><div id="finr"></div>`;
 const v=E.v?E.v[0]:repere,s=v&&$(`#r${c}-${v}`);repere=null;el.scrollTop=s?Math.max(0,s.offsetTop-90):0;avance();recule()}
/* ajoute le chapitre précédent quand on remonte, sans faire bouger les lignes à l'écran */
let yLu=0;async function recule(){const s=suite,el=$('#corps');if(!s||s.occA||s.n!==tour||!document.body.classList.contains('roman'))return;
 const garde0=f=>{const h=el.scrollHeight,y=el.scrollTop;f();const e=el.scrollHeight-h;el.scrollTop=y+e;yLu+=e};
 if(!s.a){if(s.b&&!$('#debr').innerHTML)garde0(()=>{$('#debr').innerHTML=`<button class="bt" data-a="livrep">Livre précédent : ${esc(LIV[s.b-1])}</button>`});return}
 if(el.scrollTop>1500)return;s.occA=true;
 try{const h=await chapitreR(s.b,s.a-1);if(s.n!==tour)return;s.a--;garde0(()=>$('#livre').insertAdjacentHTML('afterbegin',h))}catch(e){s.occA=false;return}
 s.occA=false;recule()}
/* ajoute le chapitre suivant du livre quand on approche de la fin */
async function avance(){const s=suite,el=$('#corps');if(!s||s.occupe||s.n!==tour||!document.body.classList.contains('roman'))return;
 if(s.c>=grille[s.b].length-1){if(!$('#finr').innerHTML)$('#finr').innerHTML=s.b<65?`<button class="bt" data-a="livre">Livre suivant : ${esc(LIV[s.b+1])}</button>`:'<p class="note">Fin de la Bible.</p>';return}
 if(el.scrollHeight-el.scrollTop-el.clientHeight>1500)return;s.occupe=true;
 try{const h=await chapitreR(s.b,s.c+1);if(s.n!==tour)return;s.c++;$('#livre').insertAdjacentHTML('beforeend',h)}catch(e){if(s.n===tour)$('#finr').innerHTML='<button class="bt" data-a="suiter">Charger la suite</button>';return}
 s.occupe=false;avance()}
const enTete=()=>{const y=$('#corps').scrollTop+100;let k=null;for(const s of $$('.chr'))if(s.offsetTop<=y)k=s;return k};
/* verset lu en ce moment, pour rester au même endroit quand l'affichage change */
function noteRepere(){const y=$('#corps').scrollTop+(document.body.classList.contains('roman')?88:10);let v=null;for(const s of $$(document.body.classList.contains('roman')?`#corps [id^="r${E.c}-"]`:'#corps [id^=v]')){if(s.offsetTop>y&&v!=null)break;v=+s.id.replace(/^r\d+-|^v/,'');if(s.offsetTop>=y)break}repere=v}
let trait=0;$('#corps').addEventListener('scroll',()=>{if(trait||!document.body.classList.contains('roman'))return;trait=requestAnimationFrame(()=>{trait=0;if(!document.body.classList.contains('roman'))return;const k=enTete();if(k&&+k.dataset.c!==E.c){E.c=+k.dataset.c;E.v=null;tete();ecrit()}avance();recule()})},{passive:true});
const MAA=document.createElement('div');MAA.id='maa';MAA.hidden=true;MAA.setAttribute('role','group');MAA.setAttribute('aria-label','Réglages du texte');
MAA.innerHTML='<div><span>Taille du texte</span><span class="tailles"><button class="bt" data-a="petit" aria-label="Texte plus petit">A−</button><button class="bt" data-a="grand" aria-label="Texte plus grand">A+</button></span></div><button class="int" role="switch" data-a="chap"><span>Afficher les chapitres</span><i></i></button>';document.body.append(MAA);
function majAa(){MAA.querySelector('[data-a=petit]').disabled=E.gros<=0;MAA.querySelector('[data-a=grand]').disabled=E.gros>=4;MAA.querySelector('.int').setAttribute('aria-checked',!E.sansch)}
function menuAa(o){MAA.hidden=!o;const b=$('#baa');b?.setAttribute('aria-expanded',o);if(!o||!b)return;majAa();const r=b.getBoundingClientRect();MAA.style.top=r.bottom+6+'px';MAA.style.left=Math.max(8,Math.min(innerWidth-MAA.offsetWidth-8,r.right-MAA.offsetWidth))+'px'}
MAA.addEventListener('click',e=>{const b=e.target.closest('button');if(b)gestesR(b.dataset.a)});
addEventListener('pointerdown',e=>{if(!MAA.hidden&&!MAA.contains(e.target)&&!e.target.closest?.('#baa'))menuAa(false)});addEventListener('resize',()=>MAA.hidden||menuAa(false));addEventListener('hashchange',()=>MAA.hidden||menuAa(false));
addEventListener('keydown',e=>{if(e.key==='Escape'&&!MAA.hidden){menuAa(false);$('#baa')?.focus()}});
function gestesR(a){
 if(a==='ecoute'){ecoute();return true}if(a==='chemins'){chemins();return true}if(a==='plein'){pleinE(true);return true}
 if(a==='roman'){noteRepere();E.roman=!E.roman;E.v=E.ouv=null;garde();mode('lire')}
 else if(a==='aa'){menuAa(MAA.hidden)}
 else if(a==='petit'||a==='grand'||a==='chap'){noteRepere();const v=repere;if(a==='chap')E.sansch=!E.sansch;else E.gros=Math.max(0,Math.min(4,E.gros+(a==='grand'?1:-1)));garde();majAa();peau();tete();const s=$(`#r${E.c}-${v}`);if(s)$('#corps').scrollTop=Math.max(0,s.offsetTop-88);repere=null;avance()}
 else if(a==='livre')va(E.b+1,0);else if(a==='livrep')va(E.b-1,grille[E.b-1].length-1);else if(a==='suiter'){$('#finr').innerHTML='';suite.occupe=false;avance()}
 else return false;return true}

/* ---------- références croisées ---------- */
let PAR=[];const PDEB=new Map(),RV={};
const refP=([x,k])=>{const[b,c,v]=loc(x),[,d,w]=loc(x+k);return d===c?refT(b,c,v,w):`${refT(b,c,v)} à ${d+1}.${w+1}`};
async function renvois(x){const[b,c,v]=loc(x),g=gdu(b);if(!RV[g])RV[g]=js(`renvois-${g+1}.json`).then(R=>new Map(R.map(r=>[r[0]+':'+r[1],r[2]]))).catch(e=>{delete RV[g];throw e});const L=(await RV[g]).get(b+':'+c)?.[v]||'';return L?L.split(' ').map(t=>{const[p,k]=t.split(':');return[parseInt(p,36),k?parseInt(k,36):0]}):[]}
/* texte d'un verset dans la version choisie, ou dans Segond si elle ne l'a pas */
async function dit(x){const[b,c,v]=loc(x);let u=E.v1;await groupe(u,gdu(b));let t=TXT[u]?.[b]?.[c]?.[v];if(!t){u='lsg';await groupe(u,gdu(b));t=TXT[u][b][c][v]}return{t,u}}
async function liens(){
 const{b,c,ouv}=E,n=tour,x0=glob(b,c,ouv),la=()=>n===tour&&E.ouv===ouv&&$('#liens');let R;
 try{R=await renvois(x0)}catch(e){if(la())$('#liens').innerHTML='<p class="note">Les textes liés n\'ont pas pu être chargés.</p>';return}
 if(!la())return;const el=$('#liens');if(!R.length){el.innerHTML='<p class="note">Aucun texte lié répertorié pour ce verset.</p>';return}
 const L=R.slice(0,E.nl||6),ici=new Set(PV.get(x0)||[]),lieux=new Map();
 for(const[x,k]of L)for(let i=x;i<=x+k;i++)for(const id of PV.get(i)||[])if(PID[id].c.length&&!ici.has(id))lieux.set(id,[...(lieux.get(id)||[]),refP([x,k])]);
 const T=await Promise.all(L.map(([x])=>dit(x).catch(()=>null)));if(!la())return;
 el.innerHTML=`<h3>Textes liés</h3>${L.map((r,i)=>`<div class="res"><button data-g="${r[0]}">${refP(r)}</button><p>${T[i]?habille(brut(T[i].t),PV.get(r[0])||[],T[i].u,false)+(r[1]?' […]':''):''}</p></div>`).join('')}${R.length>L.length?`<button class="bt" data-a="plusl">Voir les ${R.length} textes liés</button>`:''}${lieux.size?`<p class="note">${lieux.size>1?`${lieux.size} lieux de ces textes sont entourés`:'Un lieu de ces textes est entouré'} en orange sur la carte. <button class="bt" data-a="cadrel">Cadrer la carte</button></p>`:''}<p class="note">Du plus au moins recommandé par les lecteurs d'OpenBible.info.</p>`;
 cLien.clearLayers();E.pl=[];for(const[id,rf]of lieux){const ll=PID[id].c[0].slice(0,2);E.pl.push(ll);L_(ll,`${esc(PID[id].n)}<br>${esc([...new Set(rf)].slice(0,4).join(', '))}`,id)}
}
const L_=(ll,t,id)=>L.circleMarker(ll,{radius:10,color:'#e07b00',weight:3,fill:true,fillOpacity:.01,bubblingMouseEvents:false}).bindTooltip(t,{direction:'top'}).on('click',()=>ouvre(id)).addTo(cLien);
/* ---------- récits parallèles ---------- */
async function recits(){
 const n=++tour,el=$('#corps'),i=E.par;cLien.clearLayers();$('main').classList.toggle('comp',i!=null);map.invalidateSize();
 if(i==null){
  $('#tete').innerHTML=`<div class="rang"><input id="qp" type="search" autocomplete="off" placeholder="Chercher un récit ou un livre, par exemple tempête" aria-label="Chercher un récit parallèle" value="${esc(E.qp||'')}"></div>`;return listeR()}
 const[t,g,P]=PAR[i];$('#tete').innerHTML=`<div class="rang"><button class="bt" data-a="lpar">Tous les récits</button><span style="flex:1"></span><button class="bt" data-par="${i-1}" ${i?'':'disabled'} aria-label="Récit précédent">‹</button><button class="bt" data-par="${i+1}" ${i<PAR.length-1?'':'disabled'} aria-label="Récit suivant">›</button></div><h2>${esc(t)}</h2>`;
 el.innerHTML='<p class="note">Chargement des textes…</p>';let D;
 try{D=await Promise.all(P.map(([x,k])=>Promise.all(Array.from({length:k+1},(_,j)=>dit(x+j)))))}catch(e){if(n===tour)el.innerHTML='<p class="note">Les textes n\'ont pas pu être chargés.</p><button class="bt" data-a="re">Réessayer</button>';return}
 if(n!==tour)return;const m=new Map();P.forEach(([x,k],q)=>{for(let y=x;y<=x+k;y++)for(const id of PV.get(y)||[]){if(!m.has(id))m.set(id,new Map());const o=m.get(id);o.set(q,(o.get(q)||0)+1)}});
 const liv=q=>loc(P[q][0])[0],nom=q=>P.filter((_,k)=>liv(k)===liv(q)).length>1?refP(P[q]):LIV[liv(q)];
 el.innerHTML=`<div class="cols" style="--n:${P.length}" tabindex="0" aria-label="Textes en colonnes">${P.map((p,q)=>`<section><button class="tcol" data-g="${p[0]}" title="Ouvrir le chapitre">${refP(p)}</button>${D[q].some(o=>o.u!==E.v1)?`<p class="note">Texte de Segond : absent de ${esc(COURT[E.v1])}.</p>`:''}${D[q].map((o,j)=>{const y=p[0]+j,[,c,v]=loc(y);return`<p class="v"${LANGV[o.u]?` lang="${LANGV[o.u]}"`:''}><span class="lab">${j&&v?'':c+1+'.'}${v+1} </span>${habille(brut(o.t),PV.get(y)||[],o.u,false)}</p>`}).join('')}</section>`).join('')}</div>
 ${m.size?`<h3>Lieux cités</h3><div class="cites">${[...m].sort((a,b)=>b[1].size-a[1].size).map(([id,o])=>`<button data-l="${id}"><b>${esc(PID[id].n)}</b><span>${[...new Set([...o.keys()].map(nom))].join(', ')}</span></button>`).join('')}</div>`:'<p class="note">Aucun lieu précis n\'est nommé dans ces textes.</p>'}<p class="note">Touchez une référence pour ouvrir le chapitre. Les textes sont rapprochés par épisode. Leur ordre et leurs détails peuvent différer d'un livre à l'autre.</p>`;el.scrollTop=0;
 if(m.size)carteLieux([...m].map(([id,o])=>[id,1]),'');else carteVide();
}
function listeR(){
 const q=sansAcc((E.qp||'').trim()),R=PAR.map((p,i)=>[p,i]).filter(([p])=>!q||sansAcc(p[0]+' '+p[2].map(refP).join(' ')).includes(q)),G=[...new Set(R.map(x=>x[0][1]))];
 $('#corps').innerHTML=`<p class="note">${q?`${R.length} récit${R.length>1?'s':''}`:`${PAR.length} récits racontés dans plusieurs livres, à lire en colonnes.`}</p>${G.map(g=>`<h3>${esc(g)}</h3><div class="mots">${R.filter(x=>x[0][1]===g).map(([p,i])=>`<button data-par="${i}"><span>${esc(p[0])}<br><span class="n">${p[2].map(refP).join(', ')}</span></span></button>`).join('')}</div>`).join('')}`;$('#corps').scrollTop=E.yp||0;carteVide()}
function recit(i){stop();if(E.mode==='par'&&E.par==null)E.yp=$('#corps').scrollTop;E.par=i;mode('par')}
function tete(){
 const T=$('#tete');
 if(E.mode==='voyage'){const j=V();T.innerHTML=`<div class="rang"><select id="sv" aria-label="Choisir un voyage">${[...new Set(VOY.map(x=>x.g))].map(g=>`<optgroup label="${esc(g)}">${VOY.map((x,i)=>x.g===g?`<option value="${i}" ${i===E.j?'selected':''}>${esc(x.n)} : ${esc(x.long)}</option>`:'').join('')}</optgroup>`).join('')}</select><button class="bt bche" data-a="chemins" aria-pressed="${!!E.che}" title="Faire suivre aux traits un chemin plausible plutôt qu'une ligne droite">Chemins<span> supposés</span></button></div><p class="note"><b>${esc(j.d)}.</b> ${esc(j.note)}</p>${E.che&&E.cheKo?'<p class="note" role="alert">Les chemins supposés n\'ont pas pu être chargés. Certains traits restent droits.</p>':E.che?`<details class="note"><summary>Chemins supposés, calculés pour cet atlas</summary><p>Chaque trait suit le passage le plus facile entre deux étapes, d'après le relief, les fleuves, les déserts et les routes antiques connues, surtout romaines. C'est une possibilité, pas l'itinéraire réel. Si vous déplacez un lieu, le chemin est recalculé.</p></details>`:''}<h2>${refT(E.b,E.c,E.v[0],E.v[1])}</h2>`}
 else if(E.mode==='lire'){T.innerHTML=`<div class="rang"><button class="bt" data-a="cprec" aria-label="Chapitre précédent" ${E.b||E.c?'':'disabled'}>‹</button><select id="sb" aria-label="Livre">${LIV.map((x,i)=>`<option value="${i}" ${i===E.b?'selected':''}>${x}</option>`).join('')}</select><select id="sc" aria-label="Chapitre" style="flex:0 1 84px">${grille[E.b].map((x,i)=>`<option value="${i}" ${i===E.c?'selected':''}>${i+1}</option>`).join('')}</select><button class="bt" data-a="csuiv" aria-label="Chapitre suivant" ${E.b===65&&E.c===21?'disabled':''}>›</button><button class="bt becoute" id="becoute" data-a="ecoute" aria-label="Écouter" title="Écouter ce chapitre"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/></svg><span>Écouter</span></button>${E.roman?`<button class="bt" id="baa" data-a="aa" aria-expanded="${!MAA.hidden}" aria-controls="maa" aria-label="Réglages du texte" title="Réglages du texte">Aa</button><button class="bt bplein" data-a="plein" aria-label="Plein écran" title="Plein écran"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg><span>Plein écran</span></button>`:''}<button class="bt brom" data-a="roman" aria-pressed="${!!E.roman}" title="Lire sans numéros ni références">${E.roman?'Quitter<span> le roman</span>':'<span>Mode </span>roman'}</button></div>`}
}
function va(b,c,v=null,hash=true,tient=false){E.tient=tient;E.b=b;E.c=c;E.v=v;E.ouv=null;if(hash)ecrit();return texte()}
$('#tete').addEventListener('change',e=>{const t=e.target;if(t.id==='se'){stop();return temps(+t.value)}if(t.id==='sv'){stop();E.j=+t.value;fermeSiPetit();etape(0)}if(t.id==='sb')va(+t.value,0);if(t.id==='sc')va(E.b,+t.value)});

/* ---------- lieux sur la carte ---------- */
/* ouvrir un verset : si le lieu choisi y figure, il reste choisi et la vue ne bouge pas */
function verse(g){const[b,c,v]=loc(g),t=!!E.lieu&&!!(PV.get(g)||[]).includes(E.lieu);mode('lire',false,t);va(b,c,[v,v],true,t)}
function carteLieux(L,titre,max=9){
 fige(); cRoute.clearLayers();cPts.clearLayers();cAlt.clearLayers();cEt.clearLayers();marques=[];zones();const pts=[];
 const M=Math.max(...L.map(x=>x[1]),1);
 for(const[id,n]of L){const p=PID[id];if(!p.c.length)continue;const ll=p.c[0].slice(0,2);pts.push(ll);const sel=E.lieu===id;point(ll,p.n,{sel,r:M>1?5+9*Math.sqrt(n/M):6,pr:sel?100:n/M*50,st:{fillOpacity:.88},clic:()=>ouvre(id)})}
 const cle=L.map(x=>x[0]).join(),bouge=!E.tient&&cle!==E.cleV;E.cleV=cle;E.tient=false;if(E.lieu)marque(E.lieu,false);
 const proche=pts.filter(l=>l[0]>24&&l[0]<47&&l[1]>8&&l[1]<52);if(bouge&&pts.length)proche.length?cadre(proche,max):cadre(pts,5);else if(!bouge)map.invalidateSize();requestAnimationFrame(desencombre)}
function ouvre(id,cadrer=true){
 fige(); E.lieu=id;fiche(id,SLUG[id]);marque(id,cadrer)}
function marque(id,cadrer){
 const s=SLUG[id],p=PID[id];cAlt.clearLayers();etendue(id,cadrer);$$('.pl').forEach(b=>b.classList.toggle('on',b.dataset.l===id));
 if(p.c.length){const ll=E.mode==='voyage'&&id===E.lieu&&SITES[E.slug]?.id===id?posL(E.slug):s&&E.mode==='voyage'?posL(s):p.c[0].slice(0,2);
  L.circleMarker(ll,{radius:14,color:'#ffd66b',weight:4,fill:false,interactive:false}).addTo(cAlt);
  autres(id,ll);
  if(!marques.some(m=>m.m.getLatLng().equals(ll)))point(ll,p.n,{sel:1,r:8,pr:100,sur:cAlt});
  if(cadrer&&!map.getBounds().pad(-.15).contains(ll))map.flyTo(ll,ll[0]>24&&ll[0]<47&&ll[1]>8&&ll[1]<52?Math.max(map.getZoom(),7):5,{animate:!doux,duration:.8})}
}
const pct=o=>o[1]==null?'':o[1]?`environ ${o[1]} %`:'moins de 10 %';
/* autres emplacements proposés, sauf celui déjà montré */
function autres(id,ll){const p=PID[id],T=OPT[id],k=E.mode==='voyage'&&SITES[E.slug]?.id===id?E.slug:null;(T?T.map((o,n)=>[o[2],o[3],o,n]).filter(a=>a[0]):p.c).filter(a=>map.distance(a.slice(0,2),ll)>1500).forEach(a=>{const c=a.slice(0,2),cl=T&&k;
  if(cl)L.circleMarker(c,{radius:20,stroke:false,fillOpacity:0,bubblingMouseEvents:false}).on('click',()=>choisir(k,a[3])).addTo(cAlt);
  L.circleMarker(c,{radius:7,color:'#8d0a31',weight:3,fillColor:'#fff',fillOpacity:.85,dashArray:'3 3',bubblingMouseEvents:!cl}).bindTooltip(T?`${esc(p.n)}, autre option : ${esc(a[2][0])}${pct(a[2])?`, ${pct(a[2])}`:''}${cl?'. Cliquez pour y faire passer le voyage':''}`:`Autre emplacement proposé pour ${esc(p.n)}`).on('click',()=>{if(cl)choisir(k,a[3])}).addTo(cAlt)})}
function ficheEtape(){fiche(E.lieu,E.slug);marque(E.lieu,false)}
function etendue(id,vue=true){cEt.clearLayers();const P=ETEND[id];if(!P)return;L.polygon(P,{pane:'zones',interactive:false,color:'#fff',weight:6,opacity:.8,fill:false}).addTo(cEt);L.polygon(P,{pane:'zones',interactive:false,color:'#c98a00',weight:3,fillColor:'#ffd66b',fillOpacity:.25}).addTo(cEt);const B=L.latLngBounds(P.flatMap(q=>q[0]));if(vue&&!map.getBounds().contains(B)&&B.getNorth()-B.getSouth()<14)map.flyToBounds(B,{padding:[50,50],maxZoom:Math.max(8,map.getZoom()),duration:.8,animate:!doux})}
const google=(ll,z=15)=>`https://www.google.com/maps/@?api=1&map_action=map&center=${ll[0]}%2C${ll[1]}&zoom=${z}&basemap=satellite`;
const lienG=(ll,z)=>`<a class="goo" href="${google(ll,z)}" target="_blank" rel="noopener">Voir dans Google Maps, vue satellite</a>`;
const fermeSiPetit=()=>{if(innerWidth<=1080)$('#fiche').hidden=true};
const LIC=l=>({PD:'domaine public','CC-Zero':'CC0'}[l]||String(l).replace(/-/g,' '));
const MOIS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
const dateF=d=>{const[y,m,j]=d.split('-');return`${+j} ${MOIS[m-1]} ${y}`};
let media='photo';
/* case i d'une planche carrée n x n, recadrée en 4:3 ou montrée entière */
const decoupe=(el,u,n,i,entier)=>{const k=entier?1:.75;el.style.backgroundImage=`url(img/${u}.${/^[PS]/.test(u)?'webp':'jpg'})`;el.style.backgroundSize=`${n*100}% ${n/k*100}%`;el.style.backgroundPosition=`${i%n/(n-1)*100}% ${((i/n|0)+(1-k)/2)/(n-k)*100}%`};
const fondP=(el,s,e)=>decoupe(el,'P'+s.photo.p[0],2,s.photo.p[1],e),fondF=(el,s,e)=>decoupe(el,'S'+s.sat[0],2,s.sat[1],e),fondL=(el,p,e)=>decoupe(el,'q'+p.img[3][0],5,p.img[3][1],e);
/* nom hébreu ou grec du lieu et numéro de Strong, avec la forme du verset quand on vient du texte */
let NLX,xLu=null;
async function nomOrigine(id){
 const x=xLu?.id===id?xLu.x:null,el=$('#nomo');if(!el)return;
 try{const[N,S]=await Promise.all([NLX??=js('noms-lieux.json').catch(e=>{NLX=null;throw e}),strongs()]);if(!el.isConnected)return;
  let L=(N[id]||[]).map(k=>S.get(k)).filter(Boolean),ici='';if(!L.length)return el.remove();
  const bl=(s,f)=>{const he=s.id[0]==='H';return`<button class="nomo" data-st="${s.id}"><span class="o" lang="${he?'he':'grc'}">${esc(f||s.m)}</span><span><i>${esc(s.t)}</i><br><small>${he?'Hébreu':'Grec'}, Strong ${s.id}, ${s.n.toLocaleString('fr')} emploi${s.n>1?'s':''}</small></span></button>`};
  if(x!=null){await oris(gdu(loc(x)[0]));if(!el.isConnected)return;const h=x<off[39][0]?'H':'G',M=mots0(x),A=L.filter(s=>s.id[0]===h&&M.some(m=>h+m[1]===s.id));if(A.length){const[b,c,v]=loc(x);ici=`<p class="note">Dans ${refT(b,c,v)} : ${M.filter(m=>A.some(s=>h+m[1]===s.id)).map(m=>`<b lang="${h==='H'?'he':'grc'}">${esc(m[0].replace(/[,.;·:]+$/,''))}</b>`).join(' ')}</p>`;L=[...A,...L.filter(s=>!A.includes(s))]}}
  el.innerHTML=`<h3>Nom dans le texte original</h3>${ici}${L.map(s=>bl(s)).join('')}<p class="note">Touchez un nom pour ouvrir sa fiche Strong.</p>`;
 }catch(e){console.error(e);el.innerHTML='<p class="note">Le nom original n\'a pas pu être chargé.</p>'}
}
function fiche(id,slug){
 const p=PID[id],s=slug&&SITES[slug],F=$('#fiche'),neuf=F.hidden;F.hidden=false;const refs=p.r,sc=p.c[0]?.[2]||0;
 const dep=s&&choix(slug)!=null,LL=dep?posL(slug):s?s.ll:p.c[0]?.slice(0,2),grand=!s&&/region|natural|water|river|valley|mountain/.test(p.t),pays=LL&&quelle('actuel',LL),tribu=LL&&p.r[0]<23145&&quelle('tribus',LL);
 const cert=s?s.c:!p.c.length?'inconnue':sc>=700?'reconnue':sc>=350?'probable':'débattue';
 const lien=p.img&&/^https:\/\//.test(p.img[0])?p.img:null;
 const ph=s&&s.photo;
 F.innerHTML=`<button id="ffermer">Fermer</button>${s?`<button class="media" data-z="${slug}" aria-label="Agrandir l'image">${ph&&media==='photo'?'':'<span class="mire"></span>'}</button>`:p.img?.[3]?`<button class="media" data-zl="${id}" aria-label="Agrandir la photo"></button>`:''}
 <div class="corpsf">${s?`${ph?`<div class="seg" style="margin-top:0"><button data-md="photo" aria-pressed="${media==='photo'}">Photo</button><button data-md="sat" aria-pressed="${media==='sat'}">Satellite</button></div>`:''}<p class="note">${ph&&media==='photo'?`${esc(ph.d)}. <a href="${esc(ph.u)}">${esc(ph.c)}, Wikimedia Commons</a>, ${esc(LIC(ph.l))}, image recadrée.`:`${dep?'Vue du point d\'origine, et non de l\'emplacement choisi. ':''}Vue satellite du ${dateF(s.sat[2])}, 5,6 km de côté. Données Copernicus Sentinel modifiées.`}${lien&&!ph?` <a href="${esc(lien[0])}">Photo du lieu sur Wikimedia Commons</a> (${esc(lien[1]||'auteur sur la page')}, ${esc(LIC(lien[2]))}).`:''}</p>`:p.img?.[3]?`<p class="note"><a href="${esc(p.img[0])}">${esc(p.img[1]||'Auteur sur la page')}, Wikimedia Commons</a>, ${esc(LIC(p.img[2]))}, image recadrée.</p>`:'<div style="height:44px"></div>'}
 ${LL?lienG(LL,grand?9:15):''}<h2>${esc(s?s.n:p.n)}</h2><p>${esc(s?s.m:(TYPES[p.t]||'Lieu'))}<br>Localisation <span class="cert ${cert}">${cert}</span>${(n=>n>1?`, ${n-1} autre${n>2?'s':''} emplacement${n>2?'s':''} proposé${n>2?'s':''}`:'')(s&&OPT[id]?.length||p.c.length)}${pays&&!s?`<br>Pays actuel : ${esc(pays[0])}`:''}${tribu?`<br>Territoire de tribu : ${esc(tribu[0])}`:''}${ETEND[id]?'<br>Étendue approximative dessinée en jaune sur la carte':''}</p>
 <div id="nomo"></div>
 ${EN3D[slug||id]?`<button class="bt fort" data-t3="${EN3D[slug||id]}">Voir en 3D</button>`:''}
 ${s?`<h3>Ce que montre l'archéologie</h3><p>${esc(s.a)}</p>${s.new?`<p class="neuf">${esc(s.new)}</p>`:''}${s.d?`<h3>Ce qui reste discuté</h3><p>${esc(s.d)}</p>`:''}`:`<p class="note">Pas encore de fiche archéologique pour ce lieu. La localisation vient d'OpenBible.info, qui compare les avis de nombreux atlas et dictionnaires.</p>${lien&&!p.img[3]?`<p><a href="${esc(lien[0])}">Photo sur Wikimedia Commons</a> (${esc(lien[1]||'auteur sur la page')}, ${esc(LIC(lien[2]))})</p>`:''}`}
  ${s&&OPT[id]?`<h3>Emplacements proposés</h3>${E.mode==='voyage'?'<p class="note">Choisissez-en un pour déplacer le lieu et redessiner le voyage. Rien n\'est enregistré.</p>':''}<ul class="opt">${OPT[id].map((o,n)=>{const x=`${esc(o[0])}${pct(o)?`, ${pct(o)}`:''}`,or=o[2]&&map.distance([o[2],o[3]],s.ll)<1500,ici=o[2]&&map.distance([o[2],o[3]],LL)<1500;return`<li>${E.mode==='voyage'&&o[2]?`<button data-ox="${n}" data-ok="${slug}" aria-pressed="${!!ici}">${x}${or?' <small>(tracé d\'origine)</small>':''}</button>`:x+(or?' <b>(retenu ici)</b>':'')}</li>`}).join('')}</ul><p class="note">Indices d'OpenBible.info arrondis. Ils résument l'avis des ouvrages consultés et servent surtout à comparer les options entre elles.</p>`:''}${objetsLieu(id).length?`<h3>Objets trouvés ici</h3>${rangO(objetsLieu(id))}`:''}${blocG('Personnages passés ici',gensLieu(id))}<h3>Dans le texte</h3><div class="puces">${refs.slice(0,8).map(n=>{const[b,c,v]=loc(n);return`<button data-g="${n}">${refT(b,c,v)}</button>`}).join('')}</div>${refs.length>8?`<button class="bt" data-cl="${id}">Voir les ${refs.length} versets</button>`:''}
 ${(MEME[id]||[]).length>1?`<h3>Au même point sur la carte</h3><div class="puces">${MEME[id].filter(x=>x.id!==id).map(x=>`<button data-l="${x.id}">${esc(x.n)}</button>`).join('')}</div>`:''}
 <h3>Sources</h3><ul>${s?s.src.map(x=>`<li><a href="${esc(x[1])}">${esc(x[0])}</a></li>`).join(''):''}<li><a href="https://www.openbible.info/geo/ancient/${p.id}">OpenBible.info, dossier de localisation</a></li></ul>${s&&!s.src.length?'<p class="note">Cette notice est une synthèse de connaissances générales. Aucune source propre au site n\'a encore été vérifiée.</p>':''}</div>`;
 if(!s&&p.img?.[3])fondL(F.querySelector('.media'),p);if(s)(ph&&media==='photo'?fondP:fondF)(F.querySelector('.media'),s);F.scrollTop=0;nomOrigine(id);if(neuf&&innerWidth>1080)setTimeout(()=>map.invalidateSize(),0);
}
$('#fiche').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||gestesG(b))return;
 if(b.dataset.st){fermeSiPetit();return motO(b.dataset.st)}
 if(b.id==='ffermer'){$('#fiche').hidden=true;E.lieu=null;cAlt.clearLayers();if(E.mode==='voyage'){const k=V().stops[E.i].s;E.lieu=site(k).id;E.slug=k;if(OPT[E.lieu])autres(E.lieu,posL(k))}map.invalidateSize();return}
 if(b.dataset.md){media=b.dataset.md;return fiche(E.lieu,SLUG[E.lieu]===undefined?null:(E.mode==='voyage'?E.slug:SLUG[E.lieu]))}
 if(b.dataset.o)return objet(b.dataset.o);if(b.dataset.l)return ouvre(b.dataset.l);
 if(b.dataset.zl){const p=PID[b.dataset.zl],z=$('#zimg');z.style.cssText='';z.innerHTML='';fondL(z,p,1);$('#zleg').textContent=`${p.n}. ${p.img[1]||''}, Wikimedia Commons, ${LIC(p.img[2])}`;$('#zoom').showModal()}
 if(b.dataset.z){const s=SITES[b.dataset.z],z=$('#zimg');z.style.cssText='';z.innerHTML='';if(s.photo&&media==='photo'){fondP(z,s,1);$('#zleg').textContent=`${s.photo.d}. ${s.photo.c}, Wikimedia Commons, ${LIC(s.photo.l)}`}else{fondF(z,s,1);z.innerHTML='<span class="mire"></span>';$('#zleg').textContent=`${s.n}, ${s.m}. Sentinel-2, ${dateF(s.sat[2])}. Le cercle marque le point retenu. `;$('#zleg').insertAdjacentHTML('beforeend',lienG(s.ll))}$('#zoom').showModal()}
 if(b.dataset.ox)return choisir(b.dataset.ok,+b.dataset.ox);if(b.dataset.g)verse(+b.dataset.g);if(b.dataset.t3){E.s3=b.dataset.t3;return mode('3d')}
 if(b.dataset.cl){E.idx='lieux';E.lieuR=b.dataset.cl;E.filtre=null;E.n=60;mode('index')}});
$('#tous').onclick=()=>{E.tous=!E.tous;garde();basculeTous()};
$('#zones').onchange=e=>{E.zone=e.target.value;garde();zones()};
$('#zfermer').onclick=()=>$('#zoom').close();

/* ---------- index ---------- */
const IDX={};
async function indexMots(v){
 if(IDX[v])return IDX[v];const el=$('#corps');
 for(let g=0;g<4;g++){el.innerHTML=`<p class="note">Lecture de la version ${esc(COURT[v])} : ${g} partie${g>1?'s':''} sur 4…</p>`;await groupe(v,g)}
 const M=new Map();for(let b=0;b<66;b++)(TXT[v]?.[b]||[]).forEach((C,c)=>C.forEach((t,i)=>{const n=off[b][c]+i;for(const m of brut(t).matchAll(MOT)){const w=m[0].toLowerCase();if(w.length<2)continue;let e=M.get(w);if(!e)M.set(w,e={w,k:sansAcc(w).replace(/œ/g,'oe'),n:0,v:[]});e.n++;if(e.v[e.v.length-1]!==n)e.v.push(n)}}));
 return IDX[v]=[...M.values()].sort((a,b)=>a.k<b.k?-1:a.k>b.k?1:0)}
let STR;
/* mots originaux : lettres seules, pour chercher sans voyelles ni accents */
const FIN={'ך':'כ','ם':'מ','ן':'נ','ף':'פ','ץ':'צ'};
const cle=m=>m.normalize('NFD').replace(/[\u0300-\u036f\u0591-\u05c7]/g,'').toLowerCase().replace(/[ךםןףץ]/g,x=>FIN[x]).replace(/ς/g,'σ').replace(/[^\u05d0-\u05eaα-ω]/g,'');
const nette=m=>m.normalize('NFD').replace(/[\u0591-\u05af\u05bd\u05bf\u05c0\u05c3]/g,'').replace(/\u0300/g,'\u0301').replace(/(\u0301.*)\u0301/,'$1').normalize('NFC').toLowerCase().replace(/^[^\u05d0-\u05ea\u0370-\u1fff]+|[,.;·:!?()\[\]—\u05be\u05c3]+$/g,'');
const ALPHA={H:[...'אבגדהוזחטיכלמנסעפצקרשת'],G:[...'αβγδεζηθικλμνξοπρστυφχψω']},LANG={H:'hébreu',G:'grec'};
const ORI={};async function oris(g){if(ORI[g])return;const R=await js(`mots-${g+1}.json`);for(const[b,c,t]of R)(ORI[b+':'+c]=t);ORI[g]=1}
const mots0=x=>{const[b,c,v]=loc(x);return(ORI[b+':'+c]?.[v]||'').split(' ').filter(Boolean).map(w=>w.split('|'))};
/* Septante : mots grecs de l'Ancien Testament, même numérotation de Strong que le Nouveau */
const SOR={};async function septs(g){if(SOR[g])return;for(const[b,c,t]of await js(`sept-${g+1}.json`))SOR[b+':'+c]=t;SOR[g]=1}
const refS=x=>{const[b,c,v]=loc(x);return(SOR[b+':'+c]?.[v]||'').match(/^\{(.*?)\}/)?.[1].replace(/\./g,':')||''};
const motsS=x=>{const[b,c,v]=loc(x);return(SOR[b+':'+c]?.[v]||'').replace(/^\{.*?\} /,'').split(' ').filter(Boolean).map(w=>w.split('|'))};
let SEP;const sept=()=>SEP??=Promise.all([strongs(),js('strong-S.json')]).then(([m,[G,H]])=>{for(const[i,n,x,h]of G){const s=m.get(i);if(s)Object.assign(s,{sn:n,sx:x,eq:h})}for(const[i,g]of H){const s=m.get(i);if(s)s.eq=g}return m}).catch(e=>{SEP=null;throw e});
const raz=()=>{E.phrase=E.mot=E.strong=E.lieuR=E.filtre=E.f2=null;E.n=60;E.y0=0};
const sens=s=>s.s||(s.nom?'nom propre':'')||(s.tr[0]&&s.tr[0][1]>s.n*.3?s.tr[0][0][0]:'')||s.d.slice(0,60);
const tlit=t=>sansAcc(t.toLowerCase().replace(/ç/g,'s')).replace(/[^a-z]/g,'').replace(/ow/g,'o').replace(/uw/g,'u').replace(/iy/g,'i').replace(/ey/g,'e').replace(/[ck]h/g,'h').replace(/tz/g,'ts').replace(/q/g,'k').replace(/ph/g,'f').replace(/(.)\1/g,'$1');
let STRM;async function strongs(){return STR??=await Promise.all([js('strong-G.json'),js('strong-H.json')]).then(R=>{const m=new Map();for(const r of R.flat())m.set(r[0],{id:r[0],m:r[1],t:r[2],d:r[3],tr:r[4],fr:r[4].flatMap(x=>x[0]),n:r[5],x:r[6],s:r[7],fam:r[8],nom:r[9],c:cle(r[1])});return STRM=m})}
const tb=()=>`<div class="seg">${[['mots','Français'],['H','Hébreu'],['G','Grec'],['lieux','Lieux']].map(x=>`<button data-i="${x[0]}" aria-pressed="${E.idx===x[0]}">${x[1]}</button>`).join('')}</div>`;
let tq;
async function index(garderChamp){
 const n=++tour;const ph={mots:'Chercher un mot, par exemple berger',H:'אהב, bonté, chesed ou H2617',G:'λόγος, parole, logos ou G3056',lieux:'Chercher un lieu'}[E.idx];
 if(!garderChamp){$('#tete').innerHTML=tb()+`<div class="rang"><input id="q" type="search" autocomplete="off" placeholder="${ph}" aria-label="${ph}" value="${esc(E.q)}"></div>`}
 const el=$('#corps');
 try{
 if(E.idx==='mots'){
  if(E.phrase)return await versetsDe();
  const L=await indexMots(E.v1);if(n!==tour)return;
  if(E.mot)return resultats({titre:E.mot.join(', '),vs:[...new Set(E.mot.flatMap(w=>L.find(x=>x.w===w)?.v||[]))].sort((a,b)=>a-b),mots:E.mot,sous:`dans la version ${COURT[E.v1]}`});
  const q=sansAcc(E.q.trim()).replace(/œ/g,'oe'),R=q?L.filter(x=>x.k.startsWith(q)):L.filter(x=>x.n>150&&x.w.length>4).sort((a,b)=>b.n-a.n);
  el.innerHTML=`<p class="note">${q?`${R.length} forme${R.length>1?'s':''} commençant par « ${esc(E.q.trim())} »`:`${L.length.toLocaleString('fr')} formes différentes dans ${esc(VER[E.v1])}. Voici les plus fréquentes.`}</p>${q&&R.length>1?`<button class="bt" data-tous="1">Voir toutes ces formes ensemble</button>`:''}<div class="mots">${R.slice(0,150).map(x=>`<button data-w="${x.w}"><span>${x.w}</span><span class="n">${x.n}</span></button>`).join('')}</div>${R.length>150?'<p class="note">Précisez la recherche pour voir la suite.</p>':''}`;el.R=R;el.scrollTop=0;
  carteVide();
 }else if(E.idx==='H'||E.idx==='G'){
  const lg=E.idx;if(!STR)el.innerHTML='<p class="note">Chargement de la concordance…</p>';const S=await sept();if(n!==tour)return;
  if(E.strong){const s=S.get(E.strong);if(s){const co=lg==='H'?'':!s.sn?'nt':!s.n?'at':E.corp||'tout',xs=co&&co!=='nt'?deco(s.sx):[],vs=co==='at'?xs:[...xs,...(s.n?deco(s.x):[])];if(el.dataset.s!==s.id){el.innerHTML=`<p class="note">Lecture du texte ${LANG[lg]}…</p>`}
   const nb=co==='at'?s.sn:co==='tout'?s.sn+s.n:s.n;
   await Promise.all([...(lg==='G'?co==='at'?[]:[3]:[0,1,2]).map(oris),...[...new Set(xs.map(x=>gdu(loc(x)[0])))].map(septs)]);if(n!==tour)return;return resultats({s,vs,co,mots:s.fr,sous:`${nb.toLocaleString('fr')} emploi${nb>1?'s':''}`})}}
  const brutQ=E.q.trim(),q=sansAcc(brutQ),k=cle(brutQ),qi=brutQ.toUpperCase().replace(/^([GH]?)0*(\d+)$/,(m,a,b)=>(a||lg)+b);let T=[...S.values()].filter(s=>s.id[0]===lg);const nb=T.length;let R=T;
  const tl=s=>s.tl??=tlit(s.t),qt=tlit(brutQ);
  if(q)R=k?T.filter(s=>s.c.startsWith(k)).sort((a,b)=>(b.c===k)-(a.c===k)||b.n-a.n)
   :T.map(s=>[s,s.id===qi?9:sansAcc(s.s).split(/[^a-z']+/).includes(q)?8:s.tr[0]?.[0].some(f=>sansAcc(f)===q)?6:tl(s)===qt?7:s.fr.some(f=>sansAcc(f)===q)?5:s.fr.some(f=>sansAcc(f).startsWith(q))||sansAcc(s.s).includes(q)?3:qt.length>2&&tl(s).startsWith(qt)?2:0]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]||b[0].n-a[0].n).map(x=>x[0]);
  else if(E.let)R=T.filter(s=>s.c[0]===E.let).sort((a,b)=>a.c<b.c?-1:a.c>b.c?1:+a.id.slice(1)-+b.id.slice(1));
  else R=T.filter(s=>s.s&&s.tr.length).sort((a,b)=>b.n-a.n);
  el.innerHTML=`<div class="alpha" ${lg==='H'?'dir="rtl"':''} lang="${lg==='H'?'he':'grc'}" aria-label="Première lettre">${ALPHA[lg].map(x=>`<button data-let="${x}" aria-pressed="${!q&&E.let===x}">${lg==='G'?x.toUpperCase():x}</button>`).join('')}</div><p class="note">${q?`${R.length} mot${R.length>1?'s':''} ${LANG[lg]}${R.length>1?'s':''} pour « ${esc(brutQ)} »`:E.let?`${R.length} mots commençant par ${lg==='G'?E.let.toUpperCase():E.let}`:`Concordance ${lg==='H'?'hébraïque':'grecque'} : ${nb.toLocaleString('fr')} mots${lg==='H'?' (hébreu et araméen)':` du Nouveau Testament (NT), dont ${T.filter(s=>s.sn).length.toLocaleString('fr')} se trouvent aussi dans la Septante, l'Ancien Testament grec (AT)`}. Choisissez une lettre, cherchez un mot, ou partez des plus employés.`}</p><div class="mots">${R.slice(0,E.n*2).map(s=>`<button data-s="${s.id}"><span><span class="o" lang="${lg==='H'?'he':'grc'}">${esc(s.m)}</span> ${esc(s.t)}<br><span class="n">${esc(sens(s))}</span></span><span class="n">${s.id}<br>${lg==='G'?`NT ${s.n.toLocaleString('fr')}${s.sn?`<br>AT ${s.sn.toLocaleString('fr')}`:''}`:`${s.n.toLocaleString('fr')} fois`}</span></button>`).join('')}</div>${R.length>E.n*2?`<button class="bt" data-a="plus">Afficher la suite (${(R.length-E.n*2).toLocaleString('fr')})</button>`:''}`;if(E.n===60)el.scrollTop=0;delete el.dataset.s;carteVide();
 }else{
  if(E.lieuR){const p=PID[E.lieuR];ouvreSiGrand(p.id);return resultats({titre:p.n,vs:p.r,lieu:p.id,sous:TYPES[p.t]||'Lieu'})}
  const q=sansAcc(E.q.trim()),R=q?LIEUX.filter(p=>sansAcc(p.n).includes(q)||sansAcc(p.en).includes(q)):[...LIEUX].sort((a,b)=>b.r.length-a.r.length);
  el.innerHTML=`<p class="note">${q?`${R.length} lieu${R.length>1?'x':''}`:`${LIEUX.length.toLocaleString('fr')} lieux de la Bible, du plus cité au moins cité. ${LIEUX.filter(p=>!p.c.length).length} n'ont pas d'emplacement connu : ${LIEUX.filter(p=>!p.c.length).map(p=>esc(p.n)).join(', ')}.`}</p><div class="mots">${R.slice(0,150).map(p=>`<button data-lr="${p.id}"><span>${esc(p.n)}${SLUG[p.id]?' <span class="n">fiche archéologique</span>':''}<br><span class="n">${esc(TYPES[p.t]||'Lieu')}</span></span><span class="n">${p.r.length}</span></button>`).join('')}</div>`;el.scrollTop=0;
  carteLieux(R.slice(0,q?200:120).map(p=>[p.id,q?1:p.r.length]),'',8);
 }}catch(e){console.error(e);el.innerHTML='<p class="note">L\'index n\'a pas pu être chargé.</p><button class="bt" data-a="re">Réessayer</button>'}
}
const carteVide=()=>{zones();cEt.clearLayers();cRoute.clearLayers();cPts.clearLayers();cAlt.clearLayers();marques=[];desencombre()};
const ouvreSiGrand=id=>{if(innerWidth>1080){E.lieu=id;fiche(id,SLUG[id])}};
async function resultats(o){
 const n=tour,el=$('#corps'),y0=E.y0||0,par=new Map();E.y0=0;for(const x of o.vs){const b=loc(x)[0];par.set(b,(par.get(b)||0)+1)}
 const S0=o.s,num=S0?.id.slice(1),formesV=new Map(),grA=x=>S0?.id[0]==='G'&&loc(x)[0]<39,mo=x=>grA(x)?motsS(x):mots0(x);
 if(S0)for(const x of o.vs)for(const[w,k]of mo(x))if(k===num){const f=nette(w);let e=formesV.get(f);if(!e)formesV.set(f,e={n:0,v:new Set()});e.n++;e.v.add(x)}
 let vis=E.filtre==null?o.vs:o.vs.filter(x=>loc(x)[0]===E.filtre);const F2=S0&&E.f2;
 if(F2?.k==='f')vis=vis.filter(x=>formesV.get(F2.v)?.v.has(x));
 if(F2?.k==='t'){el.innerHTML='<p class="note">Lecture de Segond…</p>';await Promise.all((S0.id[0]==='G'?[3]:[0,1,2]).map(g=>groupe('lsg',g)));if(n!==tour)return;const W0=new Set(S0.tr[F2.v][0]);vis=vis.filter(x=>{const[b,c,i]=loc(x);return!grA(x)&&(brut(TXT.lsg[b]?.[c]?.[i]||'').toLowerCase().match(MOT)||[]).some(w=>W0.has(w))})}
 const L=vis.slice(0,E.n);
 await Promise.all([...new Set(L.map(x=>gdu(loc(x)[0])))].flatMap(g=>[groupe(E.v1,g),E.duo?groupe(E.v2,g):0,S0?.id[0]==='G'&&g<3?groupe('lxx',g):0]));if(n!==tour)return;
 const M=Math.max(...par.values()),re=o.mots?.length?new RegExp(`(?<![\\wÀ-ÿœ])(${o.mots.map(m=>m.replace(/[^\wÀ-ÿœŒ]/g,'')).join('|')})(?![\\wÀ-ÿœ])`,'gi'):null;
 const tx=(v,x)=>{const[b,c,i]=loc(x),t=brut(TXT[v]?.[b]?.[c]?.[i]||'');if(!t)return`<span class="lab">Absent de ${esc(COURT[v])}</span>`;if(o.lieu)return habille(t,[o.lieu],v,false).replace(/<button class="pl"[^>]*>(.*?)<\/button>/g,'<mark>$1</mark>');return re?t.split(re).map((s,k)=>k%2?`<mark>${esc(s)}</mark>`:esc(s)).join(''):esc(t)};
 const he=S0?.id[0]==='H',fl=[...formesV].sort((a,b)=>b[1].n-a[1].n),mT=S0?Math.max(1,...S0.tr.map(t=>t[1])):1;
 const ligne=x=>`<p class="ori" ${he?'dir="rtl" lang="he"':'lang="grc"'}>${mo(x).map(([w,k])=>k===num?`<mark>${esc(w)}</mark>`:k&&!(he&&+k>8999)?`<span data-s="${S0.id[0]}${k}">${esc(w)}</span>`:esc(w)).join(' ')}</p>`;
 el.innerHTML=`<button class="bt" data-a="retour">${E.phrase?.k?'Retour à la fiche':'Retour à la liste'}</button>${S0?`<h2 class="lemme"><span class="o" lang="${he?'he':'grc'}">${esc(S0.m)}</span> <i>${esc(S0.t)}</i></h2>${S0.s?`<p class="sens">${esc(S0.s)}</p>`:S0.nom?'<p class="sens">Nom propre</p>':''}`:`<h2 style="margin-top:12px">${esc(o.titre)}</h2>`}<p class="note">${S0?`Numéro de Strong ${S0.id}. `:''}${o.vs.length.toLocaleString('fr')} verset${o.vs.length>1?'s':''}, ${esc(o.sous)}</p>
 ${S0&&o.co&&S0.sn&&S0.n?`<div class="seg corpus" role="group" aria-label="Textes grecs">${[['tout','Les deux',S0.n+S0.sn],['at','Septante (AT)',S0.sn],['nt','Nouveau Test.',S0.n]].map(([k,t,m])=>`<button data-corp="${k}" aria-pressed="${o.co===k}">${t}<small>${m.toLocaleString('fr')}</small></button>`).join('')}</div>`:S0&&o.co?`<p class="note">${S0.sn?'Ce mot ne se trouve que dans la Septante.':'Ce mot ne se trouve pas dans la Septante.'}</p>`:''}
 ${S0?.eq?.length?`<h3>${he?'Traduit en grec dans la Septante par':'Mots hébreux que ce mot traduit dans la Septante'}</h3>${S0.eq.map(([i,k])=>[STRM.get(i),k]).filter(x=>x[0]).map(([x,k])=>`<button class="liv eq" data-s="${x.id}" title="${x.id}"><span><b lang="${he?'grc':'he'}">${esc(x.m)}</b> <small>${esc(sens(x).split(/[,;]/)[0].slice(0,26))}</small></span><span><i style="width:${k/S0.eq[0][1]*100}%"></i></span><span>${k}</span></button>`).join('')}<p class="note">Rapprochement automatique entre les deux textes. Touchez un mot pour ouvrir sa fiche.</p>`:''}
 ${S0?`${S0.tr.length&&o.co!=='at'?`<h3>Traductions dans Segond${o.co==='tout'?', Nouveau Testament':''}</h3>${S0.tr.map(([w,k],i)=>`<button class="liv" data-tr="${i}" aria-pressed="${F2?.k==='t'&&F2.v===i}"><span>${esc(w[0].replace(/^e(?=glise|cri|v|ta|t[eé])/,'é'))}</span><span><i style="width:${k/mT*100}%"></i></span><span>${k}</span></button>`).join('')}<p class="note">En nombre de versets. Rapprochement automatique entre les deux textes, à vérifier dans le verset.</p>`:''}
 <h3>Formes rencontrées</h3><div class="puces formes" ${he?'dir="rtl"':''}>${fl.slice(0,E.toutF?999:14).map(([f,e])=>`<button data-fo="${esc(f)}" aria-pressed="${F2?.k==='f'&&F2.v===f}"><span lang="${he?'he':'grc'}">${esc(f)}</span> ${e.n}</button>`).join('')}</div>${fl.length>14&&!E.toutF?`<button class="bt" data-a="formes">Voir les ${fl.length} formes</button>`:''}
 ${S0.fam.length?`<h3>Mots de la même famille</h3><div class="puces">${S0.fam.map(i=>STRM.get(i)).filter(Boolean).map(x=>`<button data-s="${x.id}" title="${x.id}"><span lang="${he?'he':'grc'}">${esc(x.m)}</span> ${esc(sens(x).split(/[,;]/)[0].slice(0,26))}</button>`).join('')}</div>`:''}
 <details class="note"><summary>Définition du dictionnaire de Strong, en anglais</summary><p>${esc(S0.d||'Aucune définition.')}</p></details>`:''}
 <h3>Répartition par livre</h3>${[...par].map(([b,k])=>`<button class="liv" data-b="${b}" aria-pressed="${E.filtre===b}"><span>${LIV[b]}</span><span><i style="width:${k/M*100}%"></i></span><span>${k}</span></button>`).join('')}
 <h3>${E.filtre==null?'Versets':'Versets : '+LIV[E.filtre]}</h3>${F2||E.filtre!=null&&S0?`<p class="note">${vis.length.toLocaleString('fr')} verset${vis.length>1?'s':''} pour ce choix. <button class="bt" data-a="toutv">Tout afficher</button></p>`:''}${L.map(x=>{const[b,c,v]=loc(x);return`<div class="res"><button data-g="${x}">${refT(b,c,v)}</button>${grA(x)?`<span class="lab"> Septante${refS(x)?' '+refS(x):''}</span>`:''}${S0?ligne(x):''}${grA(x)&&E.v1!=='lxx'?`<p class="giguet">${tx('lxx',x)} <span class="lab">Giguet, d'après le grec</span></p>`:''}<p>${tx(E.v1,x)}${grA(x)&&E.v1!=='lxx'?` <span class="lab">${esc(COURT[E.v1])}</span>`:''}</p>${E.duo?`<p>${tx(E.v2,x)}</p>`:''}</div>`}).join('')}${vis.length>L.length?`<button class="bt" data-a="plus">Afficher la suite (${vis.length-L.length})</button>`:''}`;
 if(E.n===60&&!(S0&&el.dataset.s===S0.id))el.scrollTop=0;else el.scrollTop=y0;if(S0)el.dataset.s=S0.id;
 if(o.lieu){carteLieux([[o.lieu,1]],'',7.5)}else{const m=new Map();for(const x of vis)for(const id of PV.get(x)||[])m.set(id,(m.get(id)||0)+1);carteLieux([...m].sort((a,b)=>b[1]-a[1]).slice(0,60),'',8)}
}
$('#tete').addEventListener('input',e=>{if(e.target.id==='qh'){E.qh=e.target.value;E.yh=0;return listeG()}if(e.target.id==='qo'){E.qo=e.target.value;E.yo=0;return listeO()}if(e.target.id==='qp'){E.qp=e.target.value;E.yp=0;return listeR()}if(e.target.id!=='q')return;E.q=e.target.value;raz();clearTimeout(tq);tq=setTimeout(()=>index(true),160)});
$('#tete').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.pres){E.pres=b.dataset.pres;stop();return temps(E.t,{vue:true})}if(b.dataset.i){E.idx=b.dataset.i;E.q='';E.let=null;raz();ecrit();index()}
 const a=b.dataset.a;if(gestesR(a)||gestesG(b))return;if(b.dataset.par!=null)return recit(+b.dataset.par);if(a==='lpar')return recit(null);if(b.dataset.o)return objet(b.dataset.o);if(a==='lobj')return objet(null);if(a==='cprec')E.c?va(E.b,E.c-1):va(E.b-1,grille[E.b-1].length-1);if(a==='csuiv')E.c<grille[E.b].length-1?va(E.b,E.c+1):va(E.b+1,0)});
$('#corps').addEventListener('click',e=>{
 const oo=e.target.closest('.ori span[data-s]');if(oo&&!String(getSelection()))return motO(oo.dataset.s);
 const w=e.target.closest('.w');if(w&&!String(getSelection()))return motLu(w);
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(gestesR(d.a)||gestesG(b))return;if(d.o)return objet(d.o);if(d.a==='lobj')return objet(null);if(d.zo){const o=OK[d.zo],z=$('#zimg');z.style.cssText='';z.innerHTML=`<img src="${esc(srcO(o))}" alt="">`;$('#zleg').textContent=`${o.n}. ${o.ph.c}${o.ph.q?'':', Wikimedia Commons'}, ${o.ph.l}`;$('#zoom').showModal();return}if(d.par!=null)return recit(+d.par);if(d.a==='plusl'){E.nl=99;return liens()}if(d.a==='cadrel'){if(E.pl?.length)cadre([...E.pl,...marques.map(m=>m.m.getLatLng())],8);return}
 if(d.voy){stop();E.j=VOY.findIndex(v=>v.id===d.voy);E.i=0;mode('voyage')}
 else if(d.l){stop();const vv=b.classList.contains('pl')&&b.closest('#corps [id^="v"]');xLu=vv&&/^v\d+$/.test(vv.id)?{id:d.l,x:glob(E.b,E.c,+vv.id.slice(1))}:null;ouvre(d.l)}
 else if(d.v){stop();E.nl=6;defil=$('#corps').scrollTop;E.ouv=E.ouv===+d.v?null:+d.v;if(E.ouv==null){const y=defil;texte().then(()=>$('#corps').scrollTop=y)}else texte()}
 else if(d.corp){E.corp=d.corp;E.filtre=E.f2=null;E.n=60;E.y0=$('#corps').scrollTop;index(true)}
 else if(d.s)motO(d.s)
 else if(d.let){E.let=E.let===d.let?null:d.let;E.q='';raz();index()}
 else if(d.tr!=null||d.fo!=null){const v=d.fo??+d.tr,k=d.fo!=null?'f':'t';E.f2=E.f2?.k===k&&E.f2.v===v?null:{k,v};E.n=60;E.y0=$('#corps').scrollTop;index(true)}
 else if(d.a==='toutv'){E.f2=E.filtre=null;E.n=60;E.y0=$('#corps').scrollTop;index(true)}
 else if(d.a==='formes'){E.toutF=true;E.y0=$('#corps').scrollTop;index(true)}
 else if(d.w){E.mot=[d.w];E.filtre=null;E.n=60;index(true)}
 else if(d.tous){E.mot=$('#corps').R.slice(0,60).map(x=>x.w);E.filtre=null;index(true)}
 else if(d.lr){E.lieuR=d.lr;E.filtre=null;E.n=60;index(true)}
 else if(d.b){E.filtre=E.filtre===+d.b?null:+d.b;E.n=60;E.y0=$('#corps').scrollTop;index(true)}
 else if(d.g)verse(+d.g);
 else if(d.a==='plus'){E.n+=100;E.y0=$('#corps').scrollTop;index(true)}
 else if(d.a==='retour'){if(E.phrase?.k)return personne(E.phrase.k);raz();ecrit();index()}
 else if(d.a==='re')E.mode==='index'?index():E.mode==='par'?recits():texte()});
/* ---------- du mot traduit au mot hébreu ou grec : lexique appris sur les versets, puis choix dans le verset ---------- */
const LXQ={},lgL=v=>v==='vul'?'la':v==='kjv'||v==='bsb'?'en':'fr';
const lexique=(l,h)=>LXQ[l+h]??=js(`lex2-${l}-${h}.json`).catch(e=>{delete LXQ[l+h];throw e});
/* mots : ceux du verset traduit ; orig : [mot, numéro] ; rend pour chaque mot la place de son mot original, ou -1 */
function relie(mots,orig,lx){
 const P=[],F=[],R=mots.map(()=>-1),S=mots.map(()=>0),n=mots.length,m=orig.length,pris=new Map();
 mots.forEach((w,i)=>{const e=lx[w];if(!e||w.length<3)return;for(let j=0;j<m;j++){const k=+orig[j][1];if(!k)continue;for(let x=1;x<e.length;x+=2)if(e[x]===k||k===3069&&e[x]===3068){const p=e[x+1];if(p>e[0]&&p>11)P.push([p*(.3+.7*Math.exp(-5*Math.abs((i+.5)/n-(j+.5)/m))),i,j,p]);else if(p>e[0]&&p>5)F.push([p*(.2+.8*Math.exp(-6*Math.abs((i+.5)/n-(j+.5)/m))),i,j,p])}}});
 P.sort((a,b)=>b[0]-a[0]);
 for(const libre of[1,0])for(const[,i,j,p]of P){if(R[i]>=0)continue;const q=pris.get(j);if(q&&(libre&&q.m.has(mots[i])||p<.5*q.p))continue;R[i]=j;S[i]=p;if(q){q.m.add(mots[i]);q.p=Math.max(q.p,p)}else pris.set(j,{p,m:new Set([mots[i]])})}
 /* dernier recours : un mot resté seul, avec un mot original resté seul ; toujours signalé comme incertain */
 F.sort((a,b)=>b[0]-a[0]);for(const[,i,j,p]of F)if(R[i]<0&&!pris.has(j)){R[i]=j;S[i]=p;pris.set(j,{p,m:new Set()})}
 return{R,S}}
const motc=document.createElement('div');motc.id='motc';motc.hidden=true;motc.setAttribute('role','dialog');motc.setAttribute('aria-label','Mot original');document.body.append(motc);
let nMot=0,wMot=null;
function fermeMot(){nMot++;motc.hidden=true;document.querySelectorAll('.w.lie').forEach(x=>x.classList.remove('lie'));if(wMot){const w=wMot;wMot=null;if(motc.contains(document.activeElement))w.focus?.()}}
function placeMot(w){const r=w.getClientRects()[0]||w.getBoundingClientRect(),W=Math.min(340,innerWidth-16);motc.style.width=W+'px';motc.style.left=Math.max(8,Math.min(innerWidth-W-8,r.left-20))+'px';const h=motc.offsetHeight,bas=r.bottom+8;motc.style.top=(bas+h<innerHeight-8?bas:r.top-h-8>8?r.top-h-8:Math.max(8,innerHeight-h-8))+'px'}
/* Segond 1910 : numéros Strong posés mot par mot par concordance.bible. Les fichiers data/sg1910-ns/ sont les leurs, tels quels ; on les lit sans les modifier. */
const NSF={},NSP={5213:4771,5209:4771,5216:4771,5210:4771,4671:4771,4571:4771,4675:4771,3427:1473,2254:1473,2248:1473,3450:1473,2257:1473,2249:1473,1700:1473,1698:1473,1691:1473,3165:1473,5124:3778,5023:3778,5130:3778,5129:3778,5127:3778,5126:3778,3212:1980,1492:6063};
const USX='GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV'.split(' ');
const nsLivre=b=>NSF[b]??=fetch(`data/sg1910-ns/${String(b+1).padStart(3,'0')}${USX[b]}.usx`).then(r=>{if(!r.ok)throw Error(r.status);return r.text()}).then(t=>{const V=[];for(const m of t.matchAll(/<verse number="(\d+)[^"]*" style="v" sid="\w+ (\d+):\d+[^"]*" \/>([\s\S]*?)<verse eid/g)){const L=[];for(const x of m[3].matchAll(/<char style="w" strong="([^"]*)"(?:\s*\/>|>([^<]*)<\/char>)|([^<]+)/g))for(const y of(x[2]??x[3]??'').match(MOT)||[])L.push([y.toLowerCase(),x[1]?x[1].split(',').map(s=>s[0]+ +s.slice(1)):null]);V.push({c:m[2]-1,v:m[1]-1,L})}return V}).catch(()=>{delete NSF[b];return null});
function aligneNS(A,B){const n=A.length,m=B.length,R=Array(n).fill(-1),t=[...Array(n+1)].map(()=>new Int16Array(m+1));for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)t[i][j]=A[i]===B[j][0]?t[i+1][j+1]+1:Math.max(t[i+1][j],t[i][j+1]);let i=0,j=0;while(i<n&&j<m)if(A[i]===B[j][0])R[i++]=j++;else if(t[i+1][j]>=t[i][j+1])i++;else j++;return[R,t[0][0]]}
/* numéros posés pour les mots M du verset : P[k] = liste de numéros, J[k] = rang du mot original */
function nsVerset(V,c,v,M,O,h){
 let k0=V.findIndex(x=>x.c===c&&x.v===v);if(k0<0)k0=V.findLastIndex(x=>x.c===c);if(k0<0)return null;let T=null,A=null,mx=-1;
 for(const d of[0,1,-1,2,-2,3,-3,4,-4,5,-5,6,-6,7,-7,8,-8,9,-9]){const x=V[k0+d];if(!x)continue;const[R,n]=aligneNS(M,x.L);if(n>mx){mx=n;T=x.L;A=R}if(n>=M.length*.8)break}
 if(mx<M.length*.6)return null;const P=A.map(i=>i<0?null:T[i][1]),J=M.map(()=>-1),G=new Map();P.forEach((p,k)=>{if(p){const q=G.get(p[0])||[];q.push(k);G.set(p[0],q)}});
 for(const[id,K]of G){const n=+id.slice(1),L=q=>O.map((o,j)=>+o[1]===q?j:-1).filter(j=>j>=0);let C=L(n);if(!C.length&&NSP[n])C=L(NSP[n]);if(C.length)K.forEach((k,r)=>{J[k]=C.length===K.length?C[r]:C.reduce((a,j)=>Math.abs((j+.5)/O.length-(k+.5)/M.length)<Math.abs((a+.5)/O.length-(k+.5)/M.length)?j:a)})}
 return{P,J}}
async function motLu(w){
 const p=w.closest('p.v'),bl=w.closest('#corps [id^="v"]');if(!p||!bl||!/^v\d+$/.test(bl.id))return cherche(w.textContent);
 const deja=wMot===w;fermeMot();if(deja)return;
 const n=++nMot,v=+bl.id.slice(1),{b,c}=E,ver=bl.classList.contains('paire')&&p!==bl.querySelector('p.v')?E.v2:E.v1,t=w.textContent,at=b<39,he=at&&ver!=='lxx',h=he?'H':'G',lh=he?'he':'grc';wMot=w;
 const tete=`<button class="mx" data-m="x" aria-label="Fermer">×</button><p class="mt">« ${esc(t)} »</p>`,ch=`<button class="bt" data-m="ch">Chercher « ${esc(t)} »</button>`;
 const montre=x=>{motc.innerHTML=tete+x;motc.hidden=false;placeMot(w)};montre('<p class="note">Recherche du mot original…</p>');
 try{
  const g=glob(b,c,v),[lx,S,,ns]=await Promise.all([lexique(lgL(ver),h),sept(),ver==='lxx'?septs(gdu(b)):oris(gdu(b)),ver==='lsg'?nsLivre(b):null]);if(n!==nMot||!w.isConnected)return;
  const O=ver==='lxx'?motsS(g):mots0(g),r=document.createRange();r.setStart(p,0);r.setEndBefore(w);const f=r.cloneContents();f.querySelectorAll('.nv,.lab').forEach(x=>x.replaceWith(' '));
  const net=p.cloneNode(true);net.querySelectorAll('.nv,.lab').forEach(x=>x.replaceWith(' '));
  const M=(net.textContent.match(MOT)||[]).map(x=>x.toLowerCase()),i=(f.textContent.match(MOT)||[]).length,{R,S:Q}=relie(M,O,lx),N=ns&&nsVerset(ns,c,v,M,O,h);
  if(N){const pris=new Set(N.J.filter(x=>x>=0));M.forEach((_,k)=>{if(N.P[k]){R[k]=N.J[k];Q[k]=100}else if(pris.has(R[k]))R[k]=-1;else Q[k]=Math.min(Q[k],20)})}
  const ps=N?.P[i],j=R[i],s=ps?S.get(ps[0])||(j>=0&&S.get(h+O[j][1])):j>=0&&S.get(h+O[j][1]),aussi=(ps||[]).slice(1).map(x=>S.get(x)).filter(Boolean);
  const pr=new Set(R),OUT=h==='H'?[853,413,834,5921]:[3588,2532,1161,846,3739],seuls=s?[]:[...new Set(O.filter((x,k)=>x[1]&&!pr.has(k)&&!OUT.includes(+x[1])).map(x=>S.get(h+x[1])).filter(Boolean))].slice(0,4);
  if(!s)return montre(`<p>Aucun mot ${he?'hébreu':'grec'} précis ne lui correspond de façon sûre. C'est souvent un mot de liaison, ou une expression rendue librement.</p>${seuls.length?`<p class="note">Mots du verset qui restent sans correspondance : ${seuls.map(x=>`<button class="mq" data-m="st" data-id="${x.id}"><span lang="${lh}">${esc(x.m)}</span> ${esc(sens(x).split(/[,;]/)[0].slice(0,24))}, ${x.id}</button>`).join(' ')}</p>`:''}<div class="ma"><button class="bt" data-m="vs">Voir tous les mots ${he?'hébreux':'grecs'} du verset</button>${ch}</div>`);
  const W=[...p.querySelectorAll('.w')];let k=-1;const it=document.createTreeWalker(p,NodeFilter.SHOW_TEXT);for(let x;x=it.nextNode();){const e=x.parentElement;if(e.closest('.nv,.lab'))continue;for(const _ of x.data.match(MOT)||[]){k++;if((j<0?k===i:R[k]===j)&&e.classList.contains('w'))e.classList.add('lie')}}
  const eq=(ver==='lxx'||!s.eq?.length?[]:s.eq.slice(0,2)).map(x=>S.get(x[0])).filter(Boolean);
  montre(`${j>=0?`<p class="mo"><span lang="${lh}"${he?' dir="rtl"':''}>${esc(O[j][0].replace(/[,.;·:]+$/,''))}</span></p>`:''}<p class="ml">${he?'Hébreu ou araméen':'Grec'}, forme du dictionnaire : <b lang="${lh}">${esc(s.m)}</b> <i>${esc(s.t)}</i></p><p class="ms">${esc(sens(s))}</p>${Q[i]<25?'<p class="note">Correspondance incertaine, à vérifier dans le verset.</p>':''}${aussi.length?`<p class="note">Traduit aussi ${aussi.map(x=>`<button class="mq" data-m="st" data-id="${x.id}"><span lang="${lh}">${esc(x.m)}</span> ${x.id}</button>`).join(' et ')}</p>`:''}<div class="ma"><button class="bt fort" data-m="st" data-id="${s.id}">Fiche Strong ${s.id}</button>${ch}<button class="bt" data-m="vs">Tous les mots du verset</button></div>${eq.length?`<p class="note">${he?'Le plus souvent rendu dans la Septante par':'Traduit le plus souvent, dans la Septante,'} ${eq.map(x=>`<button class="mq" data-m="st" data-id="${x.id}"><span lang="${he?'grc':'he'}">${esc(x.m)}</span> ${x.id}</button>`).join(' et ')}</p>`:''}${ps?`<p class="note">Numéro placé par <a href="https://concordance.bible/Sg1910/download/" target="_blank" rel="noopener">Concordances et Traductions de la Bible</a>, CC BY-NC-ND 4.0.</p>`:''}`);
 }catch(e){console.error(e);if(n===nMot)montre(`<p>Le mot original n'a pas pu être chargé.</p><div class="ma"><button class="bt" data-m="re">Réessayer</button>${ch}</div>`)}
}
motc.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const w=wMot,m=b.dataset.m,id=b.dataset.id,t=w?.textContent,nv=w?.closest('[id^="v"]')?.querySelector('.nv');fermeMot();
 if(m==='st')motO(id);else if(m==='ch')cherche(t);else if(m==='re')motLu(w);else if(m==='vs'&&nv&&nv.getAttribute('aria-expanded')!=='true')nv.click()});
addEventListener('pointerdown',e=>{if(!motc.hidden&&!motc.contains(e.target)&&!e.target.closest?.('.w'))fermeMot()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!motc.hidden){e.stopImmediatePropagation();fermeMot()}},true);
addEventListener('hashchange',()=>motc.hidden||fermeMot());addEventListener('resize',()=>motc.hidden||fermeMot());
$('#corps').addEventListener('scroll',()=>{if(!motc.hidden&&wMot){const r=wMot.getBoundingClientRect(),c=$('#corps').getBoundingClientRect();r.bottom<c.top||r.top>c.bottom?fermeMot():placeMot(wMot)}},{passive:true});
function motO(id){stop();raz();E.toutF=false;E.strong=id;E.idx=id[0];E.q='';mode('index')}
function cherche(m){stop();E.phrase=null;E.idx='mots';E.q=m.toLowerCase();E.mot=[E.q];E.filtre=null;E.n=60;mode('index')}

/* ---------- objets archéologiques ---------- */
const vide=o=>`<span class="vig vide">${esc(o.n[0])}</span>`,srcO=o=>o.ph.r||`img/o-${o.k}.webp`;
document.addEventListener('error',e=>{const i=e.target;if(i.dataset?.v){const o=OK[i.dataset.v];i.closest('.photo')?i.closest('.photo').remove():i.parentNode.outerHTML=vide(o)}},true);
const vignette=o=>!o.ph?vide(o):o.ph.r?`<span class="vig"><img data-v="${o.k}" loading="lazy" src="${esc(o.ph.v)}" alt=""></span>`:`<span class="vig" style="background-image:url(img/o${o.ph.s[0]}.webp);background-position:${o.ph.s[1]%6*20}% ${(o.ph.s[1]/6|0)*20}%"></span>`;
const lieuO=o=>o.id?PID[o.id].n:o.ou.split(',').pop().replace(/^ (en|dans|à|au) /,'').trim();
const carteO=o=>`<button class="obj" data-o="${o.k}">${vignette(o)}<b>${esc(o.n)}</b><span>${esc(o.d)}</span></button>`;
const rangO=L=>L.length?`<div class="objs">${L.map(carteO).join('')}</div>`:'';
const objetsLieu=id=>OBJ.filter(o=>o.id===id),objetsEpoque=t=>OBJ.filter(o=>o.t===t),objetsChap=(b,c)=>OBJ.filter(o=>o.v.some(v=>v[0]===b&&v[1]===c));
function objets(){
 ++tour;cLien.clearLayers();const o=OK[E.ob];$('#fiche').hidden=true;
 if(!o){$('#tete').innerHTML=`<div class="rang"><input id="qo" type="search" autocomplete="off" placeholder="Chercher un objet, un lieu, un musée" aria-label="Chercher un objet" value="${esc(E.qo||'')}"></div>`;return listeO()}
 const p=OBJ[o.i-1],s=OBJ[o.i+1];
 $('#tete').innerHTML=`<div class="rang"><button class="bt" data-a="lobj">Tous les objets</button><span style="flex:1"></span><button class="bt" ${p?`data-o="${p.k}"`:'disabled'} aria-label="Objet précédent">‹</button><button class="bt" ${s?`data-o="${s.k}"`:'disabled'} aria-label="Objet suivant">›</button></div>`;
 $('#corps').innerHTML=`${o.ph?`<button class="photo" data-zo="${o.k}" aria-label="Agrandir la photo"><img data-v="${o.k}" src="${esc(srcO(o))}" width="${o.ph.w}" height="${o.ph.h}" alt="${esc(o.ph.d||o.n)}"></button><p class="note">${o.ph.d?esc(o.ph.d)+'. ':''}<a href="${esc(o.ph.u)}">${esc(o.ph.c)}${o.ph.q?'':', Wikimedia Commons'}</a>, ${esc(o.ph.l)}.</p>`:'<p class="note">Aucune photo libre trouvée pour cet objet.</p>'}
 <h2>${esc(o.n)}</h2><p class="note">${esc(o.d)}</p><dl class="fo"><dt>Trouvé</dt><dd>${esc(o.ou)}</dd><dt>Conservé</dt><dd>${esc(o.mus)}</dd></dl><p>${esc(o.a)}</p>${o.b?`<h3>Ce qui se discute</h3><p>${esc(o.b)}</p>`:''}
 <h3>Dans la Bible</h3><div class="puces">${o.v.map(v=>`<button data-g="${glob(v[0],v[1],v[2])}">${refT(...v)}</button>`).join('')}</div>
 ${o.id?`<h3>Sur la carte</h3><div class="puces"><button data-l="${o.id}">Fiche du lieu : ${esc(PID[o.id].n)}</button></div>`:''}
 <h3>Sources</h3><ul class="so">${o.src.map(x=>`<li><a href="${esc(x[1])}">${esc(x[0])}</a></li>`).join('')}</ul>${rangO(objetsEpoque(o.t).filter(x=>x!==o))?`<h3>De la même époque</h3>${rangO(objetsEpoque(o.t).filter(x=>x!==o))}`:''}`;
 $('#corps').scrollTop=0;pointsO(OBJ,o)}
function listeO(){
 const q=sansAcc((E.qo||'').trim()),R=OBJ.filter(o=>!q||sansAcc([o.n,o.d,o.ou,o.mus,o.a,o.b].join(' ')).includes(q)),G=[...new Set(R.map(o=>o.t))];
 $('#corps').innerHTML=`<p class="note">${q?`${R.length} objet${R.length>1?'s':''}`:`${OBJ.length} objets trouvés par les archéologues, du plus ancien au plus récent.`}</p>${G.map(t=>`<h3>${esc(EPO[t].n)}</h3>${rangO(R.filter(o=>o.t===t))}`).join('')}`;$('#corps').scrollTop=E.yo||0;pointsO(R)}
function pointsO(R,o){
 fige();cRoute.clearLayers();cPts.clearLayers();cAlt.clearLayers();cEt.clearLayers();marques=[];zones();const m=new Map();for(const x of R){const k=x.ll.map(v=>v.toFixed(2)).join();(m.get(k)||m.set(k,[]).get(k)).push(x)}
 for(const L_ of m.values()){const sel=o&&L_.includes(o),x=sel?o:L_[0];point(x.ll,sel?o.n:L_.length>1?`${lieuO(x)} : ${L_.length} objets`:x.n,{sel,r:sel?9:5+Math.min(4,L_.length),pr:sel?100:L_.length,clic:()=>{if(L_.length===1||sel)return objet(x.k);E.qo='';E.ob=null;mode('obj');groupeO(L_)}})}
 if(o)cadre([o.ll],7);else if(E.cadO!==R.length){E.cadO=R.length;const P=R.map(x=>x.ll).filter(l=>l[1]>28&&l[1]<49);if(P.length)cadre(P,8)}requestAnimationFrame(desencombre)}
function groupeO(L){$('#corps').innerHTML=`<button class="bt" data-a="lobj">Tous les objets</button><h3>${esc(lieuO(L[0]))}</h3>${rangO(L)}`;$('#corps').scrollTop=0}
function objet(k){stop();if(E.mode==='obj'&&!E.ob)E.yo=$('#corps').scrollTop;E.ob=k;mode('obj')}

/* ---------- téléphone : la carte occupe l'écran, le texte est dans un volet à trois hauteurs (0 bas, 1 milieu, 2 haut) ---------- */
const tel=matchMedia('(max-width:640px)'),POS={obj:1,gens:1,voyage:1,temps:1,lire:1,par:2,index:2,'3d':1};let pos=1,avant=null,tVolet=0;
const hauteurs=()=>{const H=$('main').clientHeight;return[Math.min(H*.4,36+$('#tete').offsetHeight),Math.round(H*.4),H-8]};
function enVue(){if(!VOY?.length||vol||E.mode!=='voyage'&&!E.lieu)return;const s=E.mode==='voyage'&&V()?site(V().stops[E.i].s):null,ll=s&&(!E.lieu||s.id===E.lieu)?posL(V().stops[E.i].s):PID[E.lieu]?.c[0]?.slice(0,2);if(!ll)return;const o=map.getSize(),p=map.latLngToContainerPoint(ll),bas=o.y-($('#frise').hidden?0:$('#frise').offsetHeight);if(p.x<20||p.x>o.x-20||p.y<60||p.y>bas-20)map.panBy([p.x-o.x/2,p.y-(60+bas)/2],{animate:!doux})}
function volet(n,garde=true){
 const M=$('main'),K=$('#poignee');K.hidden=!tel.matches;if(!tel.matches){M.style.removeProperty('--h');M.style.removeProperty('--c');return}
 const h=hauteurs(),c=h[Math.min(n,1)],c0=parseFloat(M.style.getPropertyValue('--c'));pos=n;if(garde)POS[E.mode]=n;M.style.setProperty('--h',h[n]+'px');
 K.children[0].disabled=!n;K.children[2].disabled=n===2;clearTimeout(tVolet);
 const fin=()=>{M.style.setProperty('--c',c+'px');map.invalidateSize({pan:false});enVue()};
 /* la carte grandit avant que le volet descende, et rétrécit après qu'il est monté : elle n'est jamais vide */
 if(c>c0&&!doux)tVolet=setTimeout(fin,240);else fin()}
{const K=$('#poignee');let g=null,fait=0;
 K.addEventListener('pointerdown',e=>{g={y:e.clientY,h:$('#poignee').parentNode.clientHeight-K.offsetTop,id:e.pointerId,l:[[e.timeStamp,e.clientY]]}});
 K.addEventListener('pointermove',e=>{if(!g||e.pointerId!==g.id)return;if(!g.ok){if(Math.abs(e.clientY-g.y)<6)return;g.ok=1;K.setPointerCapture(g.id);clearTimeout(tVolet);const M=$('main');M.classList.add('tire');M.style.setProperty('--c',hauteurs()[0]+'px');map.invalidateSize({pan:false})}
  g.l.push([e.timeStamp,e.clientY]);if(g.l.length>5)g.l.shift();const h=hauteurs();$('main').style.setProperty('--h',Math.max(h[0],Math.min(h[2],g.h+g.y-e.clientY))+'px')});
 const lache=e=>{if(!g||e.pointerId!==g.id)return;const G=g;g=null;if(!G.ok)return;fait=e.timeStamp;$('main').classList.remove('tire');const a=G.l[0],b=G.l.at(-1),v=(a[1]-b[1])/Math.max(1,b[0]-a[0]),x=G.h+G.y-b[1]+v*80,h=hauteurs();avant=null;volet([0,1,2].sort((i,j)=>Math.abs(h[i]-x)-Math.abs(h[j]-x))[0])};
 K.addEventListener('pointerup',lache);K.addEventListener('pointercancel',lache);
 K.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||e.timeStamp-fait<300)return;avant=null;volet(Math.max(0,Math.min(2,pos+ +b.dataset.p)))});
 /* une fiche s'ouvre à mi-hauteur pour garder le lieu visible, puis le volet reprend sa place */
 new MutationObserver(()=>{if(!tel.matches)return;if(!$('#fiche').hidden){if(pos!==1){avant=pos;volet(1,false)}}else if(avant!=null){const n=avant;avant=null;volet(n,false)}}).observe($('#fiche'),{attributes:true,attributeFilter:['hidden']});
 let H=0;new ResizeObserver(()=>{if(!tel.matches||$('main').classList.contains('tire'))return;const h=hauteurs(),k=h[0]+','+h[2];if(k===H)return;H=k;volet(pos,false)}).observe($('#tete'));
 addEventListener('resize',()=>volet(pos,false));tel.addEventListener('change',()=>volet(pos,false))}

/* ---------- mode 3D : chargé seulement quand on l'ouvre ---------- */
let M3=null;const EN3D={ararat:'arche-de-noe',sinai:'tabernacle',jerusalem:'temple-de-salomon',golgotha:'tombe',capernaum:'capernaum',betesda:'bethesda',malte:'bateau-de-paul',/* lieu sans fiche : son numéro */a112427:'creche'};
/* accueil : tant qu'aucune scène n'est choisie, on montre leurs images et rien d'autre n'est chargé. La grille occupe la place de la carte sur grand écran, le volet sur téléphone */
const SC3=()=>[['Lieux à visiter',M3D.slice(0,9)],['Objets à regarder de près',M3D.slice(9)]].map(([t,L])=>`<h3>${t}</h3><div class="t-gr">${L.map(([id,n,s])=>`<button data-t3="${id}"><img src="3d/v/${id}.webp" width="640" height="400" loading="lazy" alt=""><b>${esc(n)}</b><span>${esc(s)}</span></button>`).join('')}</div>`).join('');
const prend3=e=>{const b=e.target.closest('[data-t3]');if(b){e.stopPropagation();E.s3=b.dataset.t3;mode('3d')}};
function accueil3(){tour++;M3?.quitte();let c=$('#t-choix');if(!c){c=document.createElement('div');c.id='t-choix';c.addEventListener('click',prend3);$('#carte').append(c)}c.innerHTML=`<h2>Choisissez une scène</h2>${SC3()}`;c.hidden=false;c.scrollTop=0;
 $('#tete').innerHTML='<h2>Modèles en 3D</h2>';$('#corps').innerHTML=`<p>Des lieux et des objets de la Bible reconstruits en 3D. Chaque scène dit ce que l'on sait et ce qui est supposé.</p><p class="t-gd">Choisissez une scène pour l'ouvrir. Dans les lieux, vous pouvez marcher, écouter, et toucher les choses et les gens.</p><div class="t-pt">${SC3()}</div>`;$('#corps .t-pt').addEventListener('click',prend3);$('#corps').scrollTop=0;if(tel.matches)volet(2,false)}
/* écran d'attente : l'image de la scène, floue, et l'avancement. part de 0 à 1 ; duree : temps que met la barre pour y aller, utile quand une étape occupe tout le processeur (la barre avance quand même) */
function attente3(id,part,texte,duree=.5){let c=$('#t-ch');if(part==null||part>=1){if(c&&!c.hidden){if(part){const u=c.querySelector('u');u.style.transition='transform .25s';u.style.transform='scaleX(1)'}c.classList.add('fin');clearTimeout(c.t);c.t=setTimeout(()=>{c.hidden=true},doux?0:900)}return}
 if(!c){c=document.createElement('div');c.id='t-ch';c.innerHTML='<img alt=""><div><b></b><p></p><i role="progressbar" aria-label="Chargement de la scène" aria-valuemin="0" aria-valuemax="100"><u></u></i></div>';$('#carte').append(c)}
 clearTimeout(c.t);const m=M3D.find(x=>x[0]===id)||M3D[0],u=c.querySelector('u'),b=c.querySelector('i');if(c.hidden||c.dataset.id!==m[0]||c.classList.contains('fin')){c.dataset.id=m[0];c.querySelector('img').src=`3d/v/${m[0]}.webp`;c.querySelector('b').textContent=m[1];c.p=0;u.style.transition='none';u.style.transform='scaleX(0)';u.offsetWidth}
 c.hidden=false;c.classList.remove('fin');c.p=Math.max(c.p,part);u.style.transition=`transform ${duree}s cubic-bezier(.2,.6,.4,1)`;u.style.transform=`scaleX(${c.p})`;b.setAttribute('aria-valuenow',Math.round(c.p*100));if(texte)c.querySelector('p').textContent=texte}
async function trois(){if(!E.s3)return accueil3();if($('#t-choix')){$('#t-choix').hidden=true;if(tel.matches&&pos===2)volet(1)}tour++;$('#tete').innerHTML='<h2>Modèles en 3D</h2>';$('#corps').innerHTML='<p class="note">Chargement du mode 3D…</p>';if(!M3)attente3(E.s3,.05,'Ouverture du mode 3D…',2);
 try{M3??=await import('./3d/mode3d.js?v=d4f21296');if(E.mode!=='3d')return;await M3.entre({esc,refT,glob,dit,brut,doux,lire:verse,va:id=>{E.s3=id;ecrit();trois()},choix:()=>{E.s3=null;mode('3d')},attente:attente3},E.s3)}
 catch(e){console.error(e);attente3();if(E.mode==='3d')$('#corps').innerHTML=e.message==='webgl'?'<p class="note">Ce navigateur ne peut pas afficher la 3D. Activez l\'accélération graphique ou essayez un autre navigateur.</p>':'<p class="note">Le mode 3D n\'a pas pu être chargé. Rechargez la page.</p>'}}

/* ---------- modes et adresse ---------- */
function mode(m,go=true,tient=false){
 stop();E.cleV=null;E.tient=false;E.mode=m;if(m!=='lire')LEC?.ferme();peau();if(!document.body.classList.contains('roman')){pleinE(false);menuAa(false)}$$('#modes button').forEach(b=>b.setAttribute('aria-current',b.dataset.m===m));majPlus();$('#frise').hidden=m!=='voyage'&&m!=='temps';$('#zones').hidden=$('#tous').hidden=m==='temps';if(m!=='3d'||!E.s3)attente3();if(m!=='3d'){M3?.quitte();if($('#t-choix'))$('#t-choix').hidden=true}basculeTous();cAlt.clearLayers();
 if(tient)fermeSiPetit();else if(m!=='voyage'||innerWidth<=1080){$('#fiche').hidden=true;E.lieu=null}cLien.clearLayers();$('#cote').hidden=m==='par'||m==='temps'||m==='obj'||m==='gens'||m==='3d';$('#v2').hidden=!E.duo||$('#cote').hidden;$('main').classList.toggle('comp',m==='par'&&E.par!=null);montreModif();avant=null;volet(POS[m]);map.invalidateSize();
 if(!go)return;if(m==='3d'){ecrit();return trois()}if(m==='obj'){ecrit();return objets()}if(m==='gens'){ecrit();return personnes()}if(m==='par'){ecrit();return recits()}if(m==='voyage')etape(E.i);else if(m==='temps')temps(E.t,{vue:true});else if(m==='lire'){ecrit();texte()}else{ecrit();index()}}
$('#modes').addEventListener('click',e=>{const m=e.target.dataset.m;if(m){if(m==='index'&&E.mode==='index')raz();if(m==='par')E.par=null;if(m==='obj')E.ob=null;if(m==='gens')E.ge=null;if(m==='3d'&&E.mode==='3d')E.s3=null;if(m==='lire')E.v=E.mode==='voyage'?E.v:null;mode(m)}});
let moi='';
function ecrit(){moi=E.mode==='gens'?(E.ge?`personnage-${E.ge}`:'personnages'):E.mode==='obj'?(E.ob?`objet-${E.ob}`:'objets'):E.mode==='3d'?'3d'+(E.s3?'-'+E.s3:''):E.mode==='par'?(E.par==null?'paralleles':`recit-${E.par+1}`):E.mode==='temps'?`epoque-${E.t+1}`:E.mode==='voyage'?`${V().id}-etape-${E.i+1}`:E.mode==='lire'?`lire-${E.b+1}-${E.c+1}`:E.strong||{H:'hebreu',G:'grec'}[E.idx]||'index';try{history.replaceState(null,'','#'+moi)}catch(e){location.hash=moi}}
function lit(){const h=location.hash.slice(1);if(h===moi&&h)return;let m;
 if(m=h.match(/^(.+)-etape-(\d+)$/)){const j=VOY.findIndex(x=>x.id===m[1]);if(j>=0){E.j=j;E.i=Math.min(m[2]-1,VOY[j].stops.length-1)}return mode('voyage')}
 if((m=h.match(/^lire-(\d+)-(\d+)$/))&&grille[m[1]-1]?.[m[2]-1]){E.b=m[1]-1;E.c=m[2]-1;E.v=null;return mode('lire')}
 if(m=h.match(/^epoque-(\d+)$/)){E.t=Math.min(EPO.length,Math.max(1,+m[1]))-1;return mode('temps')}
 if(h==='objets'||(m=h.match(/^objet-(\w+)$/))&&OK[m[1]]){E.ob=h==='objets'?null:m[1];return mode('obj')}
 if(h==='personnages'||(m=h.match(/^personnage-([\w-]+)$/))&&GK[m[1]]){E.ge=h==='personnages'?null:m[1];return mode('gens')}
 if(h==='paralleles'||(m=h.match(/^recit-(\d+)$/))&&PAR[m[1]-1]){E.par=h==='paralleles'?null:m[1]-1;return mode('par')}
 if(/^[HG]\d+$/.test(h))return motO(h);if(h==='hebreu'||h==='grec'){E.idx=h==='grec'?'G':'H';raz();return mode('index')}
 if(m=h.match(/^3d(?:-([a-z-]+))?$/)){E.s3=m[1]||null;return mode('3d')}
 mode(h==='index'?'index':'voyage')}
addEventListener('hashchange',lit);
function versions(){const o=s=>GVER.map(([t,L])=>`<optgroup label="${t}">${L.map(k=>`<option value="${k}" ${k===s?'selected':''}>${VER[k]}</option>`).join('')}</optgroup>`).join('');$('#v1').innerHTML=o(E.v1);$('#v2').innerHTML=o(E.v2);$('#cote').hidden=E.mode==='par'||E.mode==='temps'||E.mode==='obj'||E.mode==='gens'||E.mode==='3d';$('#v2').hidden=!E.duo||$('#cote').hidden;$('#cote').setAttribute('aria-pressed',E.duo);$('main').classList.toggle('duo',E.duo);map.invalidateSize()}
const relit=()=>{if(document.body.classList.contains('roman'))noteRepere();garde();versions();E.mode==='temps'||E.mode==='obj'||E.mode==='gens'?0:E.mode==='3d'?E.s3&&M3?.relit():E.mode==='par'?recits():E.mode==='index'?index(true):texte()};
$('#v1').onchange=e=>{const a=E.v1;E.v1=e.target.value;if(E.v1===E.v2)E.v2=a;relit()};$('#v2').onchange=e=>{const a=E.v2;E.v2=e.target.value;if(E.v1===E.v2)E.v1=a;relit()};$('#cote').onclick=()=>{E.duo=!E.duo;relit()};
addEventListener('keydown',e=>{if(/INPUT|SELECT/.test(e.target.tagName)||e.target.closest?.('#map')||$('#zoom').open)return;const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(!d)return;if(E.mode==='temps'){stop();temps(E.t+d)}else if(E.mode==='voyage'){stop();etape(E.i+d)}else if(E.mode==='par'){if(PAR[E.par+d]&&E.par!=null)recit(E.par+d)}else if(E.mode==='gens'){if(E.ge&&GENS[GK[E.ge].i+d])personne(GENS[GK[E.ge].i+d].k)}else if(E.mode==='obj'){if(E.ob&&OBJ[OK[E.ob].i+d])objet(OBJ[OK[E.ob].i+d].k)}else if(E.mode==='lire')$(`[data-a=${d>0?'csuiv':'cprec'}]`)?.click()});
const borne=()=>{map.invalidateSize({pan:!tel.matches});const o=map.getSize();if(!o.x||!o.y)return;const k=Math.max(o.x/2540,o.y/2020),z=Math.ceil((5+Math.log2(k))*2)/2;map.setMinZoom(Math.max(3,Math.min(6,z)))};new ResizeObserver(borne).observe($('#carte'));borne();

/* ---------- personnages : fiches, famille, lieux ---------- */
let GENS=[];const GK={},CAPV=new Map();
const puceG=p=>`<button data-ge="${p.k}">${esc(p.n)}</button>`,nomG=x=>x[0]==='='?`<span class="libre">${esc(x.slice(1))}</span>`:puceG(GK[x]);
const court=p=>p.n.split(',')[0];
function chargeG(L){GENS=L;GENS.forEach((p,i)=>{p.i=i;GK[p.k]=p;p.v=deco(p.v);p.l=[...new Set(p.e.flatMap(x=>x[2]))].filter(s=>SITES[s]);for(const g of p.v){const a=CAPV.get(g);a?a.push(p.k):CAPV.set(g,[p.k])}})}
const gensLieu=id=>GENS.filter(p=>p.l.some(s=>SITES[s].id===id)),gensEpoque=t=>GENS.filter(p=>p.t===t);
function gensChap(b,c){const m=new Map();for(let v=0;v<grille[b][c];v++)for(const k of CAPV.get(glob(b,c,v))||[])m.set(k,(m.get(k)||0)+1);return[...m].sort((a,b)=>b[1]-a[1]).map(x=>GK[x[0]])}
const blocG=(t,L)=>L.length?`<h3>${t}</h3><div class="puces">${L.map(puceG).join('')}</div>`:'';
function famille(p){
 const par=[p.p,p.m].filter(Boolean),enf=GENS.filter(x=>x.p===p.k||x.m===p.k).map(x=>x.k).concat((p.x||[]).map(x=>'='+x)),con=p.c||[],fs=(p.s||[]).concat(GENS.filter(x=>x!==p&&(p.p&&x.p===p.p||p.m&&x.m===p.m)).map(x=>x.k));
 if(!par.length&&!enf.length&&!con.length&&!fs.length)return'';
 const lig=(t,L)=>`<div class="gen"><small>${t}</small><div class="puces">${L.map(nomG).join('')}</div></div>`;
 return`<h3>Famille</h3><div class="arbre">${par.length?lig(p.k==='jesus'?'Marie, et Joseph selon la loi':par.length>1?'Parents':p.p?'Père':'Mère',par):''}<div class="gen moi"><b>${esc(court(p))}</b>${con.length?`<div class="puces"><small>avec</small>${con.map(nomG).join('')}</div>`:''}</div>${enf.length?lig(enf.length>1?'Enfants':'Enfant',enf):''}</div>${fs.length?`<p class="note" style="margin-bottom:4px">Frères et sœurs cités</p><div class="puces">${fs.map(nomG).join('')}</div>`:''}`}
function personnes(){
 ++tour;cLien.clearLayers();const p=GK[E.ge];$('#fiche').hidden=true;
 if(!p){$('#tete').innerHTML=`<div class="rang"><input id="qh" type="search" autocomplete="off" placeholder="Chercher un personnage" aria-label="Chercher un personnage" value="${esc(E.qh||'')}"></div>`;return listeG()}
 const a=GENS[p.i-1],s=GENS[p.i+1],ho=GENS.filter(x=>x!==p&&x.f[0]===p.f[0]),n=p.v.length;
 $('#tete').innerHTML=`<div class="rang"><button class="bt" data-a="lgens">Tous les personnages</button><span style="flex:1"></span><button class="bt" ${a?`data-ge="${a.k}"`:'disabled'} aria-label="Personnage précédent">‹</button><button class="bt" ${s?`data-ge="${s.k}"`:'disabled'} aria-label="Personnage suivant">›</button></div>`;
 $('#corps').innerHTML=`<h2>${esc(p.n)}</h2><p>${esc(p.d)}</p><div class="puces"><button data-ep="${p.t}">${esc(EPO[p.t].n)}</button></div>
 ${famille(p)}<h3>Moments clés</h3><ol class="mom">${p.e.map(([r,t,l])=>`<li>${esc(t)}<div class="puces"><button data-vg="${r.join()}">${refT(...r)}</button>${l.map(k=>SITES[k]).filter(Boolean).map(x=>`<button class="li" data-l="${x.id}">${esc(x.n)}</button>`).join('')}</div></li>`).join('')}</ol>
 ${n?`<h3>Dans le texte</h3><button class="bt" data-a="vgens">Voir ${n>1?`les ${n.toLocaleString('fr')} versets où son nom apparaît`:'le verset où son nom apparaît'}</button>`:''}
 ${p.o?`<h3>Voyages</h3><div class="puces">${p.o.map(k=>VOY.find(v=>v.id===k)).filter(Boolean).map(v=>`<button data-voy="${v.id}">${esc(v.n)} : ${esc(v.long)}</button>`).join('')}</div>`:''}
 ${blocG('Même nom, autre personne',ho)}${p.b?`<h3>Objets archéologiques liés</h3>${rangO(p.b.map(k=>OK[k]).filter(Boolean))}`:''}`;
 $('#corps').scrollTop=0;carteLieux(p.l.map(k=>[SITES[k].id,1]).filter((x,i,A)=>A.findIndex(y=>y[0]===x[0])===i),'',8);if(!p.l.length)carteVide()}
function listeG(){
 const q=plat(E.qh||''),R=GENS.filter(p=>!q||(' '+plat([p.n,p.d,...p.f].join(' '))).includes(' '+q)),T=[...new Set(R.map(p=>p.t))].sort((a,b)=>a-b);
 $('#corps').innerHTML=`<p class="note">${q?`${R.length} personnage${R.length>1?'s':''}`:`${GENS.length} personnages, classés par époque.`}</p>${T.map(t=>`<h3>${esc(EPO[t].n)}</h3><div class="mots gens">${R.filter(p=>p.t===t).map(p=>`<button data-ge="${p.k}"><span><b>${esc(p.n)}</b><br><span class="n">${esc(p.d)}</span></span></button>`).join('')}</div>`).join('')}`;$('#corps').scrollTop=E.yh||0;
 const m=new Map();for(const p of R)for(const i of new Set(p.l.map(s=>SITES[s].id)))m.set(i,(m.get(i)||0)+1);m.size?carteLieux([...m].sort((a,b)=>b[1]-a[1]),'',8):carteVide()}
function personne(k){stop();if(E.mode==='gens'&&!E.ge)E.yh=$('#corps').scrollTop;E.ge=k;mode('gens')}
/* gestes communs aux trois panneaux */
function gestesG(b){const d=b.dataset;if(d.ge){personne(d.ge);return true}if(d.a==='lgens'){personne(null);return true}if(d.ep!=null&&b.closest('#corps')&&E.mode==='gens'){stop();E.t=+d.ep;mode('temps');return true}
 if(d.vg){const[x,c,v,w]=d.vg.split(',').map(Number);lire(x,c,[v,w??v]);return true}
 if(d.a==='vgens'){const p=GK[E.ge];phrase({t:p.n,q:p.f,m:'gens',v:p.v,k:p.k});return true}}
{const b=document.createElement('button');b.dataset.m='gens';b.textContent='Personnages';$('#modes [data-m=lire]').after(b);const c=$('#modes [data-m=index]');c.innerHTML='<span class="lg">Concordances</span><span class="ct">Mots</span>';c.setAttribute('aria-label','Concordances')}

/* ---------- recherche unique ---------- */
const NORM={},plat=s=>sansAcc(s).replace(/œ/g,'oe').replace(/[^\p{L}\d]+/gu,' ').trim();
const VIDES=new Set('le la les l de des du d un une et en a au aux dans sur'.split(' '));
/* texte d'une version, sans accents ni ponctuation, un verset par case */
async function norme(v){if(NORM[v])return NORM[v];await Promise.all([0,1,2,3].map(g=>groupe(v,g)));if(NORM[v])return NORM[v];
 const N=[];for(let b=0;b<66;b++){(TXT[v]?.[b]||[]).forEach((C,c)=>C.forEach((t,i)=>{N[off[b][c]+i]=' '+plat(brut(t))+' '}));if(b%6===5)await new Promise(r=>setTimeout(r))}
 return NORM[v]=N}
/* o.q : mots à trouver ; o.m : suite (expression exacte), tous (dans le même verset), nom (l'un des noms, avec majuscule) */
async function fouille(o,v){const N=await norme(v),pl='(?:s|x)?',vs=[],re=o.m==='nom'?[new RegExp(` (?:${o.q.join('|')}) `)]:o.m==='suite'?[new RegExp(` ${o.q.map(x=>x+pl).join(' ')} `)]:o.q.map(x=>new RegExp(` ${x+pl} `));
 N.forEach((t,g)=>{if(re.every(r=>r.test(t)))vs.push(g)});
 const long=o.q.filter(x=>x.length>2&&!VIDES.has(x)),cib=new Set((o.m==='nom'?o.q.flatMap(x=>x.split(' ')):long.length?long:o.q).flatMap(x=>[x,x+'s',x+'x'])),F=new Set();
 const R=vs.filter(g=>{const[b,c,i]=loc(g);let ok=o.m!=='nom';for(const[m]of brut(TXT[v][b][c][i]).matchAll(MOT))if(cib.has(plat(m))){if(o.m==='nom'&&m[0]===m[0].toLowerCase())continue;F.add(m);ok=true}return ok});
 return{vs:R,mots:[...F]}}
/* page des versets, dans les concordances */
async function versetsDe(){const n=tour,o=E.phrase,v=E.v1;if(o.v){$('#corps').innerHTML='<p class="note">Lecture du texte…</p>';await Promise.all([...new Set(o.v.map(x=>gdu(loc(x)[0])))].map(g=>groupe(v,g)));if(n!==tour)return;const C=new Set(o.q.concat(GK[o.k].n.split(',')[0]).map(plat)),F=new Set();for(const g of o.v){const[b,c,i]=loc(g);for(const[m]of brut(TXT[v]?.[b]?.[c]?.[i]||'').matchAll(/[A-Za-zÀ-ÖØ-öø-ÿœŒ-]+/g))for(const w of[m,...m.split('-')])if(C.has(plat(w))&&w[0]!==w[0].toLowerCase())F.add(w)}return resultats({titre:o.t,vs:o.v,mots:[...F],sous:'repérés dans Segond'})}
 if(!NORM[v])$('#corps').innerHTML=`<p class="note">Lecture de la version ${esc(COURT[v])}…</p>`;
 const r=await fouille(o,v);if(n!==tour)return;
 if(o.m==='nom'&&!r.vs.length&&o.s)return motO(o.s);
 return resultats({titre:o.t,vs:r.vs,mots:r.mots,sous:`dans la version ${COURT[v]}${o.m==='tous'?', avec tous ces mots':''}`})}
function phrase(o){stop();raz();E.idx='mots';E.q=o.m==='nom'?o.t:o.q.join(' ');E.phrase=o;mode('index')}

/* livres : abréviations courantes */
const ABR=`ge gn gen|ex exo|le lv lev|no nb nom|de dt deut|jos|jg jug|rt ru|1s 1sa 1sam|2s 2sa 2sam|1r 1ro|2r 2ro|1ch 1chr|2ch 2chr|esd ezra|ne neh|est|jb|ps psaume|pr prov proverbe|ec ecc eccl qo qohelet qoheleth|ct ca cant cantique des cantiques|es esa is isa isaie|jer jr|la lam lm|ez eze|da dn dan|os|jl|am|ab abd|jon|mi mic|na nah|ha hab|so soph|ag agg|za zac zach|mal ml|mt mat matt|mc mr|lu lc|jn|ac act actes des apotres|ro rm rom|1co 1cor|2co 2cor|ga gal|ep eph|ph phi phil|col|1th 1thess|2th 2thess|1ti 1tim 1tm|2ti 2tim 2tm|tit tt|phm philem|he heb|ja jc jac|1p 1pi 1pier|2p 2pi 2pier|1jn 1j|2jn 2j|3jn 3j|jud jude|ap apo apoc`.split('|');
let LIVK;function livres(q){LIVK??=LIV.map((n,b)=>{const k=plat(n).replace(/ /g,'');return[b,k,new Set([k,...ABR[b].split(' ').map(x=>x),ABR[b].replace(/ /g,'')])]});
 q=q.replace(/^(iii|ii|i) /,m=>m.trim().length).replace(/^(premiere?|deuxieme|troisieme) /,m=>({p:1,d:2,t:3})[m[0]]).replace(/^(actes|cantique) des .*/,'$1').replace(/^(livre|epitre|lettre|evangile)( (de|du|des|a|aux|selon|d))* /,'').replace(/ /g,'');if(!q)return[];
 const x=LIVK.filter(l=>l[2].has(q));if(x.length)return x.map(l=>l[0]);return q.replace(/^\d/,'').length>1?LIVK.filter(l=>l[1].startsWith(q)).map(l=>l[0]):[]}
/* « Jean 3.16 », « 1 Rois 18:20-40 », « ps 23 », « Genèse » */
function reference(s){const t=sansAcc(s).trim().replace(/[–—]/g,'-').replace(/\s+/g,' ').replace(/ ?(chapitre|chap\.?|ch\.) ?/g,' ').replace(/,? ?(versets?|vv?\.?) ?(?=\d)/g,'.');
 const m=t.match(/^((?:[1-3]|i{1,3}(?= )|premiere?|deuxieme|troisieme)? ?[a-z][a-z' ]*?)\.? ?(?:(\d{1,3})(?: ?[.:, ] ?(\d{1,3})(?: ?(?:-|a|et) ?(\d{1,3}))?)?)?[ .:,-]*$/);if(!m)return[];
 return livres(m[1].replace(/'/g,' ').trim()).slice(0,4).map(b=>{const G=grille[b];let c=m[2]?+m[2]:null,v=m[3]?+m[3]:null,w=m[4]?+m[4]:null;if(G.length===1&&c&&!v&&c>1){v=c;c=1}
  if(c===null)return{t:LIV[b],s:`Livre, ${G.length} chapitre${G.length>1?'s':''}`,sc:93,go:()=>lire(b,0)};
  if(!c||c>G.length)return{t:LIV[b],s:`Ce livre s'arrête au chapitre ${G.length}`,sc:200,go:()=>lire(b,G.length-1)};
  if(v===null)return{t:`${LIV[b]} ${c}`,s:`Chapitre, ${G[c-1]} versets`,sc:200,go:()=>lire(b,c-1)};
  if(!v||v>G[c-1])return{t:`${LIV[b]} ${c}`,s:`Ce chapitre s'arrête au verset ${G[c-1]}`,sc:200,go:()=>lire(b,c-1)};
  w=w&&w>v?Math.min(w,G[c-1]):v;return{t:refT(b,c-1,v-1,w-1),s:'',ap:[b,c-1,v-1],sc:210,go:()=>lire(b,c-1,[v-1,w-1])}})}
function lire(b,c,v=null){stop();mode('lire',false);va(b,c,v)}

const M3D=[['tabernacle','Le tabernacle','La tente du désert et son parvis'],['temple-de-salomon','Le temple de Salomon','Jérusalem, vers 950 av. J.-C.'],['temple-d-herode',"Le temple d'Hérode",'Jérusalem, vers 30 apr. J.-C.'],['arche-de-noe',"L'arche de Noé","Sur les montagnes d'Ararat"],['bethesda','La piscine de Béthesda','Jérusalem, vers 30 apr. J.-C.'],['bateau-de-paul','Le bateau du naufrage de Paul','Au large de Malte, vers 60 apr. J.-C.'],['tombe','Une tombe du Ier siècle','Jardin et tombe taillée dans le roc'],['creche','La naissance de Jésus','Une maison de Bethléem, la nuit'],['capernaum','Capernaüm et la barque de Galilée','Un village de pêcheurs au Ier siècle'],['arche-de-l-alliance',"L'arche de l'alliance",'Le coffre et ses deux chérubins'],['chandelier','Le chandelier à sept branches',"La menora d'or battu"],['table-des-pains','La table des pains','Les pains de proposition'],['autel-de-bronze',"L'autel des holocaustes","L'autel portatif du tabernacle"],['mer-de-bronze','La mer de bronze','Le grand bassin du temple']];
let FI;/* fiches de recherche : [groupe, titre, sous-titre, action, poids, autres noms, texte] */
async function fiches(){if(FI)return FI;const nb=(n,m)=>`${n.toLocaleString('fr')} ${m}${n>1?'s':''}`,F=[];let NO=[];try{NO=await js('noms.json')}catch(e){}
 if(FI)return FI;const f=(g,t,s,go,p=0,al=[],tx='')=>F.push({g,t,s,go,p,k:plat(t),al:al.map(plat),tx:plat(s+' '+tx)});
 for(const p of LIEUX)f('Lieux',p.n,`${TYPES[p.t]||'Lieu'}, ${p.r.length?nb(p.r.length,'verset'):'non cité par son nom'}${SLUG[p.id]?', fiche archéologique':''}${p.c.length?'':', emplacement inconnu'}`,()=>lieuDe(p.id),Math.min(9,Math.log2(1+p.r.length)),[p.en,...Object.values(p.f||{}).flat()]);
 const vus=new Set(GENS.flatMap(p=>[...p.f,p.n.split(',')[0]].map(plat))),autres=new Map();for(const[n,,,,al]of NO)autres.set(plat(n),al);
 for(const p of GENS)f('Personnages',p.n,p.d,()=>personne(p.k),5+Math.min(9,Math.log2(1+p.v.length)*.9),[...p.f,...(GENS.filter(x=>x.f[0]===p.f[0]).length>1&&p.k!=='ozias'?[]:[court(p),...p.f].flatMap(x=>autres.get(plat(x))||[])),court(p)]);
 for(const[n,ids,k,d,al]of NO)if(!vus.has(plat(n)))f('Personnages',n,d||`Nom propre${k?`, ${nb(k,'emploi')} dans l'hébreu et le grec`:''}`,()=>GVER[2][1].includes(E.v1)&&ids[0]?motO(ids[0]):phrase({t:n,q:[n,...al].map(plat),m:'nom',s:ids[0]}),(d?5:0)+Math.min(5,Math.log2(1+k)/2),al);
 VOY.forEach((x,j)=>{const go=i=>()=>{stop();fermeSiPetit();E.j=j;E.i=i;mode('voyage')};f('Voyages',x.n,`${x.long}, ${x.stops.length} étapes`,go(0),6,[x.long]);x.stops.forEach((s,i)=>f('Voyages',`${x.n}, étape ${i+1} : ${SITES[s.s]?.n||''}`,s.t,go(i),-20,[SITES[s.s]?.n||'']))});
 for(const o of OBJ)f('Objets',o.n,[o.d,o.mus].filter(Boolean).join(', '),()=>objet(o.k),4,[],[o.ou,o.a,o.b].join(' '));
 PAR.forEach((p,i)=>f('Récits parallèles',p[0],`${p[1]}, ${p[2].map(([x])=>LIV[loc(x)[0]]).filter((x,k,a)=>a.indexOf(x)===k).join(', ')}`,()=>recit(i),2));
 EPO.forEach((e,i)=>{const go=()=>{stop();E.t=i;mode('temps')};f('Chronologie',e.n,String(e.a).replace(/^[−-](\d+)$/,'Vers $1 av. J.-C.').replace(/^(\d+)$/,'Vers $1 apr. J.-C.'),go,3,[],e.t);for(const v of e.ev)f('Chronologie',v[1],[v[0],e.n].filter(Boolean).join(', '),go,1)});
 const Z=new Map();for(const z of ZONES){f('Zones',z.n,z.d,()=>zoneDe(z),2);for(const q of z.z){const n=q[0].replace(/ \(.*| : .*/g,'');Z.has(n)?Z.get(n).push([z,q]):Z.set(n,[[z,q]])}}
 for(const[n,L]of Z)f('Zones',n,L.length>1?`Sur ${L.length} cartes, dont ${L.slice(0,2).map(([z])=>z.n).join(' et ')}`:`${L[0][0].n}, ${L[0][0].d.charAt(0).toLowerCase()+L[0][0].d.slice(1)}`,()=>zoneDe(...L[0]),0,L.map(x=>x[1][0]));
 for(const[id,n,s]of M3D)f('Modèles 3D',n,s,()=>{stop();E.s3=id;mode('3d')},4);
 return FI=F}
function lieuDe(id){stop();raz();E.idx='lieux';E.q='';E.lieuR=id;mode('index');ouvre(id)}
function zoneDe(z,q){stop();if(E.mode!=='voyage'&&(E.mode!=='lire'||E.roman))mode('voyage');fermeSiPetit();E.zone=z.id;$('#zones').value=z.id;garde();zones();if(q)setTimeout(()=>map.flyTo(q[2],Math.max(5,Math.min(8,map.getZoom())),{animate:!doux,duration:.8}),60)}
function ecart(a,b,max){if(Math.abs(a.length-b.length)>max)return 9;let P=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const Q=[i];for(let j=1;j<=b.length;j++)Q[j]=Math.min(P[j]+1,Q[j-1]+1,P[j-1]+(a[i-1]!==b[j-1]));P=Q}return P[b.length]}
function noteR(x,q,M){const deb=(k,m)=>(' '+k).includes(' '+m);let s=0;
 if(x.k===q)s=100;else if(x.al.includes(q))s=92;else if(q.length>1&&x.k.startsWith(q))s=80;else if(M.length&&M.every(m=>deb(x.k,m)))s=66;else if(q.length>1&&x.al.some(a=>a.startsWith(q)))s=60;else if(M.length>1&&x.al.some(a=>M.every(m=>deb(a,m))))s=50;else if(q.length>3&&x.k.includes(q))s=36;else if(q.length>3&&M.length&&M.every(m=>deb(x.k+' '+x.tx,m)))s=24;
 return s&&s+x.p}

const D=document.createElement('dialog');D.id='cherche';D.setAttribute('aria-label','Rechercher dans l\'atlas');
D.innerHTML=`<div class="chh"><input id="qg" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" role="combobox" aria-expanded="true" aria-controls="qr" aria-label="Rechercher dans l'atlas" placeholder="Lieu, verset, personnage, objet, mot…"><button id="qx">Fermer</button></div><div id="qr" role="listbox" aria-label="Résultats"></div>`;document.body.append(D);
const BR=document.createElement('button');BR.id='rech';BR.setAttribute('aria-label','Rechercher');BR.title='Rechercher (touche / ou Ctrl K)';BR.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg><span>Rechercher</span>';$('.ver').prepend(BR);
let RQ=[],act=0,nq=0,tg,plus=new Set(),recents=[];try{recents=JSON.parse(localStorage.getItem('atlas-r')||'[]').filter(x=>typeof x==='string').slice(0,6)}catch(e){}
function rouvre(){if(!LIEUX.length||$('#zoom').open||D.open)return;stop();D.showModal();const i=$('#qg');i.focus();i.select();plus.clear();propose()}
const optsR=()=>$$('#qr [role=option]');
function actif(i,voir=true){const L=optsR();if(!L.length){$('#qg').removeAttribute('aria-activedescendant');return}act=(i+L.length)%L.length;L.forEach((b,k)=>b.setAttribute('aria-selected',k===act));$('#qg').setAttribute('aria-activedescendant',L[act].id);if(voir)L[act].scrollIntoView({block:'nearest'})}
function rendQ(G,q){RQ=[];const el=$('#qr');el.innerHTML=G.map(g=>{const n=plus.has(g.n)?40:g.max||5,L=g.L.slice(0,n);return`<div role="group" aria-label="${esc(g.n)}"><h3>${esc(g.n)}</h3>${L.map(x=>{RQ.push(x);return`<button role="option" tabindex="-1" id="qo${RQ.length-1}"><b>${esc(x.t)}</b>${x.h||x.s?`<span>${x.h||esc(x.s)}</span>`:''}</button>`}).join('')}${g.L.length>L.length&&!plus.has(g.n)?`<button class="qplus" data-plus="${esc(g.n)}">${g.L.length-L.length>35?'En voir plus':`Voir les ${g.L.length-L.length} autres`}</button>`:''}</div>`}).join('')||`<p class="note">Rien pour « ${esc(q)} ». Essayez une autre orthographe.</p>`;actif(Math.min(act,Math.max(0,RQ.length-1)),false)}
const LEX=(l,q)=>({t:`Concordance ${l==='H'?'hébraïque':'grecque'} : ${q}`,s:l==='H'?'Mots de l\'Ancien Testament derrière les traductions':'Nouveau Testament et Septante',go:()=>{stop();raz();E.idx=l;E.let=null;E.q=q;mode('index')}});
async function propose(){const n=++nq,s=$('#qg').value.trim(),q=plat(s);clearTimeout(tg);act=0;
 if(!s){const P=x=>({t:x,go:null});return rendQ([...(recents.length?[{n:'Recherches récentes',L:recents.map(P),max:6}]:[]),{n:'Exemples',L:['Jean 3.16','Bethléhem','Abraham','stèle de Mésha','le bon berger','Exode'].filter(x=>!recents.includes(x)).map(P),max:6}],'')}
 const F=await fiches();if(n!==nq)return;
 if(/^[HG]\d+$/i.test(s)){const S=await strongs();if(n!==nq)return;const x=S.get(s.toUpperCase());return rendQ(x?[{n:'Numéro de Strong',L:[{t:`${x.m} ${x.t}`,s:`${x.id}, ${sens(x)}`,go:()=>motO(x.id)}]}]:[],s)}
 if(/[\u0590-\u05ff\u0370-\u03ff\u1f00-\u1fff]/.test(s))return rendQ([{n:'Mots originaux',L:[LEX(/[\u0590-\u05ff]/.test(s)?'H':'G',s)]}],s);
 const M=q.split(' ').filter(x=>!VIDES.has(x)),ref=reference(s),G=new Map();
 let R=F.map(x=>[noteR(x,q,M),x]).filter(x=>x[0]>(ref.some(y=>y.sc>=200)?79:0));
 if(!R.some(x=>x[0]>=60)&&!ref.length&&q.length>3){const max=q.length>6?2:1;R=R.concat(F.filter(x=>x.p>-9).map(x=>[Math.min(ecart(q,x.k,max),...x.al.map(a=>ecart(q,a,max))),x]).filter(x=>x[0]<=max).map(([e,x])=>[55-e*8+x.p,x]))}
 const vu=new Set();R.sort((a,b)=>b[0]-a[0]||a[1].k.length-b[1].k.length);
 for(const[c,x]of R){if(vu.has(x))continue;vu.add(x);const g=G.get(x.g)||G.set(x.g,{n:x.g,L:[],sc:c,max:x.g==='Voyages'||x.g==='Zones'?3:4}).get(x.g);g.L.push(x)}
 if(ref.length)G.set('Référence',{n:'Référence',L:ref,sc:Math.max(...ref.map(x=>x.sc))+12});
 const chiffres=ref.some(x=>x.sc>=200),mots=q.split(' ').filter(Boolean),tq=(m,vs)=>({t:m==='tous'?'Versets avec tous ces mots':`« ${s} »`,s:vs?`${vs.length.toLocaleString('fr')} verset${vs.length>1?'s':''} dans ${VER[E.v1]}`:`Chercher dans ${VER[E.v1]}`,go:()=>phrase({t:s,q:mots,m})});
 const texte=q.length>2&&!chiffres;if(texte)G.set('T',{n:'Dans le texte',L:[tq('suite')],sc:57,max:6});const orig=()=>mots.length===1&&G.set('L',{n:'Mots originaux',L:[LEX('H',s),LEX('G',s)],sc:-1});
 const tri=()=>rendQ([...G.values()].sort((a,b)=>b.sc-a.sc),s);tri();$('#qr').scrollTop=0;
 for(const x of ref)if(x.ap)groupe(E.v1,gdu(x.ap[0])).then(()=>{const t=TXT[E.v1]?.[x.ap[0]]?.[x.ap[1]]?.[x.ap[2]];if(n===nq&&t){x.s=brut(t);const a=act;tri();actif(a,false)}}).catch(()=>{});
 if(texte&&!navigator.connection?.saveData)tg=setTimeout(async()=>{try{
  const v=E.v1,a=await fouille({q:mots,m:'suite'},v);if(n!==nq)return;const b=mots.length>1?await fouille({q:mots,m:'tous'},v):null;if(n!==nq)return;
  const L=[];if(a.vs.length)L.push(tq('suite',a.vs));if(b&&b.vs.length>a.vs.length)L.push(tq('tous',b.vs));const S=a.vs.length?a:b||a;
  const re=S.mots.length?new RegExp(`(?<![\\wÀ-ÿœ])(${S.mots.join('|')})(?![\\wÀ-ÿœ])`,'g'):null;
  for(const g of S.vs.slice(0,3)){const[B,C,I]=loc(g);let t=brut(TXT[v][B][C][I]);if(re){re.lastIndex=0;const p=re.exec(t)?.index||0;if(p>70)t='…'+t.slice(t.indexOf(' ',p-45)+1)}L.push({t:refT(B,C,I),h:re?t.split(re).map((y,k)=>k%2?`<mark>${esc(y)}</mark>`:esc(y)).join(''):esc(t),go:()=>{stop();verse(g)}})}
  if(L.length){G.get('T').L=L;orig()}else G.delete('T');const k=act,avant=RQ[k],y=$('#qr').scrollTop;tri();$('#qr').scrollTop=y;const p=RQ.indexOf(avant);if(k&&p>=0)actif(p,false)}catch(e){console.error(e)}},NORM[E.v1]?120:350)}
function valide(b){const x=RQ[+b.id.slice(2)];if(!x)return;if(!x.go){$('#qg').value=x.t;$('#qg').focus();plus.clear();return propose()}
 const s=$('#qg').value.trim();recents=[s,...recents.filter(r=>r!==s)].slice(0,6);try{localStorage.setItem('atlas-r',JSON.stringify(recents))}catch(e){}D.close();x.go()}
BR.onclick=rouvre;$('#qx').onclick=()=>D.close();
$('#qg').addEventListener('input',()=>{plus.clear();propose()});
D.addEventListener('click',e=>{if(e.target===D)return D.close();const p=e.target.closest('[data-plus]');if(p){plus.add(p.dataset.plus);const y=$('#qr').scrollTop;return propose().then(()=>{$('#qr').scrollTop=y;$('#qg').focus()})}const b=e.target.closest('[role=option]');if(b)valide(b)});
D.addEventListener('keydown',e=>{e.stopPropagation();if(e.target.id!=='qg')return;const d={ArrowDown:1,ArrowUp:-1}[e.key];if(d){e.preventDefault();actif(act+d)}else if(e.key==='Escape'){e.preventDefault();D.close()}else if(e.key==='Enter'&&!e.isComposing){e.preventDefault();const b=optsR()[act];if(b)valide(b)}});
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()==='k'||e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)){e.preventDefault();rouvre()}});

/* ---------- menu : trois entrées et « Plus » sur téléphone ---------- */
const NV=$('#modes'),SEC=['temps','par','obj','index','3d'],BP=document.createElement('button'),MP=document.createElement('div');
NV.prepend($('#modes [data-m=lire]'),$('#modes [data-m=voyage]'));$('#modes [data-m=index]').textContent='Concordances';SEC.forEach(m=>$(`#modes [data-m="${m}"]`).classList.add('sec'));
BP.id='bplus';BP.setAttribute('aria-haspopup','true');BP.setAttribute('aria-expanded','false');NV.append(BP);
MP.id='mplus';MP.hidden=true;MP.innerHTML=SEC.map(m=>`<button data-va="${m}">${$(`#modes [data-m="${m}"]`).textContent}</button>`).join('');document.body.append(MP);
function majPlus(){const o=SEC.includes(E.mode);BP.textContent=o?$(`#modes [data-m="${E.mode}"]`).textContent:'Plus';BP.setAttribute('aria-current',o);BP.setAttribute('aria-label',o?`${BP.textContent}, ouvrir le reste du menu`:'Plus : ouvrir le reste du menu');MP.querySelectorAll('button').forEach(b=>b.setAttribute('aria-current',b.dataset.va===E.mode));plusM(false)}
function plusM(o){MP.hidden=!o;BP.setAttribute('aria-expanded',o);if(o){const r=BP.getBoundingClientRect();MP.style.top=r.bottom+'px';MP.style.right=Math.max(6,innerWidth-r.right)+'px'}}
BP.onclick=e=>{e.stopPropagation();plusM(MP.hidden);if(!MP.hidden&&e.detail===0)MP.firstChild.focus()};
MP.onclick=e=>{const b=e.target.closest('button');if(b){plusM(false);$(`#modes [data-m="${b.dataset.va}"]`).click()}};
document.addEventListener('pointerdown',e=>{if(!MP.hidden&&!MP.contains(e.target)&&e.target!==BP)plusM(false)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!MP.hidden){plusM(false);BP.focus()}});addEventListener('resize',()=>plusM(false));

/* ---------- mode roman en plein écran ---------- */
const BQ=document.createElement('button');BQ.id='bquitte';BQ.type='button';BQ.hidden=true;BQ.setAttribute('aria-label','Quitter le plein écran');BQ.title='Quitter le plein écran';
BQ.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>';document.body.append(BQ);
let tPlein=0;const plein=()=>document.body.classList.contains('plein');
function pleinE(o){if(o===plein())return;const D=document,R=D.documentElement;if(o)noteRepere();const v=repere,c=E.c;D.body.classList.toggle('plein',o);BQ.hidden=!o;tPlein=performance.now();BQ.classList.remove('dis');
 const place=()=>{const s=v!=null&&$(`#r${c}-${v}`);if(s)$('#corps').scrollTop=Math.max(0,s.offsetTop-88)};if(o){place();repere=null}
 /* l'iPhone ne laisse pas une page passer en plein écran : le texte occupe alors toute la page */
 if(o){(R.requestFullscreen||R.webkitRequestFullscreen)&&Promise.resolve((R.requestFullscreen||R.webkitRequestFullscreen).call(R)).then(place).catch(()=>{});$('#corps').focus({preventScroll:true})}
 else{if(D.fullscreenElement||D.webkitFullscreenElement)Promise.resolve((D.exitFullscreen||D.webkitExitFullscreen).call(D)).catch(()=>{});$('.bplein')?.focus({preventScroll:true})}avance()}
BQ.onclick=()=>pleinE(false);
for(const n of['fullscreenchange','webkitfullscreenchange'])document.addEventListener(n,()=>{if(!(document.fullscreenElement||document.webkitFullscreenElement))pleinE(false)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&plein()&&!$('dialog[open]'))pleinE(false)});
{$('#corps').addEventListener('scroll',()=>{if(!plein())return;const t=$('#corps').scrollTop;if(performance.now()-tPlein<1200){yLu=t;return}if(Math.abs(t-yLu)<12)return;BQ.classList.toggle('dis',t>yLu);yLu=t},{passive:true});$('#corps').addEventListener('click',()=>{if(plein())BQ.classList.remove('dis')})}

map.setView([37,30],5);versions();
Promise.all(['grille.json','lieux.json','sites.json','voyages.json','zones.json','etendues.json','epoques.json','paralleles.json','objets-4.json','options.json','gens.json'].map(js)).then(([g,l,s,v,zo,et,ep,pa,ob,op,ge])=>{OPT=op;OBJ=ob;OBJ.forEach((o,i)=>{o.i=i;OK[o.k]=o});EPO=ep;PAR=pa;PAR.forEach((p,i)=>p[2].forEach(([x],k)=>{const a=PDEB.get(x);a?a.push([i,k]):PDEB.set(x,[[i,k]])}));
 ZONES=zo;ETEND=Object.fromEntries(et);$('#zones').innerHTML='<option value="auto">Zones selon le récit</option><option value="">Aucune zone</option>'+zo.map(z=>`<option value="${z.id}">${esc(z.n)}, ${esc(z.d.charAt(0).toLowerCase()+z.d.slice(1))}</option>`).join('');if(E.zone!==''&&!zo.some(z=>z.id===E.zone))E.zone='auto';$('#zones').value=E.zone;$('#zones').hidden=E.mode==='temps';
 grille=g;let n=0;off=g.map(B=>B.map(k=>{const o=n;n+=k;return o}));
 LIEUX=l.map(r=>({id:r[0],n:r[1],en:r[2],t:r[3],c:r[4],r:deco(r[5]),f:r[6],img:r[7]}));
 for(const p of LIEUX){PID[p.id]=p;for(const x of p.r){const a=PV.get(x);a?a.push(p.id):PV.set(x,[p.id])}}
 for(const x of s){SITES[x.k]=x;SLUG[x.id]??=x.k}VOY=v;chargeG(ge);E.j=Math.max(0,v.findIndex(x=>x.id==='noe'));grouper();$('#tous').hidden=E.mode==='temps';lit();
}).catch(e=>{console.error(e);$('#corps').innerHTML='<p class="note">Les données n\'ont pas pu être chargées. Rechargez la page.</p>'});
}
