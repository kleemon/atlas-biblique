/* La piscine de Béthesda au Ier siècle : deux bassins séparés par une digue, cinq portiques, des marches à l'ouest du bassin sud. x va vers l'est, z vers le sud. Origine : milieu de la digue.
   Le plan réel est un trapèze d'environ 96 m sur 50 à 67 m ; il est ici régularisé. */
import{nappe}from'./eau.js?v=e2a9783e';
import{T,M,Q,seg,Lot,relief,terrain,pente,mele,personne,betail,olivier,alea}from'./outils.js?v=e2a9783e';
import{garnit}from'./lieux.js?v=e2a9783e';
import{marches,etages,corniche}from'./herode.js?v=e2a9783e';
import{rond}from'./capernaum.js?v=e2a9783e';
import*as V from'./vie.js?v=e2a9783e';
const PI=Math.PI,X=27.5,D=3.25,N0=-43.25,S0=50.25,P=6.65,E=.9,H=6.2,EN=-2.3,ES=-3.05;
/* limites du dehors des portiques */
const XO=X+P+E,NO=N0-P-E,SO=S0+P+E;
/* bains taillés dans le rocher, à l'est */
const GX=XO+1.6,GL=15,GZ=11;
/* marches du bassin sud : quatre volées de six, séparées par des paliers */
const NM=6,RM=.22,TM=.37,PAL=1.7,VO=NM*TM+PAL;
function colonne(l,h,fin){const m=M.fut(),r=.44,n=fin?28:9;l.pilier(r*1.2,h);l.boite(m,1.24,.16,1.24,0,0,0,0,false,.02,1);rond(l,m,[[.6,.16],[.63,.22],[.6,.29],[.5,.33],[.5,.38],[.54,.43],[.5,.49],[r+.02,.52],[r,.62],[r*.985,h*.4],[r*.85,h-.62],[r*.92,h-.56],[r*.85,h-.52],[r*.9,h-.42],[r*1.18,h-.28],[r*1.36,h-.2]],0,0,0,n,null,fin?2:1);l.boite(m,1.24,.2,1.24,0,h-.2,0,0,false,.02,1.02)}
/* une travée ; bord du bassin en z = 0, bassin du côté +z */
function plafond(q,p,W,z,fin){const ce=M.cedre();q.boite(ce,p,.1,W,0,H+.78,z,0,false,.01,.8);const n=fin?4:2;for(let i=0;i<n;i++)q.boite(ce,.2,.32,W,-p/2+(i+.5)*p/n,H+.47,z,0,false,.02,.95);q.boite(M.chaux(),p,.3,W,0,H+.88,z,0,false,.01,.95)}
function linteau(l,L,z,s,fin,dy=0){const m=M.blanc();l.boite(m,L,.62,.86,0,H,z,0,false,.02,1);l.dans([0,H+.62-dy,z,0,s>0?0:PI,0],()=>{l.boite(M.enduit(),L-.004,.5,.7,0,0,-.04,0,false,.02,.98);corniche(l,m,L-.004,.45,.18,.62,fin)})}
/* couverture jetée sur les jambes : elle suit le corps, retombe et fait des plis */
/* malade étendu : tête vers -z */
const couche=(l,n,o)=>{l.boite(M.paille(),.8,.05,1.95,0,0,0,0,false,.015,.9+.2*l.r());l.boite(M.toileV(),.5,.1,.3,0,.05,-.78,0,false,.045);l.dans([0,.15,.86,-PI/2,0,0],()=>personne(l,n.replace('homme','couche'),0,0,0,0,o));/* à portée de main */if(!n.endsWith('~')){const k=(o.manteau||0)%3;V.bol(l,.58,0,-.62+k*.1);if(k!==1)l.tour(M.argile(),[[0,0],[.07,0],[.11,.08],[.115,.16],[.07,.25],[.045,.28],[.06,.32],[.045,.32]],.66,0,-.86,20);if(k)V.sandales(l,-.55,0,.7+k*.1,.4*k);else V.plat(l,.6,0,-.25,.8)}};
const /* canne à poignée, dans la main gauche de la personne */canne=l=>{l.barre(M.perche(),[.34,0,.3],[.282,.80,.12],.016,8);l.barre(M.perche(),[.285,.795,.045],[.279,.805,.19],.016,7)};
export function bethesda(){
 const g=new T.Group,l=new Lot,k=new Lot,r=relief(37,6),r2=relief(29,5),al=alea(9),fin=Q.g>.7;
 const dansP=(x,z)=>Math.abs(x)<XO&&z>NO&&z<SO,dansG=(x,z)=>x>=XO-.1&&x<GX+GL&&Math.abs(z)<GZ;
 const h=(x,z)=>{const a=Math.min(XO-Math.abs(x),z-NO,SO-z),b=Math.min(x-GX,GX+GL-x,GZ-Math.abs(z)),d=Math.max(0,Math.hypot(x,z)-75);
  return-.16+(r(x*.6,z*.6)-.5)*.14-11*pente(1.2,5.2,a)-5*pente(.8,3.2,b)+pente(0,60,d)*(r(x/30,z/30)-.5)*3-pente(70,260,x)*26+pente(230,900,x)*120*r2(x/420+2,z/420+3)+pente(180,1100,Math.hypot(x,z))*(r2(x/500+3,z/500+8)-.2)*70};
 g.add(terrain(M.terrain('bethesda',{t:'sol',m:3.1,c:0xb09a76},{t:'pre',m:3.4,c:0x84854a},{t:'roc',m:5,c:0xb5a789}),3000,Q.sol*1.15,h,2,(x,y,z,s)=>{const n=r(x/9+1,z/9+4),V=pente(80,58,Math.hypot(x,z-20));return[1,pente(.38,.6,n)*(1-.8*V),Math.max(pente(.12,.3,s),.5*pente(.6,.8,r(x/5,z/5+9)))]},0,0,/* une ligne du terrain sous chaque mur, la suivante derrière la paroi du bassin : sinon le sol plonge déjà au pied du mur, dehors */[[[-XO+.3,-X-.5],[XO-.3,X+.5]],[[NO+.3,N0-.5],[SO-.3,S0+.5]]]));
 /* ---------- parois des bassins, digue et bords ---------- */
 const G=M.blocs(),B=M.dalle(),F=M.esplanade();
 for(const[a,b]of[[N0,-D],[D,S0]]){const L=b-a,c=(a+b)/2;for(const s of[-1,1])l.boite(G,.8,8.6,L,s*(X+.4),-9,c,0,false,.01,.95)}
 l.boite(G,2*X+1.6,8.6,.8,0,-9,N0-.4,0,false,.01,.95);l.boite(G,2*X+1.6,8.6,.8,0,-9,S0+.4,0,false,.01,.95);l.boite(G,2*X+1.6,8.6,2*D,0,-9,0,0,false,.02,1);
 /* sols : dallage, puis une margelle claire au bord de l'eau */
 const m0=1.25,sol=(x0,x1,z0,z1)=>l.boite(F,x1-x0,.4,z1-z0,(x0+x1)/2,-.4,(z0+z1)/2,0,false,.004,1);
 sol(-XO+E,XO-E,NO+E,N0-m0);sol(-XO+E,XO-E,S0+m0,SO-E);for(const s of[-1,1])sol(Math.min(s*(X+m0),s*(XO-E)),Math.max(s*(X+m0),s*(XO-E)),N0-m0,S0+m0);sol(-X-m0,X+m0,-D+m0,D-m0);
 const marg=(L,x,z,ry)=>{const n=Math.round(L/1.5),A=[];for(let i=0;i<n;i++)A.push(i);l.dans([x,0,z,0,ry,0],()=>{for(const i of A)l.boite(B,L/n-.012,.42,m0+.02,-L/2+(i+.5)*L/n,-.4,-m0/2+.01,0,false,.02,.92+.16*((i*7+3)%5)/4)})};
 marg(2*X+2*m0,0,N0,0);marg(2*X+2*m0,0,S0,PI);marg(2*X,0,-D,PI);marg(2*X,0,D,0);for(const s of[-1,1]){marg(-D-N0,s*X,(N0-D)/2,-s*PI/2);marg(S0-D,s*X,(S0+D)/2,-s*PI/2);marg(2*D,s*X,0,-s*PI/2)}
 /* ---------- colonnes ---------- */
 const c=.65,nx=13,px=2*X/nx,nn=10,pn=(-D-N0)/nn,ns=11,ps=(S0-D)/ns,C=[];
 for(const s of[-1,1]){C.push([s*(X+c),0,N0-c],[s*(X+c),0,S0+c]);for(let i=1;i<=nn;i++)C.push([s*(X+c),0,N0+i*pn]);for(let i=0;i<ns;i++)C.push([s*(X+c),0,D+i*ps])}
 for(let i=1;i<nx;i++)for(const z of[N0-c,S0+c,-D+c,D-c])C.push([-X+i*px,0,z]);
 C.sort((a,b)=>Math.round(a[2]/14)-Math.round(b[2]/14)||a[0]-b[0]);etages(l,C,(q,f)=>colonne(q,H,f),34,6);
 /* ---------- entablements, plafonds et terrasses ---------- */
 const LX=2*(X+c)+.86;
 l.dans([0,0,N0],()=>linteau(l,LX,-c,1,fin));l.dans([0,0,S0],()=>linteau(l,LX,c,-1,fin));for(const s of[-1,1]){l.dans([0,0,s*(D-c)],()=>linteau(l,2*(X+c)-.87,0,s,fin));
  l.dans([s*(X+c),0,0,0,-s*PI/2,0],()=>{const a=N0-c+.44,b=S0+c-.44;for(const[u,w]of[[a,-D+c+.42],[D-c-.42,b]])l.dans([s*(u+w)/2,0,0],()=>linteau(l,w-u,0,1,fin,.006));l.boite(M.blanc(),2*(D-c)-.86,.62,.86,0,H,0,0,false,.02,1)})}
 const W=P-c+.4;k.repete([...Array(nx+2)].flatMap((_,i)=>{const p=(2*XO-2*E)/(nx+2),x=-XO+E+(i+.5)*p;return[[x,0,N0-c-.4,0,0,0,p/4.5,1,1],[x,0,S0+c+.4,0,PI,0,p/4.5,1,1]]}),q=>plafond(q,4.5,W-.4,-(W-.4)/2,fin));
 {const A=[],n=21,L=S0-N0+2*c+.8,p=L/n;for(let i=0;i<n;i++)for(const s of[-1,1])A.push([s*(X+c+.42),0,N0-c-.4+(i+.5)*p,0,-s*PI/2,0,p/4.5,1,1]);k.repete(A,q=>plafond(q,4.5,W-.42,-(W-.42)/2,fin))}
 k.repete([...Array(nx)].map((_,i)=>[-X-c+(i+.5)*(2*(X+c)/nx),0,0,0,0,0,2*(X+c)/nx/4.5,1,1]),q=>plafond(q,4.5,2*(D-c)-.8,0,fin));
 /* ---------- murs du fond ; portes au sud et à l'est ---------- */
 const mur=(L,a,portes)=>l.dans(a,()=>{let x=-L/2;const bloc=(u,w,y,hh)=>{if(w-u<.05)return;l.dur(()=>l.boite(M.grands(),w-u,hh,E,(u+w)/2,y,-E/2,0,false,.01,1))};for(const p of[...portes,null]){const u=p?p-1.6:L/2;bloc(x,u,-1.8,H+3.1);if(p!=null){bloc(u,u+3.2,4.2,H-2.9);for(const s of[-1,1])l.boite(M.blanc(),.35,4.2,E+.24,p+s*1.62,0,-E/2,0,true,.03,1);l.boite(M.blanc(),4.3,.5,E+.3,p,4.2,-E/2,0,false,.04,1);l.boite(B,3.2,.3,E+1.2,p,-.32,-E/2-.3,0,false,.03,1);l.obstacle(3.2,.3,E+1.2,p,-.32,-E/2-.3);x=u+3.2}}
  l.boite(M.blanc(),L+.3,.26,E+.34,0,H+1.3,-E/2,0,false,.04,1.04);const n=Math.round(L/4.3);for(let i=0;i<=n;i++){const u=-L/2+i*L/n;if(portes.every(p=>Math.abs(p-u)>2.3))l.boite(M.pierre(),.9,H+1.5,.22,u,-.3,-E-.11,0,false,.03,1.03)}});
 mur(2*XO,[0,0,NO+E],[]);mur(2*XO,[0,0,SO-E,0,PI,0],[6]);mur(SO-NO-2*E,[-XO+E,-.006,(NO+SO)/2,0,PI/2,0],[]);mur(SO-NO-2*E,[XO-E,-.006,(NO+SO)/2,0,-PI/2,0],[-(NO+SO)/2]);
 /* ---------- marches et paliers du bassin sud ---------- */
 const i0=l.murs.length,LM=S0-D-.02,zm=(S0+D)/2;for(let v=0;v<4;v++){const x=-X+v*VO,y=-v*NM*RM;marches(l,LM,NM,RM,TM,[x,y-NM*RM,zm,0,PI/2,0]);const n=26,xp=x+NM*TM+PAL/2;for(let i=0;i<n;i++)l.boite(B,PAL-.04,.3,LM/n-.01,xp-.03,y-NM*RM-.306,D+.01+(i+.5)*LM/n,0,false,.015,.9+.18*((i*5+v)%4)/3);if(y-NM*RM>ES-1.2)l.obstacle(PAL+.05,3,LM,xp,y-NM*RM-3,zm)}
 /* le visiteur s'arrête quand l'eau lui arrive au genou */l.murs=l.murs.filter((o,i)=>i<i0||o.m.elements[13]+o.y>ES-.55);
 /* vanne dans la digue : l'eau passe du réservoir au bassin sud */
 l.dans([9,0,D],()=>{l.boite(M.noir(),1.0,1.7,.1,0,-4,.0,0,false,.005);for(const s of[-1,1])l.boite(M.pierre(),.34,2.1,.36,s*.67,-4,.12,0,true,.03,1);l.boite(M.pierre(),1.9,.42,.42,0,-2.1,.14,0,false,.04,1);l.boite(M.vieux(),.96,.7,.07,0,-2.75,.12,0,true,.01);l.barre(M.corde(),[0,-2.1,.38],[0,.05,.1],.02,6)});
 /* ---------- eau ---------- */
 /* eau de pluie, trouble et verte : on voit deux ou trois marches, puis plus rien */const eau=(a,b,y)=>nappe(g,{geo:new T.PlaneGeometry(2*X,b-a),y,z:(a+b)/2,rect:[-X-.06,a-.06,X+.06,b+.06],rides:[5.3,2.2,14,.3],pente:[.022,.016,.018,.07],loin:16,bassin:1,abs:[.74,.46,.62],dif:[.046,.066,.041],danse:.16});eau(N0,-D,EN);eau(D,S0,ES);
 /* ---------- bains de l'est, dans une grotte aménagée ---------- */
 const R=M.rude(),trous=[-6.6,0,6.6],tx=GX+7.6;
 {const f=(x0,x1,z0,z1)=>l.boite(M.paves(),x1-x0,.4,z1-z0,(x0+x1)/2,-.4,(z0+z1)/2,0,false,.01,1);f(GX-1.7,tx-2,-GZ+.4,GZ-.4);f(tx+2,GX+GL-.4,-GZ+.4,GZ-.4);let z=-GZ+.4;for(const t of[...trous,null]){const b=t==null?GZ-.4:t-1.3;f(tx-2,tx+2,z,b);z=t+1.3}
  for(const t of trous){for(const s of[-1,1]){l.boite(M.chaux(),4.3,2.08,.2,tx,-2.5,t+s*1.4,0,false,.02,.95);l.boite(M.chaux(),.2,2.08,2.6,tx+s*2.1,-2.5,t,0,false,.02,.95)}for(let i=0;i<4;i++){l.boite(M.chaux(),.42,.26,2.6,tx-1.79+i*.42,-.52-i*.26,t,0,false,.03,1);if(i<3)l.obstacle(.42,1,2.6,tx-1.79+i*.42,-1.26-i*.26,t)}/* suite des marches sous l'eau, puis le fond */for(let i=4;i<7;i++)l.boite(M.chaux(),.42,.26,2.6,tx-1.79+i*.42,-.52-i*.26,t,0,false,.03,1);l.boite(M.chaux(),4.2,.2,2.8,tx,-2.3,t,0,false,.01,.95);l.eau([4,2.6],tx,-1,t,{gouttes:.16,vent:.7,rep:[.2,.15,.1],abs:[.62,.23,.24],dif:[.016,.05,.05]})}
  l.dur(()=>{for(const s of[-1,1])l.boite(R,GL+1,4,1.1,GX+GL/2-.4,-.8,s*(GZ-.2),0,false,.12,1);l.boite(R,1.2,4,2*GZ+.6,GX+GL-.2,-.8,0,0,false,.12,1);for(const s of[-1,1])l.boite(R,1,4,GZ-1.8,GX-.2,-.8,s*(GZ+1.8)/2,0,false,.12,1)});l.boite(R,1,.75,3.8,GX-.2,2.45,0,0,false,.08,1.05);
  for(const z of[-3.3,3.3])for(const x of[tx-3,tx+3])l.dans([x,0,z],()=>{l.dur(()=>l.boite(R,.8,3.2,.8,0,0,0,0,true,.08,1))});
  k.boite(R,GL+1,.3,2*GZ+.6,GX+GL/2-.3,3.2,0,0,false,.05,.95);
  /* la colline au-dessus de la grotte */{const w=GL+6,d=2*GZ+9,q=new T.PlaneGeometry(w,d,seg(44,20),seg(60,26));q.rotateX(-PI/2);const p=q.attributes.position,x0=GX-.75;for(let i=0;i<p.count;i++){const x=x0+w/2+p.getX(i),z=p.getZ(i),e=Math.min(x0+w-x,d/2-Math.abs(z))*(.75+.7*r(x/3.4+8,z/3.4)),u=pente(0,4.2,e);p.setXYZ(i,x+(r(x,z+7)-.5)*.7*pente(0,1,x-x0),mele(h(x,z)-.35,3.75+(r(x/2.2+4,z/2.2)-.4)*1.5*pente(-.5,3,x-x0)+(r(x*1.3,z*1.3)-.5)*.35,u),z)}q.computeVertexNormals();k.pose(M.rocheG(),q,[],w,d)}for(const t of trous)l.seme(M.panier(),'panier',[tx+3.6,0,t+1.2,0,t,0,1.4]);
  for(let i=0;i<26;i++){const a=al()*2-1,x=i%3?GX+al()*GL:GX+GL+.8,z=i%3?(a<0?-1:1)*(GZ+.6):a*GZ;l.seme(M.rocher(),i%2?'rocher-a':'rocher-b',[x,h(x,z)-.25,z,0,al()*6,0,.5+al()*.8])}}
 /* ---------- le récit : Jésus et l'homme malade depuis trente-huit ans ---------- */
 const pe=(n,x,z,a,o={},y=0)=>personne(l,n,x,y,z,a,{va:0,...o});
 {const x=-31.1,z=18;l.dans([x,0,z,0,.5,0],()=>couche(l,'homme',{robe:0xb7a486,manteau:0x6f6250,coiffe:0xb9a98c,barbe:0x8b8175}));pe('homme-jesus',x+1.35,z-.35,-PI/2-.35,{robe:0xeee6d4,manteau:0x7a3b2a,coiffe:0xf0e9da,/* Jésus : teint mat de Galilée, fixé et non tiré au sort */peau:0x96694c});pe('homme',x+2.1,z-1.7,-PI/2+.5,{robe:0xc9b48e,manteau:0x39506b});pe('ancien',x+.7,z-2.7,.1,{robe:0xd2c3a2,manteau:0x5b4a2f});O(l,x-1,z-1)}
 function O(l,x,z){/* cruche, écuelle et bâton du malade */l.tour(M.argile(),[[0,0],[.09,0],[.14,.1],[.15,.2],[.1,.31],[.06,.35],[.075,.4],[.06,.4]],x,0,z,20);l.tour(M.argile(),[[0,.01],[.06,0],[.12,.05],[.13,.07],[.11,.06],[0,.025]],x+.38,0,z+.1,20);l.barre(M.perche(),[x-.4,0,z],[x-.95,1.3,z-.1],.018,8)}
 /* malades sous les portiques : quelques attitudes, répétées */
 const AT=[(q,e='')=>couche(q,'homme'+e,{robe:0xa98e68,manteau:0x46553a}),(q,e='')=>couche(q,'homme'+e,{barbe:0xa39a8e,coiffe:0xc7b48f,robe:0xc9b48e,manteau:0x5d2b2a}),(q,e='')=>couche(q,'homme'+e,{robe:0xd2c3a2,manteau:0x4b3a52,coiffe:0xa08c6d}),(q,e='')=>{/* sans manteau : le bras tient la béquille */personne(q,'homme-jeune'+e,0,0,0,0,{va:0,dur:1,robe:0xbca57c});canne(q)},(q,e='')=>{personne(q,'homme-jeune-b'+e,0,0,0,0,{va:0,dur:1,robe:0xcbb893,manteau:0x6e2f27});q.barre(M.perche(),[.35,0,.38],[.275,.89,.085],.016,7)},(q,e='')=>{personne(q,'femme'+e,0,0,0,0,{robe:0x7d4038,manteau:0x2f4a63,coiffe:0xe3d6bb})},(q,e='')=>{personne(q,'homme'+e,0,0,0,0,{va:0,robe:0xa98f63,manteau:0x2f4a63});personne(q,'ancien'+e,.62,0,-.05,.1,{va:0,robe:0xd9ccb0,manteau:0x5a4632})}],L=AT.map(()=>[]),vus=[[-31,18],[-29.7,16.2],[-29.6,21],[-29.6,23],[-31,20.6],[-6,54],[6,54],[31,3.5]];
 const place=(x,z,ry)=>{if(vus.some(v=>Math.hypot(v[0]-x,v[1]-z)<2.3))return;vus.push([x,z]);const i=al()<.56?al()*3|0:3+(al()*4|0),t=ry+(al()-.5)*.6;/* le trajet de la visite guidée reste libre */if(i>2&&x<-4&&z>52&&z<55)return;L[i].push([x,0,z,0,t,0])};
 for(let i=0;i<34+16*Q.veg;i++){const t=al(),u=al();if(t<.4)place(-X-2.6-al()*2.8,mele(5,48,u),PI/2);else if(t<.6)place(mele(-26,26,u),al()<.5?-.6:.7,al()<.5?0:PI);else if(t<.76)place(mele(-26,26,u),S0+2.6+al()*2.8,PI);else if(t<.9)place(X+2.6+al()*2.8,mele(-38,46,u),-PI/2);else place(mele(-26,26,u),N0-2.6-al()*2.6,0)}
 L.forEach((v,i)=>{if(v.length)etages(l,v.sort((a,b)=>a[0]*.3+a[2]-b[0]*.3-b[2]),(q,f)=>AT[i](q,f?'':'~'),20,2)});
 /* sur les marches : on descend, on s'aide, on se lave */
 const yv=(v)=>-v*NM*RM,xv=v=>-X+v*VO-PAL/2;pe('homme',xv(1),12,PI/2,{robe:0xd8cbb0,manteau:0x6d4a2f},yv(1));l.dans([xv(1)+.05,yv(1),12.62],()=>{personne(l,'homme-jeune',0,0,0,PI/2-.1,{va:0,dur:1,robe:0xc9b48e,manteau:0x5b3a2a});l.dans([0,0,0,0,PI/2-.1,0],()=>canne(l))});pe('homme',xv(2),27,PI/2+.3,{robe:0xb79d74},yv(2));pe('ancien',xv(2)-.1,34.5,PI/2,{robe:0xe4d9c2,manteau:0x46553a},yv(2));pe('homme',xv(1)+.1,41,-PI/2,{robe:0xcbb893,manteau:0x39506b},yv(1));pe('femme',xv(1),21.4,PI/2-.4,{robe:0x8a4a40,manteau:0x4d5b3a},yv(1));
 pe('femme',tx-3.1,-1.8,.9,{robe:0x7d4038,coiffe:0xe3d6bb});pe('ancien',tx-3,5.1,PI/2,{robe:0xd9cdb4,manteau:0x503a2a});
 /* passants : proches des malades, serviteurs, gens de la ville */
 for(const[n,x,z,a,o]of[['homme',-4,-1.2,1.5,{robe:0xc9b48e,manteau:0x5b3a2a}],['femme',12,1,-1.5,{robe:0x8a4a40,coiffe:0xe3d6bb}],['ancien',14,54.5,-1.6,{robe:0xd9cdb4,manteau:0x46553a}],['porteuse',-14,55,1.5,{robe:0x9a8a6a,manteau:0x4b2f58}],['homme',31.5,20,0,{robe:0xb79d74,manteau:0x39506b}],['femme',31,34,3,{robe:0x7d4038,coiffe:0xe3d6bb}],['homme',-31.5,-20,0,{robe:0xcbb893,manteau:0x6e2f27}],['homme',4,-47,1.6,{robe:0xa98f63,manteau:0x4b3a52}]])pe(n+(n==='porteuse'?'':'~'),x,z,a,{va:15,...o});
 /* ---------- la rue du sud et le troupeau conduit vers la porte des Brebis ---------- */
 {const y=(x,z)=>h(x,z);for(let i=0;i<17;i++){const x=12+al()*13,z=66+al()*6;betail(l,'mouton',x,y(x,z),z,PI/2*-1+(al()-.5)*.9,[0xe8dfca,0xd8cbb0,0xf0e9da][i%3],.9+.2*al())}pe('homme',9.6,68.6,-PI/2,{robe:0xb79d74,manteau:0x5d452f},y(9.6,68.6));pe('ancien',27.4,70,-PI/2,{robe:0xc9b48e,manteau:0x39506b},y(27.4,70));l.barre(M.perche(),[27.2,y(27.2,70.5),70.5],[27.1,y(27,70.5)+1.7,70.42],.02,8);pe('porteuse',1,64,PI,{va:12,robe:0x8a5a45,manteau:0x4b2f58},y(1,64));pe('homme',5.2,62.6,PI+.3,{va:12,robe:0xd8cbb0,manteau:0x6d4a2f},y(5.2,62.6))}
 /* ---------- au loin : le mur nord du temple, l'Antonia et les maisons ---------- */
 {const z=172,y=-12;l.boite(M.grands(),300,38,5,10,y,z+2.5,0,false,.02,1);l.boite(M.blanc(),300,1,5.6,10,y+38,z+2.5,0,false,.06,1);const n=52;l.repete([...Array(n)].map((_,i)=>[-137+i*294/(n-1),y+16,z]),q=>q.boite(M.pierre(),1.7,22,.6,0,0,-.2,0,false,.05,1.04));
  l.boite(M.grands(),62,52,34,-172,y,z+12,0,false,.02,1);for(const[a,b,e]of[[-203,z-5,14],[-141,z-5,14],[-203,z+29,14],[-141,z+29,24]]){l.boite(M.grands(),15,48+e,15,a,y,b,0,false,.02,1);l.boite(M.blanc(),16,1.4,16,a,y+48+e,b,0,false,.06,1)}
  const V=[[],[]],a=alea(41);for(let i=0;i<150;i++){const u=-240+a()*400,w=-170+a()*325;if(Math.abs(u)<XO+14&&w>NO-16&&w<SO+20||u>30&&Math.abs(w)<40||Math.hypot(u,w)<60||V.some(v=>v.some(p=>Math.hypot(p[0]-u,p[2]-w)<15)))continue;V[i%2].push([u,h(u,w)-1,w,0,Math.round(a()*4)*PI/2+(a()-.5)*.3,0,.85+.35*a(),.85+.4*a(),.85+.35*a()])}
  V.forEach((v,n)=>{if(v.length)l.repete(v,q=>{const bl=(w,H,d,x,y,z)=>{q.boite(n?M.pierre():M.enduit(),w,H,d,x,y,z,0,false,.05,.96);for(const s of[-1,1]){q.boite(M.pierre(),w,.6,.26,x,y+H,z+s*(d/2-.13),0,false,.04,1);q.boite(M.pierre(),.26,.6,d-.54,x+s*(w/2-.13),y+H,z,0,false,.04,1)}};bl(8,4.6,7,0,0,0);n?bl(4.4,2.9,6.9,-1.75,4.6,0):bl(5,3.6,5,5.6,0,.8);q.boite(M.noir(),1,2.1,.1,.8,.95,3.5);for(const x of[-2.4,2.8])q.boite(M.noir(),.5,.6,.1,x,2.9,3.5);for(let i=0;i<4;i++)q.boite(M.dalle(),.9,1.1*(i+1)+.6,.7,-4.5,0,2-i*.9,0,false,.03,1)})})}
 for(const[x,z,s]of[[-46,-30,1.3],[-52,-4,1.4],[-45,24,1.2],[-50,44,1.4],[46,-34,1.3],[56,-26,1.4],[47,30,1.3],[58,44,1.4],[-14,-64,1.3],[10,-68,1.4],[30,-62,1.2],[-30,72,1.3],[44,62,1.3],[64,16,1.3]])olivier(l,x,h(x,z)-.08,z,s*1.2,(Math.abs(x)*7|0)&7,true);
 {const a=alea(53);for(let i=0;i<22;i++){const t=a()*6.283,q=75+a()*110,x=Math.cos(t)*q,z=Math.sin(t)*q;if(z<150&&!(Math.abs(z-68)<8))olivier(l,x,h(x,z)-.1,z,1.2+a()*.7,i&7,true)}}
 const libre=(x,z)=>!(Math.abs(x)<XO+1.2&&z>NO-1.2&&z<SO+1.2)&&!(x>XO-2&&x<GX+GL+1.5&&Math.abs(z)<GZ+1.5)&&!(Math.abs(z-68)<5);
 /* ---------- traces de vie ---------- */
 V.paille(l,18,h(18,69)+.01,69,5,420,1);V.pied(l,h,[-XO,SO+.3],[4,SO+.3],1,4);V.pied(l,h,[8,SO+.3],[XO,SO+.3],2,4);V.pied(l,h,[-XO-.3,NO],[-XO-.3,SO],3,3);V.pied(l,h,[XO+.3,14],[XO+.3,SO],4,3);
 V.sandales(l,tx-2.75,0,-.7,PI/2);V.sandales(l,tx-2.8,0,6.0,PI/2-.3);V.sandales(l,tx-2.7,0,-5.7,PI/2+.2);V.linge(l,[tx+3,2.15,-2.95],[tx+3,2.1,2.95],[[.2,.8,1.1,M.linge()],[.46,.7,.95,M.laine()],[.75,.85,1.15,M.linge()]],9);V.bol(l,tx+2.9,0,4.4);
 V.tessons(l,-31.8,0,-38.5,3);V.tessons(l,31.6,0,44,5);V.balai(l,XO-E-.42,0,-6,-PI/2);V.rouleau(l,8,0,D-1.6,.22,5);
 garnit(l,h,{g:71,cx:0,cz:4,r0:36,r1:96,p:.9,herbes:2600,buissons:90,pierres:200,branches:14,sec:.5,gros:2,libre});
 const couvre=k.fin();g.add(l.fin(),couvre);
 return{g,couvre,murs:l.murs,etages:l.etages||[],lim:[0,0,82],
  sol:(x,z)=>{if(Math.abs(x)<X&&(z>N0&&z<-D||z>D&&z<S0))return-50;if(dansP(x,z))return 0;if(dansG(x,z)||x>=XO&&x<GX&&Math.abs(z)<2.5)return Math.abs(x-tx)<2&&trous.some(t=>Math.abs(z-t)<1.3)?-50:0;return h(x,z)},
  zones:[{a:[-XO,-1,NO],b:[XO,H+1,N0-.4],k:.6,m:3,e:1.1,clair:1},{a:[-XO,-1,S0+.4],b:[XO,H+1,SO],k:.6,m:3,e:1.1,clair:1},{a:[-XO,-1,N0],b:[-X-.4,H+1,S0],k:.6,m:3,e:1.1,clair:1},{a:[X+.4,-1,N0],b:[XO,H+1,S0],k:.6,m:3,e:1.1,clair:1},{a:[GX-.4,-3,-GZ],b:[GX+GL,3.3,GZ],k:.3,m:1.5,e:1.8}],
  sondes:[],lampes:[[tx-3,2.4,0,0xffd0a0,16,14],[tx+3.4,2.2,-6,0xffd0a0,9,10],[tx+3.4,2.2,6,0xffd0a0,9,10]]}}
