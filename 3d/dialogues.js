/* Ce que disent les personnages : une phrase courte quand on clique sur l'un d'eux, et dans certains lieux une vraie conversation entre deux personnes, qu'on suit en s'approchant. */
import*as SONS from'./sons.js?v=1c848923';import{CLIC,CONV}from'./paroles.js?v=1c848923';
/* mètres et secondes : portée du clic, distance où une conversation commence, où ses sous-titres s'affichent, repos avant de la reprendre, durée d'affichage d'une phrase cliquée */
export const DIALOGUE={clic:8,debut:6,lisible:8,repos:150,bulle:3.2};
/* langue de chaque lieu ; ailleurs les gens ne parlent pas */
const LANGUE={tabernacle:'he','temple-de-salomon':'he','temple-d-herode':'he',bethesda:'ar',capernaum:'ar','bateau-de-paul':'el'};
/* à bord, on parle grec ; sans voix enregistrée, la phrase s'affiche seulement. Paul ne dit que des paroles du récit (Actes 27.25 et 27.34, traduction Segond 1910) ; les autres saluts sont composés pour l'atlas */
const ECRIT={el:{h:[['Χαῖρε.','Salut à toi.'],['Πόθεν εἶ;',"D'où es-tu ?"],['Ὁ ἄνεμος μέγας ἐστίν.','Le vent est fort.']],f:[['Χαῖρε.','Salut à toi.'],['Ὁ ἄνεμος μέγας ἐστίν.','Le vent est fort.']],
 n:[['Ἐκβάλλομεν τὸν σῖτον εἰς τὴν θάλασσαν.','Nous jetons le blé à la mer.'],['Ὁ ἄνεμος ἐναντίος ἐστίν.','Le vent est contraire.'],['Γῆ ἐγγύς ἐστιν.','La terre est proche.']],s:[['Χαῖρε.','Salut à toi.'],['Τίς εἶ;','Qui es-tu ?'],['Μεῖνον ἐν τῷ πλοίῳ.','Reste dans le bateau.']],
 paul:[['Διὸ εὐθυμεῖτε, ἄνδρες· πιστεύω γὰρ τῷ θεῷ ὅτι οὕτως ἔσται καθ’ ὃν τρόπον λελάληταί μοι.',"C'est pourquoi, ô hommes, rassurez-vous, car j'ai cette confiance en Dieu qu'il en sera comme il m'a été dit. (Actes 27.25)",8],['Διὸ παρακαλῶ ὑμᾶς μεταλαβεῖν τροφῆς· τοῦτο γὰρ πρὸς τῆς ὑμετέρας σωτηρίας ὑπάρχει.','Je vous invite donc à prendre de la nourriture, car cela est nécessaire pour votre salut. (Actes 27.34)',8]]}};
/* personne ne met de phrases inventées dans la bouche de Jésus */
const muet=o=>/jesus|ange/.test(o.g.x.cle)||o.muet||o.g.x.dort;
/* la phrase dépend de la personne et de l'endroit : voir fabrique/paroles.mjs pour les lettres */
const dedans=(X,o)=>(X.zones||[]).some(z=>!z.clair&&o.x>z.a[0]&&o.x<z.b[0]&&o.y+1>z.a[1]&&o.y+1<z.b[1]&&o.z>z.a[2]&&o.z<z.b[2]);
const qui=(o,id,X)=>{const c=o.g.x.cle,F=/^(femme|porteuse)/.test(c);if(o.M)return'm';if(o.g.x.qui)return o.g.x.qui;if(/^tireur/.test(c))return't';if(id==='capernaum'&&dedans(X,o))return o.z<-25?'i':F?'ef':'e';return/^porteuse/.test(c)?'v':F?'f':/pecheur/.test(c)?'p':'h'};
/* foule.js place le repère d'une personne couchée 0,90 m sous son corps */const bas=o=>o.M?o.y+.85:o.y,tete=o=>bas(o)-o.y+(o.M?.5:1.95*o.e);
let bulle=null,conv=null,X0=null,fin=0,rang=0;
/* la personne qui se trouve au point touché */
export function personne(F,id,p){if(!F||!LANGUE[id])return null;let r=null,v=.45;for(const o of F.L){if(muet(o)||p.y<bas(o)-.15||p.y>bas(o)+(o.M?.7:2.15*o.e))continue;const d=Math.hypot(p.x-o.x,p.z-o.z)-(o.M?.6:0);if(d<v){v=d;r=o}}return r}
export function salue(o,id,X){if(conv&&conv.P.includes(o))return;const L=CLIC[LANGUE[id]]||ECRIT[LANGUE[id]],g=qui(o,id,X),Q=L[g]?g:/^(f|v|ef)$/.test(g)?'f':'h',n=o.dit=(o.dit??o.i-1)+1,i=n%L[Q].length,[t,fr,s]=L[Q][i];bulle={o,t,fr,lg:LANGUE[id],fin:performance.now()/1000+(s||DIALOGUE.bulle)};o.parle=bulle.fin-1.6;/* il se tourne vers nous le temps de répondre */o.vers=bulle.fin;if(CLIC[LANGUE[id]])SONS.dit(`mot-${LANGUE[id]}-${Q}${i}-${o.i%2}`,o)}
/* deux hommes proches l'un de l'autre ; à Béthesda, l'un des deux est couché */
function paire(F,id,c){let r=null,v=DIALOGUE.debut;const H=F.L.filter(o=>!muet(o)&&/^(homme|ancien|passant|couche)/.test(o.g.x.cle)&&!o.but),J=F.L.filter(o=>/jesus/.test(o.g.x.cle));for(const b of H){if(!!b.M!==(id==='bethesda'))continue;/* la pêche se raconte entre pêcheurs */if(id==='capernaum'&&!/pecheur/.test(b.g.x.cle))continue;if(J.some(j=>Math.hypot(j.x-b.x,j.z-b.z)<4))continue;const d=Math.hypot(b.x-c.x,b.z-c.z);if(d>v||Math.abs(bas(b)+1.6-c.y)>1.8)continue;let a=null,w=b.M?4.5:2.6;for(const u of H)if(u!==b&&!u.M&&(id!=='capernaum'||/pecheur/.test(u.g.x.cle))&&Math.abs(u.y-bas(b))<.6){const k=Math.hypot(u.x-b.x,u.z-b.z);if(k<w){w=k;a=u}}if(a){v=d;r=[a,b]}}return r}
/* chaque image, à pied */
export function suit(X,id,c,voit){const t=performance.now()/1000,F=X.foule;if(X!==X0){arrete();X0=X;fin=0}
 if(F&&CONV[id]&&SONS.allume()&&!conv&&t>fin){const P=paire(F,id,c);if(P&&P.every(o=>voit([o.x,o.y+tete(o)*(o.M?1:.8),o.z]))){const C=conv={P,deb:0,l:-1};P[0].cause=P[1];P[1].cause=P[0];SONS.dit('conv-'+id,()=>C.P[C.l>=0?CONV[id][C.l][0]:0],true).then(s=>{if(conv!==C)return s?.stop();if(!s){arrete();fin=t+20;return}C.s=s;C.deb=s.deb})}else if(!fin)fin=t+.5;else fin=t+.5}
 if(conv?.s){const T=SONS.heure()-conv.deb,L=CONV[id],k=L.findIndex(r=>T<r[2]+.3);if(k<0||!SONS.allume()){arrete();fin=t+DIALOGUE.repos}else{conv.l=k;const r=L[k],o=conv.P[r[0]],d=Math.hypot(o.x-c.x,o.z-c.z);for(const u of conv.P)u.parle=u===o&&T>r[1]&&T<r[2]?t+.1:0;/* parti trop loin : ils finiront une autre fois */if(d>22){arrete();fin=t+15}else if(d<DIALOGUE.lisible&&T>r[1]-.1)bulle={o,t:r[3],fr:r[4],fin:t+.25};}}
 if(bulle&&(t>bulle.fin||!F||!F.L.includes(bulle.o)))bulle=null;return bulle&&{...bulle,x:bulle.o.x,y:bulle.o.y+tete(bulle.o),z:bulle.o.z}}
export function arrete(){if(conv){for(const o of conv.P)o.cause=null;conv.s?.stop()}conv=null;bulle=null}
export const etat=()=>({conv:conv&&{l:conv.l,P:conv.P.map(o=>o.g.x.cle)},bulle:bulle&&bulle.fr});
