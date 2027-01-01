/* Objets décrits par le texte, posés sur y = 0 au centre du repère. Mesures en coudées (C = 0,45 m). */
import{T,C,M,Q,seg,relief,alea,pente,bloc}from'./outils.js?v=9d4ff899';
const PI=Math.PI,cs=Math.cos,sn=Math.sin;
/* perle, godron et feuille : ornements répétés le long d'un cadre rectangulaire */
function autour(w,d,pas,f){for(const[L,a,ox,oz]of[[w,0,0,d/2],[d,PI/2,w/2,0],[w,PI,0,-d/2],[d,-PI/2,-w/2,0]]){const n=Math.max(1,Math.round(L/pas));for(let i=0;i<n;i++){const t=(i+.5)/n*L-L/2;f(ox+t*cs(a),oz-t*sn(a),a,i)}}}
/* couronne d'or : cordon torsadé, rang de feuilles dressées et perles */
export function couronne(l,m,w,d,y,k=1){for(const[h,e,yy]of[[.012,.03,0],[.008,.018,.022]]){for(const s of[-1,1]){l.boite(m,w+e*k*2,h*k,e*k,0,y+yy*k,s*d/2,0,false,.004,1);l.boite(m,e*k,h*k,d+e*k*2,s*w/2,y+yy*k,0,0,false,.004,1)}}
 const p=(Q.g<.7?.06:.03)*k;autour(w,d,p,(x,z,a)=>{l.pose(m,new T.SphereGeometry(.5,seg(10,5),seg(8,4)),[x,y+.052*k,z,.18,a,0,p*.86,.05*k,.012*k]);l.pose(m,new T.SphereGeometry(.0065*k,seg(8,4),seg(6,3)),[x,y+.017*k,z+0,0,0,0]);});if(Q.g>.7)autour(w,d,p*.5,(x,z,a)=>l.pose(m,new T.SphereGeometry(.006*k,6,4),[x+sn(a)*.018*k,y+.03*k,z+cs(a)*.018*k,0,a,0,1,1.4,1]))}
const anneau=(l,m,x,y,z,R,r)=>{l.tore(m,R,r,x,y,z,0,PI/2);l.boule(m,r*1.7,x,y+R,z,1,.8,1.3,10)};
const bout=(l,m,x,y,z,r,s)=>l.dans([x,y,z,0,0,-s*PI/2],()=>l.tour(m,[[r*1.02,-.03],[r*1.35,-.02],[r*1.35,-.008],[r*1.05,0],[r*1.3,.02],[r*1.42,.045],[r*1.1,.07],[r*.35,.085],[0,.09]],0,0,0,24));
/* panneau en creux dans son cadre mouluré, face +z */
function panneau(l,m,mp,w,h){l.pose(mp,new T.PlaneGeometry(w,h),[0,h/2,.004],w,h);for(const[e,p]of[[.02,.012],[.012,.02]]){l.boite(m,w+.02,e,p,0,-e/2,p/2,0,false,.004,1);l.boite(m,w+.02,e,p,0,h-e/2,p/2,0,false,.004,1);for(const s of[-1,1])l.boite(m,e,h+.02,p,s*w/2,-.01,p/2,0,false,.004,1)}}
export function archeAlliance(l){const o=M.or(),w=2.5*C,d=1.5*C,h=1.5*C,b=.075;l.dur(()=>l.obstacle(w,1.2,d));
 l.boite(o,w-.02,h-b-.05,d-.02,0,b,0,0,false,.01,1);l.boite(o,w+.03,.035,d+.03,0,b-.01,0,0,false,.012,1);l.boite(o,w+.012,.02,d+.012,0,b+.03,0,0,false,.006,1);
 for(const s of[-1,1])for(const k of[-1,1])l.dans([s*(w/2-.055),0,k*(d/2-.055)],()=>{l.tour(o,[[.03,0],[.046,.008],[.05,.03],[.036,.05],[.045,.07],[.05,.085]],0,0,0,24);l.boite(o,.085,h-b-.02,.085,0,b,0,0,false,.012,1)});
 for(const s of[-1,1]){for(const k of[-1,1])l.dans([k*w*.235,b+.065,s*(d/2-.008),0,s>0?0:PI,0],()=>panneau(l,o,M.orP(),w*.4,h-.21));l.dans([s*(w/2-.008),b+.065,0,0,s*PI/2,0],()=>panneau(l,o,M.orP(),d-.2,h-.21))}
 couronne(l,o,w,d,b+h-.115);
 /* propitiatoire */l.boite(o,w+.025,.05,d+.025,0,b+h-.045,0,0,false,.012,1);l.boite(o,w-.06,.012,d-.06,0,b+h+.004,0,0,false,.005,1);
 for(const k of[-1,1]){for(const s of[-1,1])anneau(l,o,s*(w/2-.1),.16,k*(d/2+.046),.043,.011);l.barre(o,[-1.32,.16,k*(d/2+.046)],[1.32,.16,k*(d/2+.046)],.029,20);for(const s of[-1,1]){bout(l,o,s*1.32,.16,k*(d/2+.046),.029,s);for(const x of[.72,1.02])l.tore(o,.031,.005,s*x,.16,k*(d/2+.046),0,PI/2)}}
 for(const s of[-1,1])l.dans([s*(w/2-.17),b+h+.014,0,0,-s*PI/2,0,.52],()=>l.maille(o,'cherubin-genoux'))}

export function chandelier(l,H=3*C){const o=M.or(),y=H-.075;l.pilier(.24,H,0,0,0);
 /* calice en fleur d'amandier : bouton, sépales, cinq pétales ouverts */
 const calice=(a,k=1)=>l.dans(a,()=>l.dans([0,0,0,0,0,0,k],()=>{l.tour(o,[[.0155,-.036],[.023,-.03],[.026,-.022],[.021,-.013],[.0165,-.008],[.02,.004],[.029,.018],[.037,.033],[.043,.04],[.04,.042],[.03,.031],[.016,.012]],0,0,0,30,(t,h)=>1+(h>.004?.13*cs(t*5)*pente(.004,.04,h):.05*cs(t*10)));l.tore(o,.0175,.0035,0,-.006,0,PI/2)})),bouton=(x,yy,z,k=1)=>l.tour(o,[[.018,-.03],[.026,-.024],[.034,-.01],[.036,0],[.034,.01],[.026,.024],[.018,.03]].map(p=>[p[0]*k,p[1]*k]),x,yy,z,30,(t,h)=>1+.07*cs(t*10)*(1-Math.abs(h)/(.03*k)));
 l.tour(o,[[.02,.17],[.03,.18],[.05,.2],[.054,.215],[.04,.235],[.024,.25],[.03,.268],[.034,.28],[.022,.3],[.0195,.34],[.0185,y]],0,0,0,30);
 for(let i=0;i<3;i++){const a=i*2*PI/3+PI/2,c=cs(a),s=sn(a);l.tube(o,[[0,.2,0],[c*.07,.225,s*.07],[c*.13,.17,s*.13],[c*.17,.08,s*.17],[c*.215,.03,s*.215],[c*.25,.03,s*.25]],.02,30,14);/* griffe */l.dans([c*.25,.0,s*.25,0,-a,0],()=>{for(const k of[-1,0,1])l.pose(o,new T.SphereGeometry(.02,seg(14),seg(10)),[.02,.016,k*.018,0,k*.5,0,1.7,.75,.62]);l.boule(o,.026,-.01,.026,0,1.1,1,1.1)});l.dans([c*.1,.2,s*.1,0,-a,-.5],()=>l.tour(o,[[.012,-.02],[.03,-.012],[.012,0]],0,0,0,16))}
 for(let i=1;i<4;i++){const R=i*.185;l.tore(o,R,.0135,0,y,0,0,0,PI,PI,72);bouton(0,y-R-.004,0,1.15);for(const s of[-1,1])for(const f of[.27,.52,.77]){const a=f*PI/2;/* le calice suit la branche */calice([s*R*sn(a),y-R*cs(a),0,0,0,-s*(PI/2-a)*1])}}
 for(const yy of[.36,.52,.72,.9])calice([0,yy,0],1.05);
 for(let i=-3;i<4;i++){const x=i*.185;calice([x,y-.004,0]);/* lampe à huile à bec */l.dans([x,y+.034,0],()=>{l.tour(o,[[.012,0],[.03,.004],[.041,.014],[.043,.022],[.036,.027],[.022,.0275],[.014,.024],[.011,.018]],0,0,0,30);l.pose(o,new T.SphereGeometry(.013,seg(14),seg(10)),[0,.018,.042,0,0,0,.9,.65,1.6]);l.tore(o,.011,.003,0,.022,-.045,0,PI/2);l.flamme(0,.022,.052,.062)})}}

/* pain rond et plat, croûte fendue */
function pain(l,x,y,z,g=0,R=.15){const r=relief(g+40,3);l.tour(M.pain(),[[0,0],[R*.8,.002],[R*.97,.012],[R,.022],[R*.95,.034],[R*.7,.043],[R*.3,.045],[0,.044]],x,y,z,40,(a,h)=>1+.05*(r(cs(a)*2+9,sn(a)*2+9)-.5)+.012*sn(a*7+g)*(h>.03?1:0),2)}
export function table(l){const o=M.or(),w=2*C,d=C,h=1.5*C;l.dur(()=>l.obstacle(w,h,d));l.boite(o,w,.03,d,0,h-.03,0,0,false,.008,1);l.boite(o,w-.05,.085,d-.05,0,h-.12,0,0,false,.008,1);couronne(l,o,w,d,h,.8);couronne(l,o,w-.045,d-.045,h-.135,.55);
 for(const s of[-1,1]){l.dans([0,h-.113,s*(d/2-.026),0,s>0?0:PI,0],()=>l.pose(M.orP(),new T.PlaneGeometry(w-.16,.07),[0,.036,.003],w-.16,.07));for(const k of[-1,1])l.dans([s*(w/2-.055),0,k*(d/2-.055)],()=>{l.tour(o,[[.02,0],[.036,.004],[.041,.018],[.034,.034],[.022,.046],[.026,.062],[.031,.07],[.023,.09],[.021,.2],[.026,.33],[.03,.36],[.022,.375],[.032,.39],[.032,.41],[.026,.42],[.028,h-.13]],0,0,0,30,(a,y)=>y>.09&&y<.34?1+.05*cs(a*8):1);/* pied de lion */for(const q of[-1,0,1])l.pose(o,new T.SphereGeometry(.013,seg(12),seg(8)),[q*.014,.011,.032*k,0,0,0,.8,.8,1.5]);anneau(l,o,0,h-.17,k*.045,.032,.008)})}
 for(const k of[-1,1]){l.barre(o,[-.84,h-.17,k*(d/2-.01)],[.84,h-.17,k*(d/2-.01)],.02,20);for(const s of[-1,1])bout(l,o,s*.84,h-.17,k*(d/2-.01),.02,s)}
 for(const s of[-1,1]){l.tour(o,[[0,0],[.13,.001],[.165,.008],[.18,.02],[.176,.022],[.16,.013],[0,.007]],s*.235,h,0,44);for(let i=0;i<6;i++)pain(l,s*.235+sn(i*5)*.004,h+.009+i*.0445,cs(i*3)*.004,i+s*9)}
 /* coupes et cuillers d'or */l.tour(o,[[0,0],[.03,.001],[.034,.006],[.014,.018],[.011,.04],[.016,.05],[.03,.062],[.046,.09],[.05,.122],[.047,.122],[.04,.09],[0,.066]],0,h,.12,34,(a,y)=>y>.06?1+.025*cs(a*12):1);l.tour(o,[[0,0],[.028,.001],[.044,.03],[.05,.06],[.042,.1],[.02,.125],[.016,.15],[.026,.17],[.023,.17],[.012,.15],[0,.14]],0,h,-.12,34,(a,y)=>y<.11?1+.03*cs(a*10):1);l.tube(o,[[.026,h+.155,-.12],[.06,h+.15,-.12],[.066,h+.09,-.12],[.042,h+.05,-.12]],.005,18,8)}

/* corne d'autel : pyramide courbe, qui pointe vers l'extérieur */
function corne(l,m,x,y,z,s,a){const g=new T.CylinderGeometry(.0,.5,1,4,seg(8,3),false,PI/4),p=g.attributes.position;for(let i=0;i<p.count;i++){const t=p.getY(i)+.5,k=t<.999?Math.pow(1-t,.72)/Math.max(1-t,.02):0;p.setXYZ(i,p.getX(i)*k*.95+.34*t*t,t*1.35,p.getZ(i)*k*.95)}g.computeVertexNormals();l.pose(m,g,[x,y,z,0,a,0,s],s*2,s)}
const cornes=(l,m,w,y,s)=>{for(const[a,b]of[[1,1],[1,-1],[-1,1],[-1,-1]])corne(l,m,a*(w/2-s*.42),y-.002,b*(w/2-s*.42),s,Math.atan2(-b,a))};
export function autelParfums(l){const o=M.or(),w=C,h=2*C;l.dur(()=>l.obstacle(w,h,w));l.boite(o,w-.05,h-.1,w-.05,0,.05,0,0,false,.01,1);for(const[e,y,q]of[[.05,0,.03],[.03,.03,.02],[.012,.05,.014]])l.boite(o,w+e,q,w+e,0,y,0,0,false,.008,1);l.boite(o,w+.03,.035,w+.03,0,h-.035,0,0,false,.01,1);couronne(l,o,w-.01,w-.01,h-.12,.85);cornes(l,o,w+.01,h,.105);
 for(let i=0;i<4;i++)l.dans([0,.11,0,0,i*PI/2,0],()=>l.dans([0,0,w/2-.026],()=>panneau(l,o,M.orP(),w-.13,.58)));
 for(const k of[-1,1]){for(const s of[-1,1])anneau(l,o,s*.16,h-.16,k*(w/2+.012),.031,.008);l.barre(o,[-.74,h-.16,k*(w/2+.012)],[.74,h-.16,k*(w/2+.012)],.019,18);for(const s of[-1,1])bout(l,o,s*.74,h-.16,k*(w/2+.012),.019,s)}
 l.tour(o,[[.045,0],[.06,.004],[.05,.018],[.09,.03],[.125,.055],[.132,.066],[.125,.068],[.1,.05],[0,.03]],0,h,0,40,(a,y)=>1+(y>.02?.025*cs(a*16):0));const r=alea(5);for(let i=0;i<46;i++){const a=r()*6.28,q=.095*Math.sqrt(r());l.pose(i%3?M.braise():M.charbon(),new T.IcosahedronGeometry(.013+.008*r(),0),[cs(a)*q,h+.052+.018*r(),sn(a)*q,r()*3,r()*3,0])}l.flamme(0,h+.05,0,.09);l.flamme(.03,h+.05,.02,.06)}

export function foyer(l,R,y,H,n=16){const r=alea(17);for(let i=0;i<n;i++){const a=i*2.4,q=R*Math.sqrt((i+.3)/n);l.flamme(cs(a)*q,y-.05,sn(a)*q,H*(1.35-.7*q/R)*(.7+.55*r()),1)}}
/* bûches croisées et braises */
function bois(l,w,y,rangs=3,ep=.075){const r=alea(23);for(let j=0;j<rangs;j++)for(let i=0;i<6;i++){const q=(i-2.5)*w/6.2+(r()-.5)*.06,e=(r()-.5)*.16,L=w*(.42+.06*r()),R=ep*(.75+.5*r()),yy=y+j*ep*1.75,a=j%2?[[q+e,yy,-L],[q-e,yy+.02,L]]:[[-L,yy,q+e],[L,yy+.02,q-e]];l.barre(r()>.45?M.charbon():M.tronc(),a[0],a[1],R,14,R*.86)}for(let i=0;i<(Q.g<.7?50:170);i++){const a=r()*6.28,q=w*.44*Math.sqrt(r());l.pose(r()>.4?M.braise():M.charbon(),new T.IcosahedronGeometry(.035+.035*r(),0),[cs(a)*q,y-.05+.05*r(),sn(a)*q,r()*3,r()*3,0])}}
export function autelBronze(l){const b=M.bronze(),w=5*C,h=3*C,r=alea(3);l.dur(()=>l.obstacle(w,h,w));
 /* caisse de planches plaquées, clouées */for(let i=0;i<4;i++)l.dans([0,0,0,0,i*PI/2,0],()=>{for(let k=0;k<5;k++){const x=(k-2)*w/5;l.boite(b,w/5-.006,h-.02,.09,x,.01,w/2-.05,0,true,.01,.82+.3*r());for(const y of[.1,h*.62,h-.12])for(const s of[-1,1])l.boule(b,.013,x+s*(w/10-.035),y,w/2-.004,1,1,.6,9)}
  /* rebord */l.boite(b,w+.2,.05,.13,0,h*.5,w/2+.02,0,false,.012,1);l.boite(b,w+.12,.03,.09,0,h*.5-.032,w/2+.012,0,false,.01,.9);l.boite(b,w+.05,.07,.13,0,h-.05,w/2-.045,0,false,.014,1);
  /* grille tressée, du bas jusqu'au rebord */const n=Q.g<.7?11:19,m=Q.g<.7?5:9,z=w/2+.045,H=h*.46;for(let q=0;q<=n;q++){const x=-w/2+.04+q*(w-.08)/n,P=[];for(let j=0;j<=m*2;j++)P.push([x,.03+j*H/(m*2),z+.008*((j+q)%2?1:-1)*(j%2?0:1)*((j/2+q)%2?1:-1)]);l.tube(b,P,.0095,m*3,6)}for(let j=0;j<=m;j++){const y=.03+j*H/m,P=[];for(let q=0;q<=n;q++)P.push([-w/2+.04+q*(w-.08)/n,y,z-.008*((q+j)%2?1:-1)]);l.tube(b,P,.0095,n*2,6)}l.boite(b,w+.09,.035,.03,0,0,z,0,false,.008,1);for(const s of[-1,1])l.boite(b,.035,H+.05,.035,s*(w/2+.03),0,z,0,true,.008,1)});
 cornes(l,b,w+.02,h+.01,.3);
 for(const k of[-1,1]){for(const s of[-1,1])anneau(l,b,s*(w/2-.14),h*.45,k*(w/2+.115),.08,.019);l.barre(b,[-1.85,h*.45,k*(w/2+.115)],[1.85,h*.45,k*(w/2+.115)],.05,22);for(const s of[-1,1])bout(l,b,s*1.85,h*.45,k*(w/2+.115),.05,s)}
 l.boite(M.charbon(),w-.22,.05,w-.22,0,h-.36,0);bois(l,1.9,h-.26);foyer(l,.72,h-.14,.95)}

export function cuve(l,R=.5,robinets=0){const b=M.bronze();l.pilier(R,1.05,0,0,0);const P=[[.44*R/.5,0],[.47*R/.5,.02],[.45*R/.5,.055],[.38*R/.5,.075],[.3,.1],[.2,.15],[.14,.24],[.115,.36],[.15,.41],[.16,.44],[.12,.47],[.15,.55],[.25,.63],[R*.72,.72],[R*.93,.85],[R,.97],[R*1.07,1.02],[R*1.08,1.045],[R*1.03,1.05],[R*.95,1.0],[R*.88,.88],[R*.6,.76],[0,.7]];l.tour(b,P,0,0,0,72,(a,y)=>y>.6&&y<.98?1+.018*cs(a*24):y<.35&&y>.1?1+.05*cs(a*12):1);
 for(let i=0;i<(Q.g<.7?20:44);i++){const a=i*2*PI/(Q.g<.7?20:44);l.boule(b,.012,cs(a)*R*1.075,1.022,sn(a)*R*1.075,1,1,1,8)}
 /* rayon extérieur du bol à la hauteur y, sur la même courbe que celle de tour() : poignées et robinets partent de la paroi, jamais d'à côté */
 const paroi=y=>{for(let i=12;i<17;i++){const p=P[i-1],a=P[i],c=P[i+1],q=P[i+2];for(let j=0;j<40;j++){const f=(s,u)=>{const m0=(c[s]-p[s])*.44,m1=(q[s]-a[s])*.44,u2=u*u,u3=u2*u;return(2*u3-3*u2+1)*a[s]+(u3-2*u2+u)*m0+(-2*u3+3*u2)*c[s]+(u3-u2)*m1};if(f(1,(j+1)/40)>=y)return f(0,(j+.5)/40)}}return R};
 /* platine ronde posée à plat sur la paroi, à l'angle a */
 const platine=(a,y,r,e)=>{const d=(paroi(y+.02)-paroi(y-.02))/.04,k=1/Math.hypot(1,d),n=[cs(a)*k,-d*k,sn(a)*k],p=paroi(y),o=[cs(a)*p,y,sn(a)*p],v=t=>o.map((c,i)=>c+n[i]*t);l.barre(b,v(-.012),v(e),r,24,r*.86)};
 for(const c of[0,PI]){const A=.17,y=.9,p=paroi(y),q=(a,r,h)=>[cs(c+a)*r,h,sn(c+a)*r];l.tube(b,[q(-A,p-.012,y),q(-A,p+.035,y+.004),q(-A*.8,p+.075,y+.012),q(0,p+.09,y+.014),q(A*.8,p+.075,y+.012),q(A,p+.035,y+.004),q(A,p-.012,y)],.014,36,12);for(const s of[-1,1])platine(c+s*A,y,.03,.009)}
 /* robinets à la manière romaine : platine, tuyau presque droit qui penche, boisseau debout traversé par une clé à tête carrée, bec ouvert */
 for(let i=0;i<robinets;i++){const a=(i+.5)*2*PI/robinets,y=.8,p=paroi(y),q=(r,h)=>[cs(a)*(p+r),h,sn(a)*(p+r)],k=(r,h)=>q(r,y-r*.22+h);platine(a,y,.026,.008);
  l.barre(b,k(-.02,0),k(.095,0),.0125,16,.0105);l.barre(b,k(.088,0),k(.1,0),.0145,16);l.barre(M.noir(),k(.0995,0),k(.1004,0),.0085,16);
  l.barre(b,q(.05,y-.033),q(.05,y+.012),.0155,18,.019);l.barre(b,q(.05,y+.011),q(.05,y+.017),.0215,18);l.barre(b,q(.05,y-.038),q(.05,y-.033),.011,14);l.pose(b,new T.BoxGeometry(.017,.024,.017),[q(.05,0)[0],y+.028,q(.05,0)[2],0,-a,0],.05,.024)}
 l.eau(R*.945,0,.975,0,{gouttes:robinets?.25:.12,vent:.8,abs:[3.4,1.25,1.05],dif:[.03,.075,.085],reseau:.7})}

export function mer(l){const b=M.bronze(),R=5*C,H=5*C,y=1.5;l.pilier(2.7,3,0,0,0);
 l.tour(b,[[0,y],[.7,y+.02],[1.4,y+.18],[1.92,y+.66],[2.12,y+1.25],[2.15,y+1.8],[2.17,y+2],[R+.02,y+H-.12],[R+.12,y+H-.02],[R+.13,y+H],[R+.09,y+H+.012],[R-.02,y+H-.05],[2.1,y+1.97],[2.075,y+1.8],[2.045,y+1.25],[1.85,y+.71],[1.35,y+.25],[0,y+.08]],0,0,0,144,(a,h)=>h>y+H-.2?1+.02*cs(a*48)*pente(y+H-.2,y+H,h):1);
 l.eau(2.13,0,y+H-.2,0,{vent:1.3,abs:[.46,.21,.18],dif:[.016,.042,.052],reseau:.7});l.tour(b,[[1.0,0],[1.03,.05],[.96,.12],[.8,.2],[.66,.35],[.6,.8],[.7,1.25],[.95,y+.08]],0,0,0,60,(a,h)=>h>.2?1+.03*cs(a*20):1);
 /* bord en pétales de lis */const np=Q.g<.7?36:72;for(let i=0;i<np;i++){const a=i*2*PI/np,g=new T.SphereGeometry(.5,seg(12,6),seg(9,4));l.pose(b,g,[cs(a)*(R+.05),y+H-.1,sn(a)*(R+.05),0,-a,.36,.03,.27,2.05*PI*R/np*.5*.98],.3,.3)}
 for(const[yy,q]of[[y+H-.27,.014],[y+1.62,.016],[y+1.98,.012]])l.tore(b,2.165+(yy>y+2?.02:0),q,0,yy,0,PI/2,0,0,PI*2,160);
 /* deux rangs de coloquintes, avec leur calice */const nc=Q.g<.7?75:150;for(let j=0;j<2;j++)for(let i=0;i<nc;i++){const a=(i+j*.5)*2*PI/nc,q=2.172;l.pose(b,new T.SphereGeometry(.036,seg(12,6),seg(9,4)),[cs(a)*q,y+1.86-j*.125,sn(a)*q,0,0,0,1,1.18,1],.2,.2);if(Q.g>.7)l.pose(b,new T.SphereGeometry(.012,6,5),[cs(a)*(q+.008),y+1.91-j*.125,sn(a)*(q+.008)],.1,.1)}
 for(let q=0;q<4;q++)for(let i=-1;i<2;i++){const a=q*PI/2+i*.44;l.dans([cs(a)*1.62,0,sn(a)*1.62,0,PI/2-a,0,1.03],()=>l.seme(b,'boeuf',[]))}}

/* grenade avec sa couronne */
const grenade=(l,b,x,y,z,r)=>{l.boule(b,r,x,y,z,1,1.08,1,14);if(Q.g>.7)l.tour(b,[[r*.5,-r*.9],[r*.3,-r*1.15],[r*.5,-r*1.5],[0,-r*1.2]],x,y,z,12,(a,h)=>h<-r*1.2?1+.25*cs(a*6):1,1)};
export function colonne(l){const b=M.bronze(),r=12*C/PI/2,h=18*C,k=5*C;l.pilier(r*1.35,h,0,0,0);
 l.tour(b,[[r*1.42,0],[r*1.44,.04],[r*1.44,.14],[r*1.4,.17],[r*1.3,.18],[r*1.36,.24],[r*1.36,.3],[r*1.24,.35],[r*1.1,.37],[r*1.15,.42],[r*1.13,.47],[r*1.02,.5],[r,.6],[r*.985,h*.5],[r*.965,h-.35],[r*.98,h-.3],[r*1.08,h-.27],[r*1.08,h-.22],[r*.98,h-.19],[r*.98,h-.1],[r*1.12,h-.06],[r*1.12,h]],0,0,0,72,(a,y)=>y>.6&&y<h-.36?1+.012*cs(a*24):1);
 l.tour(b,[[r*1.05,h],[r*1.2,h+.12],[r*1.33,h+.35],[r*1.37,h+.55],[r*1.31,h+.76],[r*1.13,h+.94],[r*1.04,h+1.0],[r*1.1,h+1.05],[r*1.1,h+1.1],[r*1.02,h+1.14],[r*1.05,h+1.35],[r*1.2,h+1.7],[r*1.5,h+2.05],[r*1.78,h+k-.03],[r*1.8,h+k],[r*1.7,h+k+.01],[r*1.3,h+k-.1],[0,h+k-.2]],0,0,0,96,(a,y)=>y>h+1.2?1+.035*Math.abs(cs(a*4))*pente(h+1.2,h+k,y):1);
 /* fleur de lis : deux rangs de pétales nervurés, pointes recourbées */for(let q=0;q<2;q++)for(let i=0;i<8;i++){const a=(i+q*.5)*PI/4,n=seg(18,8),m=seg(10,5),P=[],U=[],I=[];for(let u=0;u<=n;u++)for(let v=0;v<=m;v++){const t=u/n,s=v/m*2-1,w=(q?.26:.31)*Math.pow(sn(PI*Math.min(1,.16+t*.84)),.7),R=r*(1.09+(q?.34:.5)*t*t+.3*pente(.72,1,t))+.03-(s*s)*.05*(1-t)+.012*Math.exp(-s*s*40),y=h+1.17+(q?.82:.98)*t-.17*pente(.8,1,t)**1.5;P.push(cs(a+s*w/R*1)*R,y,sn(a+s*w/R*1)*R);U.push(s*w,t)}for(let u=0;u<n;u++)for(let v=0;v<m;v++){const A=u*(m+1)+v;I.push(A,A+m+1,A+1,A+1,A+m+1,A+m+2)}const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();l.pose(b,g,[])}
 /* filet et cent grenades en deux rangs */const nf=Q.g<.7?14:28;for(let i=0;i<nf;i++)for(const s of[-1,1]){const P=[];for(let q=0;q<=12;q++){const t=q/12,a=i*2*PI/nf+s*t*.9,R=r*(1.2+.165*sn(Math.min(1,t*.96+.1)*PI))+.012+(q%2?.006*s:0);P.push([cs(a)*R,h+.14+t*.66,sn(a)*R])}l.tube(b,P,.0105,24,6)}
 const ng=Q.g<.7?28:50;for(let j=0;j<2;j++)for(let i=0;i<ng;i++){const a=(i+j*.5)*2*PI/ng,R=r*(j?1.3:1.17)+.055;grenade(l,b,cs(a)*R,h+(j?.8:.97)-.01*(i%2),sn(a)*R,.044)}for(const y of[h+.13,h+.86])l.tore(b,r*(y<h+.5?1.2:1.24)+.01,.016,0,y,0,PI/2,0,0,PI*2,90)}

/* base roulante et son bassin : 4 × 4 × 3 coudées, roues d'une coudée et demie ; panneaux gravés */
export function base(l){const b=M.bronze(),w=4*C,h=3*C,R=.75*C;l.dur(()=>l.obstacle(w,2.1,w));
 for(let i=0;i<4;i++)l.dans([0,0,0,0,i*PI/2,0],()=>{l.pose(M.bronzeP(),new T.PlaneGeometry(w-.36,.66),[0,.78,w/2-.13],w-.36,.66);for(const[y,q]of[[.36,.09],[h-.17,.1]]){l.boite(b,w-.1,q,.1,0,y,w/2-.12,0,false,.014,1);l.boite(b,w-.06,.025,.13,0,y+q*.4,w/2-.12,0,false,.008,1)}for(const x of[-1,0,1])l.boite(b,.07,.72,.05,x*(w/2-.2),.44,w/2-.115,0,true,.01,1);for(const s of[-1,1])for(let q=0;q<3;q++)l.tore(b,.055,.011,s*(.2+q*.17),.42,w/2-.055,0,0,0,PI*2,20)});
 for(const s of[-1,1])for(const k of[-1,1]){l.tour(b,[[.055,.16],[.07,.2],[.05,.24],[.05,h-.2],[.075,h-.12],[.05,h-.06],[.03,h],[.045,h+.05],[0,h+.09]],s*(w/2-.1),0,k*(w/2-.1),22);
  l.dans([s*w*.28,R,k*(w/2+.02)],()=>{l.tore(b,R-.032,.03,0,0,0,0,0,0,PI*2,60);l.tore(b,R-.075,.01,0,0,0,0,0,0,PI*2,48);l.dans([0,0,0,PI/2],()=>l.tour(b,[[.0,-.075],[.03,-.07],[.05,-.045],[.075,-.03],[.075,.03],[.05,.045],[.03,.07],[0,.075]],0,0,0,26));for(let i=0;i<8;i++){const a=i*PI/4;l.dans([0,0,0,0,0,a],()=>l.tour(b,[[.017,.06],[.022,.09],[.013,.12],[.018,R*.55],[.013,R-.1],[.022,R-.06]],0,0,0,12))}})}
 for(const k of[-1,1])l.barre(b,[k*w*.28,R,-w/2-.07],[k*w*.28,R,w/2+.07],.028,14);
 l.tour(b,[[w/2-.12,h-.06],[.7,h-.03],[.52,h+.03],[.42,h+.12],[.4,h+.17],[.47,h+.2],[.47,h+.23],[.42,h+.25],[.6,h+.34],[.8,h+.52],[2*C-.03,h+.72],[2*C+.04,h+.8],[2*C+.04,h+.83],[2*C-.02,h+.83],[2*C-.06,h+.76],[.76,h+.56],[.5,h+.42],[0,h+.36]],0,0,0,80,(a,y)=>y>h+.3&&y<h+.74?1+.016*cs(a*28):1);for(let i=0;i<(Q.g<.7?24:60);i++){const a=i*2*PI/(Q.g<.7?24:60);l.boule(b,.014,cs(a)*(2*C+.035),h+.795,sn(a)*(2*C+.035),1,1,1,8)}
 l.eau(2*C-.055,0,h+.765,0,{abs:[3.4,1.25,1.05],dif:[.03,.075,.085],reseau:.7})}
/* jarre à deux anses, en terre cuite */
export function jarre(l,x,y,z,h=.75,g=1){const r=alea(g*13+1),k=.85+.3*r(),s=h/.75;l.dans([x,y,z,0,r()*6,0,s],()=>{l.tour(M.argile(),[[.04,0],[.1,.02],[.17,.12],[.215,.27],[.21,.4],[.15,.52],[.082,.58],[.072,.64],[.088,.69],[.105,.72],[.1,.75],[.082,.745],[.065,.68],[.06,.6],[0,.5]],0,0,0,40,(a,y)=>1+.008*sn(y*190)+.01*sn(a*2+g),3);for(const q of[-1,1])l.tube(M.argile(),[[q*.075,.64,0],[q*.15,.66,0],[q*.2,.6,0],[q*.19,.48,0],[q*.17,.45,0]],.017,20,9)});if(h>.4)l.pilier(.22*s,h,x,y,z)}
export{bois};
