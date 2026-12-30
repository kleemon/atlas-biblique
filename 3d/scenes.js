/* Modèles du mode 3D. x va vers l'est, z vers le sud. Chaque modèle dit ce que donne le texte et ce qui est supposé. */
import{T,C,M,Lot,relief,terrain,pente,personne,olivier,alea}from'./outils.js';
import*as O from'./objets.js';
const PI=Math.PI,c=(...a)=>a.map(x=>x*C);
/* teinte un terrain point par point : f(x,y,z,pente) donne [r,v,b] */
function teinter(o,f){const p=o.geometry.attributes.position,n=o.geometry.attributes.normal,k=new Float32Array(p.count*3);for(let i=0;i<p.count;i++)k.set(f(p.getX(i),p.getY(i),p.getZ(i),1-n.getY(i)),i*3);o.geometry.setAttribute('color',new T.BufferAttribute(k,3));o.material=o.material.clone();o.material.userData={};o.material.vertexColors=true;return o}
const mele=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);

/* ---------- arche de Noé ---------- */
function noe(){
 const L=300*C,W=50*C,H=30*C,g=new T.Group,l=new Lot,k=new Lot,B=M.poix(),D=M.pont(),r=relief(5,6),r2=relief(9,5),e=.3;
 const h=(x,z)=>{const dx=Math.max(0,Math.abs(x)-76),dz=Math.max(0,Math.abs(z+2)-24),d=Math.hypot(dx,dz*1.15),n=r(x/90+8,z/90+8)-.5,a=1-Math.abs(r2(x/210+3,z/210+5)*2-1)*2,cime=pente(.5,.74,r2(x/560+11,z/560+6))*(.45+.55*Math.max(0,a));return pente(0,60,d)*(n*34-d*.34)+(d>0?(r(x/14,z/14)-.5)*4*pente(0,20,d):0)-.25-(d*.34>95?(-(d*.34)+95):0)+pente(420,900,d)*cime*(300+160*n)};
 const t=teinter(terrain(M.mont(),2600,300,h,2),(x,y,z,s)=>{const n=r(x/26+3,z/26+3);return mele(mele([.72,.68,.6],[.56,.58,.44],pente(.45,.65,n)*pente(.35,.1,s)),[1.25,1.3,1.38],pente(.55,.25,s)*pente(35,80,y+n*50))});g.add(t);
 const mer=new T.Mesh(new T.CircleGeometry(2600,64),M.ocean());mer.rotation.x=-PI/2;mer.position.y=-72;const u=mer.geometry.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*90,u.getY(i)*90);g.add(mer);
 const cote=(q,z)=>{q.boite(B,L,H-C,e,0,0,z);for(let i=0;i<=30;i++)q.boite(B,.42,H-.1,1.1,-L/2+i*L/30,0,z);for(const y of[4.3,8.8])q.boite(B,L,.3,.5,0,y,z)};
 cote(l,-W/2);for(const s of[-1,1]){l.boite(B,e,H-C,W,s*L/2,0,0);for(let i=0;i<=5;i++)l.boite(B,1.1,H-.1,.42,s*L/2,0,-W/2+i*W/5)}
 /* côté sud, avec la porte */
 const px=13.5,pl=4,ph=3.6;k.mur(B,-L/2,0,L,H-C,e,W/2,[[L/2+px-pl/2,.2,pl,ph]]);for(let i=0;i<=30;i++){const x=-L/2+i*L/30;if(Math.abs(x-px)>pl/2)k.boite(B,.42,H-.1,1.1,x,0,W/2)}for(const y of[4.3,8.8])k.boite(B,L,.3,.5,0,y,W/2);
 k.boite(B,L-.4,.15,.12,0,H-.55,W/2);
 for(const s of[-1,1])k.boite(D,.35,ph+.5,.6,px+s*(pl/2+.1),0,W/2);k.boite(D,pl+.9,.4,.6,px,ph+.2,W/2);
 /* toit presque plat, posé sur des potelets : la fenêtre d'une coudée court dessous */
 for(const s of[-1,1]){const w=W/2+1.4,a=.09;k.dans([0,H+1.02,s*w/2,s*a,0,0],()=>{k.boite(B,L+2.6,.28,w/Math.cos(a),0,0,0)})}k.boite(B,L+2.8,.35,.7,0,H+2.05,0);
 for(const s of[-1,1])for(let i=0;i<60;i++)(s<0?l:k).boite(B,.2,.62,.2,-L/2+.6+i*(L-1.2)/59,H-.5,s*W/2);
 /* trois étages et leurs cellules */
 const al=alea(77);for(let f=0;f<3;f++){const y=.12+f*4.5;l.boite(D,L-.4,.22,W-.4,0,y-.12,0);for(let i=0;i<=22;i++){const x=-L/2+1+i*(L-2)/22;for(const s of[-1,1]){l.boite(D,.36,4.4,.36,x,y,s*3.1);if(i<22||1)l.boite(D,.12,2.5,W/2-3.5,x,y+.1,s*(3.2+(W/2-3.3)/2));if(i<22){const w=(L-2)/22;for(const q of[.55,1.15])l.boite(D,w-.4,.1,.08,x+w/2,y+q,s*3.1);if(al()>.45)l.dans([x+w*(.3+al()*.4),y+.1,s*(5+al()*3),0,al()*3,0],()=>{l.boule(M.pain(),.9,0,.1,0,1,.55,1,10)});else if(al()>.5)for(let j=0;j<3;j++)l.tour(M.enduit(),[[.12,0],[.26,.2],[.3,.45],[.2,.68],[.12,.74],[.16,.82]],x+w*.3+j*.62,y+.1,s*(W/2-1.1),12)}}l.boite(D,.3,.3,W-.5,x,y+4.1,0)}
  if(f<2)l.dans([-20+f*30,y+.1,0],()=>{const n=14;for(let i=0;i<n;i++)l.boite(D,.36,.1,1.8,i*.42,i*4.5/n+.2,0);for(const s of[-1,1])l.barre(D,[-.1,.1,s*.9],[n*.42,4.6,s*.9],.09,8)})}
 /* rampe */
 const rp=new T.Matrix4().makeRotationX(.03);l.dans([px,.1,W/2+4.4,.05,0,0],()=>{l.boite(D,3.6,.18,8.8,0,-.05,0);for(let i=0;i<14;i++)l.boite(D,3.5,.08,.1,0,.12,-4+i*.62)});
 personne(l,px+.6,.1,W/2+13,PI*.9,M.brun(),M.rouge(),1.7);personne(l,px-1.2,.1,W/2+14.2,2.6,M.blanc(),M.bleu(),1.65);personne(l,px+3.4,.1,W/2+16,3.6,M.rouge(),M.blanc(),1.6);
 for(const x of[-40,-12,24,48])for(let i=0;i<4;i++)l.barre(M.tronc(),[x+i*.3,0,W/2+17+i*.4],[x+3+i*.2,.1+i*.12,W/2+18-i*.5],.16,8);
 const couvre=k.fin();g.add(l.fin(),couvre);return{g,couvre}}

/* ---------- tabernacle ---------- */
/* couverture jetée sur la tente, de x0 à x1, qui descend jusqu'à bas */
function drap(l,m,x0,x1,hw,H,bas,ecart,graine){const nx=70,P=[[-hw-ecart,bas],[-hw-ecart*.45,H*.55],[-hw-.03,H-.12],[-hw+.14,H],[0,H+.16],[hw-.14,H],[hw+.03,H-.12],[hw+ecart*.45,H*.55],[hw+ecart,bas]],cu=new T.CatmullRomCurve3(P.map(p=>new T.Vector3(0,p[1],p[0])),false,'catmullrom',.12),nv=60,g=new T.PlaneGeometry(1,1,nx,nv),p=g.attributes.position,r=relief(graine,3),t=m.userData.m,len=cu.getLength();
 for(let i=0;i<p.count;i++){const u=p.getX(i)+.5,v=p.getY(i)+.5,q=cu.getPointAt(v),x=x0+(x1-x0)*u,b=pente(.62,1,Math.abs(v-.5)*2),pli=b*(.06*Math.sin(x*5.2+3*r(x*.6,v*2))+.12*(r(x*.9+3,v*3)-.5)),creux=(1-b)*.07*(r(x*.8,v*7)-.5);p.setXYZ(i,x,q.y+creux+b*b*.12*Math.abs(Math.sin(x*1.45)),q.z+Math.sign(v-.5)*pli);g.attributes.uv.setXY(i,x/t,v*len/t)}const I=g.index.array;for(let i=0;i<I.length;i+=3){const a=I[i];I[i]=I[i+1];I[i+1]=a}g.computeVertexNormals();l.pose(m,g)}
function tenteNoire(l,x,z,ry,s=1){l.dans([x,0,z,0,ry,0,s],()=>{const m=M.chevre();const g=new T.PlaneGeometry(7,1,20,20),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i),v=p.getY(i)*2;p.setXYZ(i,a,Math.max(.25,2.1*(1-Math.abs(v)**1.25)+.12*Math.cos(a*2.7)*(1-Math.abs(v))),v*2.7)}g.computeVertexNormals();l.pose(m,g,[],7,6);for(const k of[-1,1])l.barre(M.tronc(),[k*3.3,0,0],[k*3.3,2.25,0],.05,6);l.boite(M.noir(),6.4,.9,.05,0,0,-1.6)})}
function tabernacle(){
 const g=new T.Group,l=new Lot,k=new Lot,o=M.or(),ag=M.argent(),br=M.bronze(),r=relief(15,6),H5=5*C;
 const h=(x,z)=>{const d=Math.hypot(x,z)+.01,n=r(x/70+9,z/70+9),m=pente(150,520,d+(n-.5)*120)*(.45+.55*pente(-.2,.7,-x/d)),a=Math.abs(r(x/150+4,z/150+4)*2-1);return(r(x/9,z/9)-.5)*.5*pente(28,60,d)-.03+m*(1-a*1.5)**1*210*(.4+n)};
 g.add(teinter(terrain(M.sable(),1700,250,h,2),(x,y,z,s)=>{const n=r(x/16+5,z/16+5)*.5+r(x/60+1,z/60+8)*.5,p=pente(38,30,Math.max(Math.abs(x)*.8,Math.abs(z)*1.4));return mele(mele([1.12,1.08,1.02],[.84,.78,.7],pente(.36,.66,n)*(1-.5*p)),[.74,.5,.4],pente(.05,.24,s+(n-.5)*.12))}));
 /* parvis : 100 × 50 coudées, colonnes toutes les 5 coudées */
 const pot=(x,z)=>{l.cyl(M.bois(),.075,.065,H5-.12,x,.1,z,14);l.cyl(br,.17,.14,.14,x,0,z,14);l.cyl(ag,.085,.085,.12,x,H5-.12,z,14);l.boule(ag,.075,x,H5+.03,z)},pan=(x,z,ry,porte)=>l.tenture(porte?M.rideau():M.lin(),5*C-.1,H5-.2,x,.1,z,ry,7,.035,x*3+z);
 for(let i=0;i<20;i++)for(const s of[-1,1]){pot((-50+i*5+(s>0?0:5))*C,s*25*C);pan((-47.5+i*5)*C,s*25*C,s>0?0:PI)}
 for(let i=0;i<10;i++)for(const s of[-1,1]){const z=(-22.5+i*5)*C;if(s>0&&i>2&&i<7)pan(50*C,z,PI/2,true);else pan(s*50*C,z,s*PI/2)}for(let i=0;i<10;i++){pot(-50*C,(-25+i*5)*C);pot(50*C,(-20+i*5)*C)}
 for(const s of[-1,1])l.barre(ag,[-50*C,H5-.06,s*25*C],[50*C,H5-.06,s*25*C],.018,6);for(const s of[-1,1])l.barre(ag,[s*50*C,H5-.06,-25*C],[s*50*C,H5-.06,25*C],.018,6);
 for(let i=0;i<=20;i+=2)for(const s of[-1,1]){const x=(-50+i*5)*C,z=s*25*C;l.barre(M.lin(),[x,H5-.05,z],[x,.02,z+s*1.5],.009,5);l.barre(br,[x,-.1,z+s*1.48],[x,.16,z+s*1.54],.018,6)}
 /* tente : 30 × 10 × 10 coudées, 20 planches par côté ; entrée à l'est, en x = 0 */
 const Ht=10*C,hw=5*C,pw=1.5*C;for(let i=0;i<20;i++)for(const s of[-1,1]){const x=-(i+.5)*pw;l.boite(o,pw-.018,Ht-.12,.1,x,.16,s*(hw+.05));for(const q of[-1,1])l.boite(ag,pw/2-.03,.17,.2,x+q*pw/4,0,s*(hw+.05))}
 for(let i=0;i<7;i++){const z=(i-3)*10*C/7;l.boite(o,.1,Ht-.12,10*C/7-.018,-30*C-.05,.16,z);l.boite(ag,.2,.17,10*C/7-.05,-30*C-.05,0,z)}
 for(let j=0;j<5;j++){const y=.75+j*.8;for(const s of[-1,1]){l.barre(o,[-30*C,y,s*(hw+.14)],[0,y,s*(hw+.14)],.04,10);for(let i=0;i<20;i+=2)l.tore(o,.055,.014,-(i+.5)*pw,y,s*(hw+.14),0,PI/2)}l.barre(o,[-30*C-.14,y,-hw],[-30*C-.14,y,hw],.04,10)}
 l.boite(M.sable(),30*C,.04,10*C,-15*C,-.01,0);
 for(let i=0;i<4;i++){const z=(i-1.5)*2.6*C;l.cyl(o,.09,.09,Ht-.3,-20*C+.16,.12,z,16);l.cyl(ag,.17,.15,.14,-20*C+.16,0,z,16)}l.tenture(M.voile(),10*C-.06,Ht-.2,-20*C,.06,0,PI/2,9,.05,5);
 for(let i=0;i<5;i++){const z=(i-2)*2.3*C;l.cyl(o,.09,.09,Ht-.3,.02,.12,z,16);l.cyl(br,.17,.15,.14,.02,0,z,16)}
 /* rideau d'entrée, écarté au milieu */
 for(const s of[-1,1])l.tenture(M.rideau(),3.4*C,Ht-.25,-.16,.06,s*3.25*C,PI/2,7,.07,s+8);
 l.dans([-25*C,.02,0,0,PI/2,0],()=>O.archeAlliance(l));l.dans([-10*C,.02,3*C,0,0,0],()=>O.chandelier(l));l.dans([-10*C,.02,-3.2*C],()=>O.table(l));l.dans([-17.4*C,.02,0,0,PI/2,0],()=>O.autelParfums(l));
 l.dans([25*C,.02,0],()=>O.autelBronze(l));l.dans([12*C,0,1.5*C],()=>O.cuve(l,.55));for(let i=0;i<10;i++)l.boite(M.terre(),.3,.12*(i+1)*.8,1.5,25*C+1.6+(9-i)*.34,0,0);
 /* couvertures */
 k.boite(M.voile(),30*C,.02,10*C+.2,-15*C,Ht+.05,0);drap(k,M.chevre(),-30*C-.35,.55,hw+.22,Ht+.1,.42,.12,21);drap(k,M.belier(),-30*C-.4,.12,hw+.29,Ht+.15,1.25,.2,22);drap(k,M.peau(),-30*C-.45,-.36,hw+.35,Ht+.2,2.05,.42,23);
 k.tenture(M.chevre(),10*C+.6,Ht-.3,-30*C-.4,.42,0,-PI/2,11,.06,33);k.tenture(M.peau(),10*C+.7,Ht-1.9,-30*C-.48,2.05,0,-PI/2,9,.06,34);
 for(let i=0;i<7;i++)for(const s of[-1,1]){const x=-.8-i*2.05;k.barre(M.lin(),[x,2.1,s*(hw+.77)],[x,.03,s*(hw+2.7)],.012,5);k.barre(br,[x,-.1,s*(hw+2.66)],[x,.2,s*(hw+2.76)],.02,6)}
 personne(l,16.2*C,0,1.3*C,-PI/2+.2,M.blanc(),M.blanc());personne(l,33.5*C,0,4*C,-PI/2,M.blanc(),M.blanc());personne(l,37*C,0,-6*C,-PI/2-.3,M.brun(),M.rouge());personne(l,56*C,0,-1.4*C,-PI/2,M.bleu(),M.blanc());personne(l,58*C,0,1.1*C,-PI/2-.2,M.rouge(),M.brun(),1.58);
 const a=alea(8);for(let i=0;i<72;i++){const t=a()*6.283,R=56+a()*70;l.dans([0,h(Math.cos(t)*R,Math.sin(t)*R),0],()=>tenteNoire(l,Math.cos(t)*R,Math.sin(t)*R,Math.round(a()*3)*PI/2+a()*.3,.85+a()*.35))}
 const couvre=k.fin();g.add(l.fin(),couvre);return{g,couvre,lampes:[[-10*C,1.6,2.4*C,0xffc27a,5,8],[-24*C,2.6,0,0xffc890,2.5,6]]}}

/* ---------- temple de Salomon ---------- */
function salomon(){
 const g=new T.Group,l=new Lot,k=new Lot,P=M.pierre(),o=M.or(),S=M.orS(),ce=M.cedre(),r=relief(35,6),y0=6*C,b=(q,m,w,h,d,x,y,z,ry)=>q.boite(m,w*C,h*C,d*C,x*C,y0+y*C,z*C,ry);
 const h=(x,z)=>{const dx=Math.max(0,Math.abs(x-16)-46),dz=Math.max(0,Math.abs(z)-29),d=Math.hypot(dx,dz),n=r(x/80+7,z/80+7);return-.12-pente(0,75,d)*(26+10*n)+pente(130,420,d)*(20+75*n)+(r(x/8,z/8)-.5)*pente(0,16,d)*1.6};
 g.add(teinter(terrain(M.terre(),1500,230,h,1.9),(x,y,z,s)=>{const n=r(x/22+2,z/22+2);return mele(mele([1,.97,.9],[.78,.86,.62],pente(.42,.62,n)),[1.18,1.12,1.02],pente(.08,.25,s))}));
 /* parvis : trois rangs de pierres et un rang de poutres */
 l.boite(M.dalle(),190*C,.6,120*C,35*C,-.6,0);const mu=(w,d,x,z)=>{l.boite(P,w,1.75,d,x,0,z);l.boite(ce,w+.12,.34,d+.12,x,1.75,z)};mu(190*C,.9,35*C,-60*C);mu(190*C,.9,35*C,60*C);mu(.9,120*C,-60*C,0);mu(.9,50*C,130*C,-35*C);mu(.9,50*C,130*C,35*C);
 for(const s of[-1,1]){l.boite(P,1.8,3.4,1.8,130*C,0,s*10*C);l.boite(ce,2,.3,2,130*C,3.4,s*10*C)}
 /* socle de 6 coudées et marches */
 l.boite(P,96*C,y0,56*C,1*C,0,0);for(let i=0;i<10;i++)l.boite(M.dalle(),(10-i)*.36,y0/10,16*C,49*C+(10-i)*.18,i*y0/10,0);
 /* murs : intérieur de 60 × 20 × 30, épaisseur de 5 */
 const fen=(q,z)=>{q.mur(P,-35*C,y0,70*C,31*C,5*C,z*C,[2,3,4,5,6].map(i=>[(i*9+4)*C,21*C,1.6*C,5*C]));for(const i of[2,3,4,5,6])for(let j=0;j<3;j++)q.boite(ce,.07,5*C,.1,(-35+i*9+4.3+j*.5)*C,y0+21*C,z*C)};
 fen(l,-12.5);fen(k,12.5);b(l,P,5,31,20,-32.5,0,0);
 l.dans([32.5*C,0,0,0,PI/2,0],()=>l.mur(P,-10*C,y0,20*C,31*C,5*C,0,[[5*C,0,10*C,18*C]]));
 for(const s of[-1,1]){b(l,P,10,31,5,40,0,s*12.5);b(l,P,1,1,7,45.2,30,s*12.5)}b(l,P,11,2.5,30,40.5,31,0);
 for(let i=0;i<14;i++)for(const s of[-1,1])b(s<0?l:k,P,2.4,1.6,1.4,-33+i*5.6,31,s*14.3);
 /* toit de cèdre */
 for(let i=0;i<22;i++)b(k,ce,.8,.9,22,-29+i*2.85,29.2,0);b(k,M.enduit(),70,1,27,0,30.1,0);
 /* chambres latérales sur trois étages */
 const cham=(q,z)=>{b(q,P,79,15.6,9,-4.5,0,z*19.5);for(let j=1;j<4;j++)b(q,P,80,.5,9.8,-4.5,j*5+(j>2?.4:0),z*19.5);for(let j=0;j<3;j++)for(let i=0;i<11;i++)b(q,M.noir(),.9,1.7,.2,-39+i*7,j*5+2.1,z*23.98)};cham(l,-1);cham(k,1);b(k,ce,2.2,4.2,.3,24,0,24);b(l,P,9,15.6,30,-39.5,0,0);for(let j=1;j<4;j++)b(l,P,9.8,.5,48.4,-39.5,j*5+(j>2?.4:0),0);
 /* intérieur : cèdre sculpté couvert d'or */
 b(l,o,60,.25,20,0,0,0);b(l,ce,10,.2,20,40,0,0);const pann=(q,z,s)=>{b(q,S,20,20,.2,-20,.2,z);b(q,S,39.5,20.6,.2,10.2,.2,z);b(q,ce,39.5,1.2,.4,10.2,20.6,z-.1*s);b(q,ce,39.5,3.2,.2,10.2,26.2,z)};pann(l,-9.9,-1);pann(k,9.9,1);b(l,S,.2,20,20,-29.9,.2,0);
 l.dans([-10*C,0,0,0,PI/2,0],()=>{l.mur(S,-10*C,y0,20*C,29.5*C,.8*C,0,[[7*C,0,6*C,13*C]])});b(k,S,19.6,.4,20,-20,20,0);
 for(const s of[-1,1]){l.dans([-9.4*C,y0,s*3*C,0,s*1.15,0],()=>l.boite(S,.09,12.8*C,3*C,0,.02,-s*1.5*C));l.dans([30*C,y0,s*5*C,0,-s*1.3+PI,0],()=>l.boite(S,.1,17.6*C,5*C,0,.02,s*2.5*C))}
 l.barre(o,[-10.6*C,y0+13.4*C,-3.4*C],[-10.6*C,y0+13.4*C,3.4*C],.05);for(const s of[-1,1])l.tenture(M.voile(),1.5*C,12.8*C,-10.7*C,y0+.1,s*2.5*C,PI/2,5,.05,s+4);
 /* chérubins de 10 coudées, ailes d'un mur à l'autre */
 for(const s of[-1,1])l.dans([-22*C,y0+.1,s*5*C],()=>{O.corpsCherubin(l,o,10*C);for(const q of[-1,1])l.dans([-.12,3.35,q*.12,0,-q*PI/2,.0],()=>O.aile(l,o,4.85*C))});
 l.dans([-19*C,y0+.1,0,0,PI/2,0],()=>O.archeAlliance(l));l.dans([-6*C,y0+.1,0,0,PI/2,0],()=>O.autelParfums(l));l.dans([4*C,y0+.1,-3.4*C],()=>O.table(l));
 for(let i=0;i<5;i++)for(const s of[-1,1])l.dans([(-4+i*7)*C,y0+.1,s*7.6*C],()=>O.chandelier(l));
 for(const s of[-1,1])l.dans([46.6*C+.35,y0,s*6.2*C],()=>O.colonne(l));
 /* parvis : autel, mer, bassins */
 l.dans([92*C,0,0],()=>{l.boite(P,24*C,.5,24*C);l.boite(M.bronze(),20*C,10*C-.5,20*C,0,.5,0);l.boite(M.bronze(),21*C,.25,21*C,0,5*C,0);for(const a of[-1,1])for(const z of[-1,1])l.pose(M.bronze(),new T.ConeGeometry(.6,1.3,4),[a*9.2*C,10*C+.6,z*9.2*C,0,PI/4,0],1,1);l.boite(M.braise(),15*C,.12,15*C,0,10*C,0);for(let i=0;i<9;i++)l.barre(M.tronc(),[-2.6,10*C+.25,(i-4)*.6],[2.6,10*C+.3,(i-4)*.55],.16,8);O.foyer(l,2.6,10*C+.3,2);for(let i=0;i<18;i++)l.boite(P,3.4,(i+1)*.25,.42,0,0,10*C+.2+(17-i)*.42)});
 l.dans([64*C,0,38*C],()=>O.mer(l));for(const s of[-1,1])for(let i=0;i<5;i++)l.dans([(40-i*15)*C,0,s*37*C*(s>0?1:1)],()=>O.base(l));
 personne(l,57*C,0,3*C,-PI/2,M.blanc(),M.blanc());personne(l,60*C,0,-4*C,-PI/2-.3,M.blanc(),M.bleu());personne(l,56.5*C,0,33*C,.7,M.blanc(),M.blanc());personne(l,79*C,0,9*C,.4,M.brun(),M.blanc());personne(l,118*C,0,-3*C,-PI/2,M.bleu(),M.rouge());personne(l,116*C,0,1*C,-PI/2,M.rouge(),M.blanc(),1.58);personne(l,24*C,y0+.1,2*C,-PI/2,M.blanc(),M.blanc());
 const a=alea(12);for(let i=0;i<46;i++){const t=a()*6.283,R=66+a()*60,x=16+Math.cos(t)*R,z=Math.sin(t)*R*.85;olivier(l,x,h(x,z)-.1,z,1.2+a()*.7,i%6)}
 const couvre=k.fin();g.add(l.fin(),couvre);return{g,couvre,lampes:[[8*C,y0+3,0,0xffc27a,14,16],[-18*C,y0+5.5,0,0xffc890,10,12]]}}

/* ---------- tombe taillée dans le roc ---------- */
function tombe(){
 const g=new T.Group,l=new Lot,k=new Lot,R=M.roche(),r=relief(55,6),pw=.4,ph=1.12;
 const h=(x,z)=>{const d=Math.hypot(x,z-6),n=r(x/40+5,z/40+5);return Math.abs(x)<2.7&&z<-.05&&z>-6.6?-1.6:(r(x/3+2,z/3+2)-.5)*.16*pente(1.6,5,Math.hypot(x*.6,z-1))+pente(16,60,d)*(n-.45)*7-.02+pente(60,260,d)*22*n};
 g.add(teinter(terrain(M.terre(),620,220,h,2.1),(x,y,z,s)=>{const n=r(x/6+1,z/6+4),ch=pente(1.5,.6,Math.abs(x+.5*Math.sin(z*.4)))*pente(26,14,z);return mele(mele([1.05,1,.92],[.72,.84,.5],pente(.4,.6,n)),[1.3,1.22,1.1],ch)}));
 /* front de carrière : une nappe qui monte puis se couche en arrière ; la porte y est découpée */
 const xs=[];for(let i=0;i<=150;i++){const t=i/75-1;xs.push(Math.sign(t)*Math.abs(t)**1.5*44)}const cale=(A,v)=>{let b=0;A.forEach((x,i)=>{if(Math.abs(x-v)<Math.abs(A[b]-v))b=i});A[b]=v};cale(xs,-pw);cale(xs,pw);const ss=[];for(let i=0;i<=90;i++)ss.push(-1.4+(i/90)**1.5*48);cale(ss,ph);cale(ss,0);
 const pos=[],uv=[],id=[],nx=xs.length,H=4.1;for(const s of ss)for(const x of xs){const dx=Math.max(0,-2.7-x,x-1.7),dy=Math.max(0,s-1.95),q=pente(0,1.5,Math.hypot(dx,dy)),n=r(x/5+9,s/5+9)-.5,n2=r(x/1.3+9,s/1.3+9)-.5,b=Math.max(0,s-H),a=Math.min(PI/2*.93,b*.55),ray=1/.55,banc=.3*q*(pente(.3,.42,((s+n*1.6)/1.25+9)%1)-((s+n*1.6)/1.25+9)%1);let y=Math.min(s,H)+(b?Math.sin(a)*ray+Math.max(0,b-PI/2*.93*ray)*.11:0),z=-(b?(1-Math.cos(a))*ray+Math.max(0,b-PI/2*.93*ray)*.99:0);const f=1-pente(0,2,b);z+=q*(n*2.6+n2*.7+banc)*f-(1-f)*0+(Math.abs(x)/44)**2*20*1;y+=(1-f)*(n*1.8+n2*.4)-pente(20,44,Math.abs(x))*(y+1.2);pos.push(x,y,z-Math.max(0,Math.min(s,H))*.03*q);uv.push(x/5,s/5)}
 for(let j=0;j<ss.length-1;j++)for(let i=0;i<nx-1;i++){const xm=(xs[i]+xs[i+1])/2,sm=(ss[j]+ss[j+1])/2;if(Math.abs(xm)<pw&&sm>-.05&&sm<ph)continue;const A=j*nx+i;id.push(A,A+1,A+nx,A+1,A+nx+1,A+nx)}
 const fg=new T.BufferGeometry;fg.setAttribute('position',new T.Float32BufferAttribute(pos,3));fg.setAttribute('uv',new T.Float32BufferAttribute(uv,2));fg.setIndex(id);fg.computeVertexNormals();k.pose(R,fg);
 /* passage puis chambre de 3,2 × 3,2 m, sol plus bas que le seuil */
 const Q=M.rocheI(); const yb=-.4,yh=1.75,ch=1.6,za=-.9,zb=za-3.2,e=.5;k.mur(Q,-ch-e,yb-.3,2*ch+2*e,yh-yb+.6,.86,-.46,[[ch+e-pw,.3-yb,2*pw,ph]]);k.boite(Q,2*ch+2*e,.5,3.2+e,0,yh,(za+zb-e)/2);
 l.boite(Q,2*ch+2*e,.4,3.2+e,0,yb-.4,(za+zb-e)/2);l.boite(Q,2*pw,.2,.5,0,yb,za-.25);
 const forme=(w,h2)=>{const s=new T.Shape;s.moveTo(0,0);s.lineTo(w,0);s.lineTo(w,h2);s.lineTo(0,h2);s.lineTo(0,0);return s},haut=yh-yb,U=(q)=>{const u=q.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)/5,u.getY(i)/5);return q};
 /* mur de droite : banquette sous un arc */
 {const s=forme(3.2,haut),t=new T.Path;t.moveTo(.5,.55);t.lineTo(2.7,.55);t.lineTo(2.7,1.05);t.absellipse(1.6,1.05,1.1,.75,0,PI,false);t.lineTo(.5,.55);s.holes.push(t);l.pose(Q,U(new T.ExtrudeGeometry(s,{depth:.95,bevelEnabled:false,curveSegments:24})),[ch,yb,za,0,PI/2,0]);l.boite(Q,.4,haut,3.2,ch+1.1,yb,(za+zb)/2)}
 /* mur du fond : trois niches longues */
 {const s=forme(3.2,haut);for(let i=0;i<3;i++){const x=.4+i*.95,t=new T.Path;t.moveTo(x,.5);t.lineTo(x+.5,.5);t.lineTo(x+.5,1.05);t.absellipse(x+.25,1.05,.25,.2,0,PI,false);t.lineTo(x,.5);s.holes.push(t)}l.pose(Q,U(new T.ExtrudeGeometry(s,{depth:2,bevelEnabled:false,curveSegments:12})),[-ch,yb,zb-2]);l.boite(Q,3.2,haut,.2,0,yb,zb-2.05)}
 l.boite(Q,e,haut,3.2,-ch-e/2,yb,(za+zb)/2);l.boite(Q,.6,.45,3.2,-ch+.3,yb,(za+zb)/2);
 /* linges pliés, d'après Jean 20.5-7 */
 l.tenture(M.lin(),.1,.1,ch+.4,yb+.56,-2.2,0,1,.001);for(let i=0;i<5;i++)l.boule(M.lin(),.24,ch+.46+(i%2)*.06,yb+.585+i*.006,-1.75-i*.22,.95,.13+.03*(i%3),.7,14);l.boite(M.lin(),.3,.07,.24,ch+.42,yb+.55,-3.3,.3);
 /* seuil et rainure où roule la pierre */
 l.boite(R,4.4,.16,.12,-.55,-.02,.52);l.boite(R,4.4,.05,.4,-.55,-.03,.26);l.boite(R,1.6,.14,1,.1,-.12,1.1);
 const p=new Lot;p.pose(M.enduit(),new T.CylinderGeometry(.76,.76,.3,44,1),[0,0,0,PI/2],4.7,.3);p.tore(M.enduit(),.74,.028,0,0,.135,0,0,0,6.283,44);p.boule(M.enduit(),.12,.05,.02,.13,1,1,.3);const pierre=p.fin();g.add(pierre);const roule=t=>{pierre.position.set(-1.62*t,.77,.25);pierre.rotation.z=1.62*t/.76};
 /* jardin */
 const a=alea(31);for(const[x,z,s]of[[-8.5,7,1.25],[12,5.5,1.4],[-14,15,1.5],[13.5,17,1.3],[4,22,1.5],[-5.5,24,1.3],[21,11,1.5],[-23,10,1.4],[-16,30,1.6],[14,34,1.6],[29,26,1.5]])olivier(l,x,h(x,z)-.08,z,s,(x*7|0)&7);
 for(let i=0;i<34;i++){const x=-13+i*.82;if(Math.abs(x)<1.7)continue;for(let j=0;j<3;j++)l.boule(R,.3,x+a()*.3,h(x,12)+.12+j*.3,12+(a()-.5)*.25,1.35+a()*.4,.62,.9+a()*.3,8)}
 for(let i=0;i<260;i++){const x=(a()-.5)*34,z=2.2+a()*26;if(Math.abs(x+.5*Math.sin(z*.4))<1.5)continue;const y=h(x,z);for(let j=0;j<5;j++){const t=a()*6.28,q=.18+a()*.24;l.pose(M.feuille(),new T.ConeGeometry(.022,q*1.5,3),[x+Math.cos(t)*.08,y+q*.6,z+Math.sin(t)*.08,Math.cos(t)*.5,0,Math.sin(t)*.5],.1,.3)}if(i%7===0)l.boule(M.rouge(),.03,x,y+.34,z,1,.7,1,7)}
 personne(l,2.2,0,3.6,PI*1.12,M.bleu(),M.brun(),1.58);personne(l,3.1,0,4.3,PI*1.15,M.brun(),M.blanc(),1.62);
 const couvre=k.fin();g.add(l.fin(),couvre);roule(1);return{g,couvre,roule,pierre,lampes:[[-.2,1.35,-2.3,0xffc890,1.2,6]]}}

/* ---------- objets seuls, posés sur un dallage, avec une personne pour l'échelle ---------- */
const objet=(f,R,px,pz,ry)=>()=>{const g=new T.Group,l=new Lot;l.cyl(M.dalle(),R,R,.3,0,-.3,0,72);l.cyl(M.enduit(),R*1.12,R*1.12,.3,0,-.5,0,72);f(l);personne(l,px,0,pz,ry,M.blanc(),M.bleu());g.add(l.fin());return{g}};

const T1=['Coudée et mesures bibliques, Biblical Archaeology Society','https://library.biblicalarchaeology.org/?p=65806'];
const v=(...a)=>a;
const FOI='Ni le texte ni l\'archéologie ne permettent de vérifier cette forme.';
export const SCENES=[
{id:'tabernacle',g:'Lieux',n:'Le tabernacle',s:'La tente du désert et son parvis',slug:'sinai',ciel:'desert',fait:tabernacle,ouvre:['Enlever les couvertures','Remettre les couvertures'],
 vue:v(37,11.5,27,0,2.6,-2),vueO:v(5,13,16,-6,.5,0),max:240,
 t:'L\'Exode donne presque toutes les mesures de ce sanctuaire démontable : une cour de toile, une tente aux parois couvertes d\'or, et des objets de plus en plus précieux à mesure que l\'on avance vers l\'ouest.',
 d:[['Parvis','100 × 50 coudées','45 × 22,5 m'],['Clôture','5 coudées','2,25 m'],['Tente','30 × 10 × 10 coudées','13,5 × 4,5 × 4,5 m'],['Lieu très saint','10 × 10 × 10 coudées','4,5 m de côté']],
 pts:[{n:'La porte du parvis',p:v(...c(50,5.6,0)),vue:v(36,1.7,1.5,18,1.5,0),r:[1,26,15,15],t:'Un seul accès, à l\'est : un rideau brodé de vingt coudées, tendu sur quatre colonnes.'},
  {n:'L\'autel des holocaustes',p:v(...c(25,4.6,0)),vue:v(17.2,3,5.2,11.2,.8,0),r:[1,26,0,1],t:'Un coffre creux en bois couvert de bronze, avec une corne à chaque angle et une grille à mi-hauteur. La petite rampe de terre est supposée.'},
  {n:'La cuve',p:v(...c(12,3,1.5)),vue:v(8.6,2.1,3.6,5.3,.8,.6),r:[1,29,17,18],t:'Les prêtres s\'y lavent les mains et les pieds. Le texte ne donne ni sa taille ni sa forme.'},
  {n:'Les couvertures',p:v(...c(-12,11,3)),vue:v(9,4.2,9.5,-5,2.6,0),r:[1,25,7,13],ferme:1,t:'Des tapis brodés, puis du poil de chèvre, des peaux de béliers teintes en rouge et une dernière peau dont le nom hébreu, tahash, reste discuté. Segond traduit « dauphins ».'},
  {n:'Le chandelier',p:v(...c(-10,3.6,3)),vue:v(-2.4,1.75,-.6,-5,1,1.2),dans:1,r:[1,25,34,34],t:'Au sud de la première salle, face à la table.'},
  {n:'La table des pains',p:v(...c(-10,2.6,-3.2)),vue:v(-2.4,1.7,.5,-4.8,.7,-1.3),dans:1,r:[1,24,22,29],t:'Au nord de la première salle. Douze pains y sont renouvelés chaque sabbat.'},
  {n:'Le voile',p:v(...c(-20,8,0)),vue:v(-3.6,1.7,.5,-9,1.9,0),dans:1,r:[1,25,30,32],t:'Il sépare le lieu saint du lieu très saint. Des chérubins y sont tissés. Devant lui se trouve l\'autel des parfums.'},
  {n:'Le lieu très saint',p:v(...c(-25,4,0)),vue:v(-9.6,3.1,1.5,-11.4,.6,0),dans:1,r:[1,24,20,21],t:'Un cube de dix coudées, qui ne contient que l\'arche de l\'alliance. Le grand prêtre y entre une fois par an.'}],
 sait:'Aucun vestige de cette tente n\'a été retrouvé. On la compare souvent au camp de Ramsès II à Qadesh, dont la cour rectangulaire enferme aussi une tente à deux pièces, l\'une allongée et l\'autre carrée.',
 sup:'La forme du toit (plate ici), l\'épaisseur des planches, les cordages, les motifs des broderies, la cuve et la place des objets dans la cour.',
 src:[['The Divine Warrior in His Tent, Biblical Archaeology Society','https://library.biblicalarchaeology.org/article/the-divine-warrior-in-his-tent/'],T1]},
{id:'temple-de-salomon',g:'Lieux',n:'Le temple de Salomon',s:'Jérusalem, vers 950 av. J.-C.',slug:'jerusalem',ciel:'jour',fait:salomon,ouvre:['Ouvrir le côté sud','Refermer'],
 vue:v(66,26,46,6,5,0),vueO:v(17,24,36,0,5,0),max:260,
 t:'Le premier livre des Rois décrit une maison étroite et haute, précédée d\'un portique et de deux colonnes de bronze. On passe de la cour au portique, puis à la grande salle et au sanctuaire.',
 d:[['Maison, à l\'intérieur','60 × 20 × 30 coudées','27 × 9 × 13,5 m'],['Portique','20 × 10 coudées','9 × 4,5 m'],['Lieu très saint','20 × 20 × 20 coudées','9 m de côté'],['Colonnes avec chapiteau','23 coudées','10,35 m']],
 pts:[{n:'Jakin et Boaz',p:v(...c(47.4,31,6.2)),vue:v(33,2.2,4.5,21,8.2,0),r:[10,6,14,21],t:'Deux colonnes de bronze au nom propre : Jakin à droite et Boaz à gauche, vues depuis la maison tournée vers l\'est. Leurs chapiteaux portent des lis et des grenades.'},
  {n:'La mer de bronze',p:v(...c(64,10.5,38)),vue:v(38.5,3.4,25,28.8,1.9,17.1),r:[10,6,22,25],t:'Un bassin de dix coudées de large, porté par douze bœufs. Le temple l\'a au sud-est.'},
  {n:'L\'autel de bronze',p:v(...c(92,13,0)),vue:v(57,8,14,41.4,2.6,0),r:[13,3,0,0],t:'Sa taille vient du second livre des Chroniques. Les marches au sud sont supposées.'},
  {n:'Les chambres latérales',p:v(...c(-10,23,21)),vue:v(9,12,33,-2,5.5,8),ferme:1,r:[10,5,4,9],t:'Trois étages de réserves entourent la maison, larges de cinq, six et sept coudées. Le mur s\'amincit à chaque étage pour porter les poutres.'},
  {n:'Les dix bassins roulants',p:v(...c(10,8,37)),vue:v(16,3.2,25,8,1.2,16.6),r:[10,6,26,38],t:'Cinq de chaque côté, sur des bases de bronze à quatre roues. Le décor de lions, de bœufs et de chérubins n\'est pas représenté.'},
  {n:'La grande salle',p:v(...c(8,14,-4)),vue:v(12.6,4.7,2.2,-2,5,-.6),dans:1,r:[10,5,14,21],t:'Quarante coudées de long, lambrissées de cèdre et couvertes d\'or. Dix chandeliers l\'éclairent, cinq de chaque côté.'},
  {n:'Le lieu très saint',p:v(...c(-22,20,0)),vue:v(-6.2,8.6,12.5,-9.8,4.9,-.4),dans:1,r:[10,5,22,27],t:'Deux chérubins de dix coudées étendent leurs ailes d\'un mur à l\'autre, au-dessus de l\'arche.'}],
 sait:'Aucun reste de ce temple n\'a été identifié. Son plan allongé ressemble à ceux d\'Aïn Dara et de Tell Tayinat, deux temples du nord de la Syrie et du sud de la Turquie. Les spécialistes ne sont pas d\'accord sur le plus proche des deux.',
 sup:'L\'épaisseur des murs, le socle de six coudées (repris d\'Ézéchiel 41.8), le toit plat, les créneaux, la forme des chérubins, les dimensions de la cour et la place des colonnes devant le portique plutôt que dedans.',
 src:[['The New \'Ain Dara Temple: Closest Solomonic Parallel, Biblical Archaeology Society','https://library.biblicalarchaeology.org/article/the-new-ain-dara-temple-closest-solomonic-parallel/'],['Solomon\'s Temple in Context, Biblical Archaeology Society','https://library.biblicalarchaeology.org/article/solomons-temple-in-context/'],T1]},
{id:'arche-de-noe',g:'Lieux',n:'L\'arche de Noé',s:'Sur les montagnes d\'Ararat',slug:'ararat',ciel:'montagne',fait:noe,ouvre:['Ouvrir le côté','Refermer le côté'],
 vue:v(98,24,112,6,9,0),vueO:v(26,22,60,4,5,0),max:480,
 t:'La Genèse décrit une caisse plus qu\'un navire : ni proue, ni voile, ni gouvernail. Elle donne trois mesures, trois étages, une porte sur le côté et une ouverture en haut.',
 d:[['Longueur','300 coudées','135 m'],['Largeur','50 coudées','22,5 m'],['Hauteur','30 coudées','13,5 m']],
 pts:[{n:'La porte',p:v(13.5,5,11.8),vue:v(20,2.4,33,13.5,3,11),r:[0,5,15,15],t:'Une seule porte, « sur le côté ». Les personnes à côté donnent l\'échelle.'},
  {n:'La fenêtre d\'une coudée',p:v(-14,13.6,11.6),vue:v(-22,15,31,-14,12.8,11),r:[0,5,15,15],ferme:1,t:'Le mot hébreu, tsohar, est rare et son sens discuté : ouverture, lucarne ou toit. Elle est montrée ici comme un jour continu sous le toit.'},
  {n:'Les trois étages',p:v(-8,7,8),vue:v(-2,9,34,-4,6.5,0),dans:1,r:[0,5,15,15],t:'Chaque étage a dix coudées de haut, soit 4,50 m, si on divise la hauteur en trois parts égales.'},
  {n:'Les cellules',p:v(30,2.4,6),vue:v(27,3.4,19,31,1.8,3),dans:1,r:[0,5,13,13],t:'Le texte parle de cellules, littéralement de « nids ». Leur nombre et leur taille sont supposés.'},
  {n:'Les eaux baissent',p:v(66,15,-11),vue:v(118,30,58,20,2,-10),r:[0,7,3,4],t:'L\'arche s\'arrête sur « les montagnes d\'Ararat », au pluriel, puis les sommets apparaissent.'}],
 sait:'Aucun vestige reconnu de l\'arche n\'a été trouvé. Le mot hébreu, téva, ne sert ailleurs que pour la corbeille de Moïse. Une tablette mésopotamienne d\'environ 4 000 ans, étudiée par Irving Finkel, décrit une arche ronde pour un récit de déluge voisin.',
 sup:'Le toit, la rampe, la charpente, les cellules et le paysage. '+FOI,
 src:[['Tablette de l\'arche ronde, PBS NewsHour','https://www.pbs.org/newshour/world/new-evidence-suggests-noahs-ark-may-have-been-round'],['Le mot téva, BibleHub','https://biblehub.com/hebrew/8392.htm'],T1]},
{id:'tombe',g:'Lieux',n:'Une tombe du Ier siècle',s:'Jardin et tombe taillée dans le roc',slug:'golgotha',ciel:'aube',fait:tombe,ouvre:['Voir en coupe','Remettre le rocher'],roule:['Fermer la tombe','Rouler la pierre'],
 vue:v(5.6,2.4,12.5,-.5,1.9,0),vueO:v(-1.1,4.9,3.5,.35,.1,-2.6),max:46,
 t:'Les évangiles parlent d\'un tombeau neuf, taillé dans le roc, dans un jardin, avec une grande pierre roulée devant l\'entrée. Ce modèle montre une tombe juive de cette époque. Ce n\'est pas le relevé d\'une tombe précise.',
 d:[['Entrée','sans mesure dans le texte','0,80 × 1,12 m'],['Pierre','sans mesure dans le texte','1,52 m de diamètre'],['Chambre','sans mesure dans le texte','3,20 × 3,20 m']],
 pts:[{n:'La pierre roulée',mob:1,p:v(-1.62,1.8,.3),vue:v(-.6,1.6,5,-.9,.8,0),r:[40,15,2,3],t:'Les pierres rondes sont rares à cette époque : quatre sur plus de 900 tombes connues autour de Jérusalem. Une pierre carrée est donc possible aussi, et le verbe « rouler » n\'exclut pas une pierre que l\'on pousse.'},
  {n:'L\'entrée basse',p:v(0,1.35,.1),vue:v(.9,1.45,3.4,0,.6,0),r:[42,19,4,4],t:'Il faut se baisser pour regarder à l\'intérieur, comme le disciple dans l\'Évangile de Jean.'},
  {n:'La banquette sous l\'arc',p:v(1.8,1.15,-2.5),vue:v(-1.1,1.25,-2.2,2,.35,-2.5),dans:1,r:[42,19,5,6],t:'Le corps était déposé sur une banquette. Les linges et le linge plié à part suivent le récit de Jean.'},
  {n:'Les niches du fond',p:v(0,1.2,-4.1),vue:v(.1,1.3,-1.3,-.2,.5,-4.2),dans:1,r:[39,26,59,59],t:'Dans beaucoup de tombes familiales, des niches profondes, les kokhim, recevaient les corps. Les os étaient ensuite réunis dans des ossuaires.'}],
 sait:'Sous le Saint-Sépulcre se trouve une ancienne carrière avec des tombes juives du Ier siècle. Amos Kloner a compté les pierres rondes : elles deviennent courantes surtout après cette époque.',
 sup:'Les dimensions, la forme de la chambre, la banquette sous un arc plutôt qu\'un simple banc, et le jardin.',
 src:[['Did a Rolling Stone Close Jesus\' Tomb?, Amos Kloner, Biblical Archaeology Society','https://library.biblicalarchaeology.org/article/did-a-rolling-stone-close-jesus-tomb/']]},
{id:'arche-de-l-alliance',g:'Objets',n:'L\'arche de l\'alliance',s:'Le coffre et ses deux chérubins',ciel:'salle',fait:objet(O.archeAlliance,3,-1.9,-.6,.9),vue:v(1.5,1.45,2.5,-.1,.62,0),max:9,
 t:'Un coffre de bois couvert d\'or, fermé par un couvercle d\'or, le propitiatoire. Deux chérubins s\'y font face.',
 d:[['Longueur','2,5 coudées','1,12 m'],['Largeur et hauteur','1,5 coudée','0,67 m']],
 pts:[{n:'Les chérubins',p:v(.4,1.32,0),vue:v(.75,1.5,1.35,0,.98,0),r:[1,24,17,19],t:'Le texte décrit leurs ailes déployées et leur regard tourné vers le propitiatoire, mais pas leur corps.'},{n:'Le coffre',p:v(0,.5,.36),vue:v(.3,.85,1.7,0,.42,0),r:[1,24,9,10],t:'Bois d\'acacia couvert d\'or au dedans et au dehors, avec une bordure d\'or.'},{n:'Les barres',p:v(1.35,.24,.39),vue:v(2.2,.8,1.5,.7,.25,.2),r:[1,24,12,14],t:'Elles restent toujours en place : personne ne touche le coffre lui-même.'}],
 sait:'L\'arche n\'a jamais été retrouvée. La Bible ne raconte pas ce qu\'elle est devenue. Des coffres portés sur des barres et des figures ailées protectrices sont connus dans l\'art égyptien et proche-oriental.',sup:'L\'aspect humain et agenouillé des chérubins, les décors gravés, la longueur des barres et leur place près du bas.',src:[T1]},
{id:'chandelier',g:'Objets',n:'Le chandelier à sept branches',s:'La menora d\'or battu',ciel:'salle',fait:objet(l=>O.chandelier(l),2.6,-1.35,-.4,.7),vue:v(.75,1.45,2.6,-.2,.75,0),max:8,
 t:'Un pied, une tige et six branches en or battu, d\'une seule pièce, décorés de calices en forme d\'amande.',d:[['Hauteur','sans mesure dans le texte','1,35 m (tradition)'],['Poids','1 talent d\'or','environ 34 kg']],
 pts:[{n:'Les six branches',p:v(.37,.95,0),vue:v(.35,1.15,1.35,0,.85,0),r:[1,24,31,35],t:'Trois calices par branche et quatre sur la tige. Les branches sont courbes ici, comme sur l\'arc de Titus. Une tradition médiévale les veut droites.'},{n:'Les sept lampes',p:v(0,1.5,0),vue:v(.2,1.55,.95,0,1.25,0),r:[1,24,36,36],t:'De petites lampes à huile, posées au sommet et tournées vers l\'avant.'},{n:'Le pied',p:v(0,.28,.1),vue:v(.5,.65,1.2,0,.2,0),r:[1,24,30,30],t:'Trois pieds, comme le dit le Talmud. L\'arc de Titus montre un socle plein.'}],
 sait:'L\'arc de Titus, à Rome, montre le chandelier du second temple emporté en l\'an 70. La pierre de Magdala, taillée avant 70, en porte une autre image ancienne.',sup:'La hauteur, tirée du Talmud (18 palmes), la courbe des branches et la forme du pied.',src:[['Temple menorah, Wikipédia (en)','https://en.wikipedia.org/wiki/Temple_menorah'],['Pierre de Magdala, Live Science','https://www.livescience.com/archaeology/magdala-stone-2-000-year-old-carving-from-jerusalem-is-worlds-oldest-known-depiction-of-a-menorah']]},
{id:'table-des-pains',g:'Objets',n:'La table des pains',s:'Les pains de proposition',ciel:'salle',fait:objet(O.table,2.6,-1.5,-.3,.8),vue:v(1.1,1.45,2.2,-.15,.6,0),max:8,
 t:'Une petite table d\'acacia couverte d\'or, portée elle aussi par des barres.',d:[['Longueur','2 coudées','0,90 m'],['Largeur','1 coudée','0,45 m'],['Hauteur','1,5 coudée','0,67 m']],
 pts:[{n:'Les douze pains',p:v(.23,1.02,0),vue:v(.5,1.15,.95,.05,.78,0),r:[2,23,4,7],t:'Deux piles de six, renouvelées chaque sabbat.'},{n:'Les coupes',p:v(0,.95,.09),vue:v(-.35,1.1,.85,0,.75,0),r:[1,24,28,28],t:'Plats, coupes et calices d\'or pour les offrandes. Leur forme n\'est pas décrite.'}],
 sait:'L\'arc de Titus montre aussi la table du second temple, avec deux coupes.',sup:'Les pieds droits, la forme des pains et celle des coupes.',src:[T1]},
{id:'autel-de-bronze',g:'Objets',n:'L\'autel des holocaustes',s:'L\'autel portatif du tabernacle',ciel:'salle',fait:objet(O.autelBronze,4.4,-2.5,-.4,.8),vue:v(3.1,2.7,4.4,-.2,.7,0),max:14,
 t:'Un cadre creux en bois couvert de bronze, fait pour être porté avec le reste du sanctuaire.',d:[['Côtés','5 × 5 coudées','2,25 m'],['Hauteur','3 coudées','1,35 m']],
 pts:[{n:'Les cornes',p:v(1.04,1.75,1.04),vue:v(2.3,2.1,2.4,.7,1.35,.7),r:[1,26,1,1],t:'Une à chaque angle, d\'une pièce avec l\'autel.'},{n:'La grille',p:v(0,.6,1.2),vue:v(.8,1.2,3.1,0,.5,1),r:[1,26,3,4],t:'Un treillis de bronze, du bas jusqu\'à mi-hauteur. Sa place exacte est discutée : autour ou à l\'intérieur.'},{n:'Les barres',p:v(1.85,.75,1.22),vue:v(3.2,1.4,2.7,1.2,.5,.9),r:[1,26,5,6],t:'Passées dans quatre anneaux pour le transport.'}],
 sait:'Des autels à quatre cornes, en pierre, ont été trouvés à Beer-Sheva et à Megiddo, entre autres.',sup:'Le rebord, le feu et la grille placée à l\'extérieur.',src:[T1]},
{id:'mer-de-bronze',g:'Objets',n:'La mer de bronze',s:'Le grand bassin du temple',ciel:'jourO',fait:objet(O.mer,7,-4.6,1.4,1.2),vue:v(5.6,3.9,7.6,-.3,1.7,0),max:24,
 t:'Un immense bassin rond, coulé en bronze et porté par douze bœufs tournés trois par trois vers les points cardinaux.',d:[['Diamètre','10 coudées','4,50 m'],['Hauteur du bassin','5 coudées','2,25 m'],['Épaisseur','1 palme','7,5 cm']],
 pts:[{n:'Les douze bœufs',p:v(2.7,1.9,.2),vue:v(5.6,1.9,3.2,1.9,1.1,.3),r:[10,6,24,24],t:'Trois regardent vers chaque point cardinal, l\'arrière du corps en dedans. Leur taille n\'est pas donnée.'},{n:'Le bord en fleur de lis',p:v(1.6,3.9,1.6),vue:v(3.6,4.6,3.8,1.2,3.4,1.2),r:[10,6,25,25],t:'Le bord s\'évase comme celui d\'une coupe.'},{n:'Les coloquintes',p:v(0,3.3,2.2),vue:v(.7,3.4,4,0,3.1,1.8),r:[10,6,23,23],t:'Deux rangs, dix par coudée selon le texte. Le modèle en montre la moitié, pour qu\'ils restent lisibles.'}],
 sait:'Les Babyloniens ont brisé la mer pour emporter le bronze (2 Rois 25.13). Un grand bassin de pierre trouvé à Amathonte, à Chypre, sert souvent de comparaison.',sup:'La forme du bol, la taille des bœufs et le pied central.',src:[T1]}
];
