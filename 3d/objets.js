/* Objets décrits par le texte, posés sur y = 0 au centre du repère. Mesures en coudées (C = 0,45 m). */
import{T,C,M,Lot,relief,mtx,flamme}from'./outils.js';
const V=(x,y,z)=>new T.Vector3(x,y,z),PI=Math.PI;

/* aile : racine à l'origine, étendue vers +x, plumes vers le bas, dans le plan xy */
export function aile(l,m,L){const c=new T.CatmullRomCurve3([V(0,0,0),V(L*.3,L*.17,0),V(L*.68,L*.15,0),V(L*.97,0,0)]);l.pose(m,new T.TubeGeometry(c,24,L*.022,8),[],L,.1);
 for(const[n,k,dz,w]of[[15,1,0,.05],[12,.52,L*.014,.05],[9,.28,L*.026,.055]])for(let i=0;i<n;i++){const t=i/(n-1),p=c.getPoint(t*.98),a=-PI*.56+t*PI*.44,e=L*(.3+.24*Math.sin(t*PI*.62))*k;for(const s of dz?[-1,1]:[1])l.pose(m,new T.SphereGeometry(.5,8,6),[p.x+Math.cos(a)*e*.46,p.y+Math.sin(a)*e*.46,s*dz,0,0,a,e,L*w*1.7,L*.012],e,e)}}
/* corps de chérubin tourné vers +x, hauteur h ; le texte ne décrit que les ailes et la face */
export function corpsCherubin(l,m,h,genoux=false){l.dans([0,0,0,0,0,0,h],()=>{const P=genoux?[[.2,0],[.235,.04],[.22,.2],[.14,.42],[.13,.5],[.155,.68],[.14,.76],[.06,.82],[.045,.86]]:[[.15,0],[.165,.03],[.135,.3],[.1,.52],[.098,.6],[.13,.75],[.12,.82],[.05,.87],[.04,.9]];l.tour(m,P,0,0,0,20);if(genoux)for(const k of[-1,1])l.boule(m,.1,.13,.1,k*.085,1.5,.9,.9);const y=genoux?.93:.94;l.boule(m,.066,.012,y,0,1,1.18,.95);l.boule(m,.072,-.012,y+.005,0,.95,1.12,1.05);l.tore(m,.069,.009,-.004,y+.035,0,PI/2);l.tore(m,genoux?.137:.103,.012,0,genoux?.47:.56,0,PI/2);
 for(const k of[-1,1]){const e=genoux?.7:.77;l.barre(m,[0,e,k*.13],[.07,e-.17,k*.15],.03);l.barre(m,[.07,e-.17,k*.15],[.2,e-.1,k*.04],.026)}})}
/* moulure d'or : cordon et perles */
function couronne(l,m,w,d,y){for(const s of[-1,1]){l.boite(m,w+.05,.022,.03,0,y,s*d/2);l.boite(m,.03,.022,d+.05,s*w/2,y,0);const n=Math.round(w/.035),k=Math.round(d/.035);for(let i=0;i<=n;i++)l.boule(m,.012,-w/2+i*w/n,y+.03,s*d/2,1,1,1,7);for(let i=1;i<k;i++)l.boule(m,.012,s*w/2,y+.03,-d/2+i*d/k,1,1,1,7)}}

export function archeAlliance(l){const o=M.or(),w=2.5*C,d=1.5*C,h=1.5*C,b=.07;
 l.boite(o,w,h-.03,d,0,b,0);for(const s of[-1,1])for(const k of[-1,1])l.boite(o,.09,b+.03,.09,s*(w/2-.05),0,k*(d/2-.05));
 for(const s of[-1,1]){l.boite(M.orP(),w-.16,h-.2,.012,0,b+.08,s*(d/2+.004));l.boite(M.orP(),.012,h-.2,d-.16,s*(w/2+.004),b+.08,0)}
 couronne(l,o,w,d,b+h-.05);l.boite(o,w+.02,.045,d+.02,0,b+h-.03,0);
 for(const k of[-1,1]){for(const s of[-1,1])l.tore(o,.042,.011,s*(w/2-.1),.15,k*(d/2+.05),0,PI/2);l.barre(o,[-1.35,.15,k*(d/2+.05)],[1.35,.15,k*(d/2+.05)],.03,14);for(const s of[-1,1])l.boule(o,.042,s*1.35,.15,k*(d/2+.05))}
 for(const s of[-1,1])l.dans([s*(w/2-.13),b+h+.015,0,0,s>0?PI:0,0],()=>{corpsCherubin(l,o,.5,true);for(const k of[-1,1])l.dans([-.02,.37,k*.06,k*.42,-k*.13,.42],()=>aile(l,o,.5))})}

export function chandelier(l,H=3*C){const o=M.or(),y=H-.07,calice=(a)=>l.dans(a,()=>l.tour(o,[[.012,-.028],[.024,-.02],[.026,-.012],[.014,-.004],[.016,.004],[.034,.034],[.03,.036],[.012,.012]],0,0,0,12));
 l.tour(o,[[.03,.2],[.05,.22],[.026,.27],[.018,.34],[.018,y]],0,0,0,14);for(let i=0;i<3;i++){const a=i*2*PI/3+PI/2,c=Math.cos(a),s=Math.sin(a);l.pose(o,new T.TubeGeometry(new T.CatmullRomCurve3([V(0,.3,0),V(c*.09,.24,s*.09),V(c*.16,.1,s*.16),V(c*.24,.03,s*.24)]),16,.022,8),[],.4,.1);l.boule(o,.036,c*.25,.03,s*.25)}
 l.boule(o,.05,0,.3,0,1,.7,1);
 for(let i=1;i<4;i++){const R=i*.185;l.tore(o,R,.0145,0,y,0,0,0,PI,PI,40);l.boule(o,.034,0,y-R-.012,0,1,.8,1);for(const s of[-1,1])for(const f of[.24,.48,.74]){const a=f*PI/2;calice([s*R*Math.sin(a),y-R*Math.cos(a),0,0,0,s*(a-PI/2)*1+(s>0?PI/2-0:-PI/2)*0+s*PI/2*0])}}
 for(const f of[.36,.5,.68,.86])calice([0,y*f+.05,0]);
 for(let i=-3;i<4;i++){const x=i*.185;calice([x,y-.012,0]);l.tour(o,[[.01,0],[.034,.006],[.044,.024],[.04,.03],[.018,.02],[.001,.018]],x,y+.022,0,14);flamme(l,x,y+.046,.02,.07)}}

export function table(l){const o=M.or(),w=2*C,d=C,h=1.5*C;l.boite(o,w,.035,d,0,h-.035,0);l.boite(o,w-.06,.075,d-.06,0,h-.11,0);couronne(l,o,w,d,h);couronne(l,o,w-.05,d-.05,h-.115);
 for(const s of[-1,1])for(const k of[-1,1]){l.boite(o,.05,h-.1,.05,s*(w/2-.055),0,k*(d/2-.055));l.boule(o,.036,s*(w/2-.055),.03,k*(d/2-.055));l.tore(o,.032,.009,s*(w/2-.055),h-.15,k*(d/2+.012),0,PI/2)}
 for(const k of[-1,1]){l.barre(o,[-.85,h-.15,k*(d/2+.012)],[.85,h-.15,k*(d/2+.012)],.021,12);for(const s of[-1,1])l.boule(o,.03,s*.85,h-.15,k*(d/2+.012))}
 for(const s of[-1,1])for(let i=0;i<6;i++)l.boule(M.pain(),.145,s*.23,h+.028+i*.042,0,1,.17,.92,18);
 l.tour(o,[[.03,0],[.035,.01],[.012,.03],[.05,.08],[.055,.12],[.05,.12],[.01,.05]],0,h,.09,14);l.tour(o,[[.03,0],[.05,.05],[.045,.1],[.018,.14],[.026,.17]],0,h,-.09,14)}

const cornes=(l,m,w,y,s)=>{for(const a of[-1,1])for(const b of[-1,1])l.pose(m,new T.ConeGeometry(s*.55,s*1.5,4,1),[a*(w/2-s*.4),y+s*.75,b*(w/2-s*.4),0,PI/4,0],s,s)};
export function autelParfums(l){const o=M.or(),w=C,h=2*C;l.boite(o,w-.05,h-.06,w-.05,0,.03,0);l.boite(o,w+.03,.05,w+.03,0,0,0);l.boite(o,w+.02,.03,w+.02,0,h-.03,0);couronne(l,o,w,w,h-.05);cornes(l,o,w,h,.07);for(const k of[-1,1]){for(const s of[-1,1])l.tore(o,.032,.009,s*.17,h-.12,k*(w/2+.01),0,PI/2);l.barre(o,[-.75,h-.12,k*(w/2+.01)],[.75,h-.12,k*(w/2+.01)],.02,12)}l.tour(o,[[.05,0],[.09,.02],[.12,.06],[.11,.06],[.02,.025]],0,h,0,18);l.boule(M.braise(),.085,0,h+.045,0,1,.25,1)}

export function autelBronze(l){const b=M.bronze(),w=5*C,h=3*C;for(const s of[-1,1]){l.boite(b,w,h,.1,0,0,s*(w/2-.05));l.boite(b,.1,h,w-.2,s*(w/2-.05),0,0)}
 l.boite(b,w+.16,.07,w+.16,0,h*.52,0);for(const s of[-1,1]){l.boite(b,w+.06,.06,.16,0,h-.05,s*(w/2-.05));l.boite(b,.16,.06,w+.06,s*(w/2-.05),h-.05,0)}cornes(l,b,w,h,.22);
 for(const s of[-1,1])for(let i=-7;i<8;i++){l.barre(b,[i*w/15.5,.04,s*(w/2+.03)],[i*w/15.5,h*.5,s*(w/2+.03)],.014,6);l.barre(b,[s*(w/2+.03),.04,i*w/15.5],[s*(w/2+.03),h*.5,i*w/15.5],.014,6)}
 for(const s of[-1,1])for(let j=0;j<6;j++){const y=.06+j*h*.09;l.barre(b,[-w/2,y,s*(w/2+.03)],[w/2,y,s*(w/2+.03)],.014,6);l.barre(b,[s*(w/2+.03),y,-w/2],[s*(w/2+.03),y,w/2],.014,6)}
 for(const k of[-1,1]){for(const s of[-1,1])l.tore(b,.075,.02,s*(w/2-.12),h*.46,k*(w/2+.1),0,PI/2);l.barre(b,[-1.9,h*.46,k*(w/2+.1)],[1.9,h*.46,k*(w/2+.1)],.05,14)}
 l.boite(M.braise(),w-.22,.06,w-.22,0,h-.34,0);const r=relief(7,2);for(let j=0;j<3;j++)for(let i=0;i<6;i++){const q=(i-2.5)*.3,e=(r(i*3,j*5)-.5)*.2,y=h-.24+j*.13;j%2?l.barre(M.noir(),[q+e,y,-.8],[q-e,y,.8],.07,8):l.barre(M.tronc(),[-.8,y,q+e],[.8,y,q-e],.07,8)}
 foyer(l,.72,h-.06,.62)}
export function foyer(l,R,y,H){const r=relief(17,2);for(let i=0;i<34;i++){const a=i*2.4,q=R*Math.sqrt(i/34),h=H*(1.15-.75*q/R)*(.6+.8*r(i*1.7,3));flamme(l,Math.cos(a)*q,y,Math.sin(a)*q,h,M.feu(),Math.sin(i*7));if(i<14)flamme(l,Math.cos(a+1)*q*.8,y,Math.sin(a+1)*q*.8,h*.62,M.flamme(),Math.cos(i*5))}}

export function cuve(l,R=.5){const b=M.bronze();l.tour(b,[[.42*R/.5,0],[.44*R/.5,.06],[.2,.12],[.13,.4],[.2,.62],[R*.7,.72],[R,.98],[R*1.06,1.02],[R*1.04,1.05],[R*.95,1.02],[R*.6,.8],[0,.76]],0,0,0,32);l.pose(M.eau(),new T.CircleGeometry(R*.94,32),[0,.99,0,-PI/2],1,1)}

/* bœuf tourné vers +x, 1,45 m au garrot */
export function boeuf(l,m){const c=(r,L,a)=>l.pose(m,new T.CapsuleGeometry(r,L,6,14),a,2*r*3,L);
 c(.36,.95,[-.1,1.02,0,0,0,PI/2,1,1,.92]);l.boule(m,.42,.42,1.06,0,.95,1.05,.88);l.boule(m,.39,-.62,1.06,0,1,1,.95);l.boule(m,.24,.42,1.38,0,1.3,.7,.7);c(.24,.3,[.86,1.28,0,0,0,-PI/3.2,1,1,.8]);
 l.boule(m,.19,1.14,1.42,0,1.1,1.05,.95);c(.115,.2,[1.32,1.27,0,0,0,PI/3.1,1,1,1.05]);l.boule(m,.115,1.4,1.21,0,1,.9,1.15);
 for(const k of[-1,1]){l.pose(m,new T.TubeGeometry(new T.CatmullRomCurve3([V(1.08,1.58,k*.1),V(1.08,1.66,k*.28),V(1.12,1.8,k*.36),V(1.18,1.94,k*.3)]),14,.034,8),[],.5,.2);l.boule(m,.09,1.02,1.46,k*.24,.5,.45,1.3);l.boule(m,.026,1.24,1.46,k*.155);
  for(const x of[.46,-.68]){l.barre(m,[x,.95,k*.2],[x+.03,.5,k*.2],.115,12);l.barre(m,[x+.03,.52,k*.2],[x,.08,k*.2],.07,12);l.tour(m,[[.1,0],[.085,.11],[.06,.12]],x+.01,0,k*.2,12)}}
 l.pose(m,new T.TubeGeometry(new T.CatmullRomCurve3([V(-.98,1.25,0),V(-1.08,1,0),V(-1.06,.6,0)]),10,.028,6),[],.7,.2);l.boule(m,.055,-1.06,.52,0,1,2,1)}

export function mer(l){const b=M.bronze(),R=5*C,H=5*C,y=1.5,e=.075;
 l.tour(b,[[0,y],[.7,y+.02],[1.4,y+.2],[1.92,y+.7],[2.12,y+1.3],[2.14,y+1.9],[2.2,y+2.1],[R+.08,y+H],[R+.05,y+H+.02],[R-.02,y+H-.02],[2.12,y+2.05],[2.06,y+1.85],[2.04,y+1.3],[1.85,y+.74],[1.35,y+.27],[0,y+.09]],0,0,0,72);
 l.pose(M.eau(),new T.CircleGeometry(2.08,48),[0,y+H-.22,0,-PI/2],4,4);l.tour(b,[[.9,0],[.95,.12],[.6,.2],[.6,y+.06]],0,0,0,24);
 for(let i=0;i<48;i++){const a=i*PI/24;l.pose(b,new T.SphereGeometry(.5,8,6),[Math.cos(a)*(R+.05),y+H-.06,Math.sin(a)*(R+.05),0,-a,.35,.05,.3,.26],.3,.3)}
 for(let j=0;j<2;j++)for(let i=0;i<150;i++){const a=(i+j*.5)*PI/75;l.boule(b,.034,Math.cos(a)*2.165,y+1.86-j*.1,Math.sin(a)*2.165,1,1.15,1,6)}
 for(let q=0;q<4;q++)for(let i=-1;i<2;i++){const a=q*PI/2+i*.42;l.dans([Math.cos(a)*1.55,0,Math.sin(a)*1.55,0,-a,0,1.02],()=>boeuf(l,b))}}

/* colonne de bronze : 18 coudées, chapiteau de 5, tour de 12 coudées */
export function colonne(l){const b=M.bronze(),r=12*C/PI/2,h=18*C,k=5*C;l.tour(b,[[r*1.25,0],[r*1.28,.12],[r*1.12,.24],[r,.32],[r*.97,h-.1],[r*1.08,h-.05],[r*1.02,h]],0,0,0,40);
 l.tour(b,[[r,h],[r*1.22,h+.2],[r*1.34,h+.55],[r*1.22,h+.85],[r*1.02,h+1],[r*1.06,h+1.15],[r*1.16,h+1.45],[r*1.5,h+1.95],[r*1.72,h+k-.04],[r*1.66,h+k],[0,h+k-.12]],0,0,0,48);
 for(let i=0;i<10;i++){const a=i*PI/5;l.pose(b,new T.SphereGeometry(.5,12,8),[Math.cos(a)*r*1.34,h+1.62,Math.sin(a)*r*1.34,0,-a,-.36,.14,1.35,.52],.5,1)}
 for(let j=0;j<2;j++)for(let i=0;i<50;i++){const a=(i+j*.5)*PI/25,R=r*(j?1.27:1.1);l.boule(b,.052,Math.cos(a)*(R+.03),h+(j?.8:.98),Math.sin(a)*(R+.03),1,1.1,1,8)}
 for(let i=0;i<28;i++)for(const s of[-1,1]){const P=[];for(let q=0;q<=8;q++){const t=q/8,a=i*PI/14+s*t*.7,R=r*(1.22+.13*Math.sin(t*PI))+.012;P.push(V(Math.cos(a)*R,h+.2+t*.62,Math.sin(a)*R))}l.pose(b,new T.TubeGeometry(new T.CatmullRomCurve3(P),8,.012,4),[],1,.1)}}

/* base roulante et son bassin : 4 × 4 × 3 coudées, roues d'une coudée et demie */
export function base(l){const b=M.bronze(),w=4*C,h=3*C,R=.75*C;l.boite(b,w-.2,h-.35,w-.35,0,.32,0);for(const s of[-1,1])for(const k of[-1,1]){l.boite(b,.12,h-.2,.12,s*(w/2-.08),.2,k*(w/2-.12));l.dans([s*w*.3,R,k*(w/2+.02)],()=>{l.tore(b,R-.035,.035);l.boule(b,.07,0,0,0,1,1,1.2);for(let i=0;i<4;i++){const a=i*PI/4;l.barre(b,[-Math.cos(a)*(R-.04),-Math.sin(a)*(R-.04),0],[Math.cos(a)*(R-.04),Math.sin(a)*(R-.04),0],.02,6)}})}
 for(const y of[.32,h-.12])l.boite(b,w,.08,w-.15,0,y,0);l.tour(b,[[.36,h-.04],[.34,h+.2],[.42,h+.24],[.75,h+.42],[2*C-.03,h+.8],[2*C+.03,h+.83],[2*C-.04,h+.83],[.7,h+.47],[0,h+.4]],0,0,0,32);l.pose(M.eau(),new T.CircleGeometry(2*C-.06,28),[0,h+.78,0,-PI/2],2,2)}
