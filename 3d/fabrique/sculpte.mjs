/* Sculpture du visage : déplace les sommets du corps droit (mètres, taille 1,72 m, z vers l'avant), là où les curseurs de MakeHuman ne suffisent pas.
   volumes() agit sur la maille d'origine, fin() sur la maille lissée. Repères lus sur le visage en argile : yeux y 1,608, base du nez 1,560, bouche 1,534. */
import{normalesQ}from'./corps.mjs';
const H=Math.hypot,s01=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
/* touche douce : centre (x, y), rayons, déplacement (de côté vers l'extérieur, haut, avant) en mm */
const T=(x,y,rx,ry,dx,dy,dz,rot=0)=>({x,y,rx,ry,d:[dx/1e3,dy/1e3,dz/1e3],c:Math.cos(rot),s:Math.sin(rot)});
const VOLUMES=[
 /* arcade : la marche au-dessus de l'œil devient une pente, l'os ressort au-dessus */T(.029,1.6185,.017,.0042,0,-.6,2.6),T(.030,1.6285,.018,.0055,0,0,1.6,-.12),T(.046,1.618,.008,.008,.6,-.8,1.6),T(0,1.624,.010,.007,0,0,1.2),T(0,1.607,.007,.006,0,0,-.3),
 /* front : bosses, tempes creusées */T(.026,1.668,.018,.015,0,0,1.6),T(0,1.648,.030,.007,0,0,-1.1),T(.063,1.650,.016,.032,-3.8,0,-1.5),
 /* pommettes, joues */T(.043,1.588,.013,.009,1.2,0,2.6,-.35),T(.046,1.556,.014,.014,-1.4,0,-1.4),T(.022,1.590,.008,.008,0,0,-1.2),T(.029,1.560,.008,.012,0,0,1.6),
 /* nez : arête plus étroite, bosse, bout rond, ailes */T(.0100,1.588,.0055,.016,-2.1,0,-.8),T(0,1.5960,.0055,.0085,0,0,2.7),T(0,1.5665,.0062,.0058,0,.3,1.0),T(.0085,1.5665,.0035,.005,-.5,0,-.6),T(.0168,1.5665,.0042,.0055,1.1,-.3,1.3),
 /* bouche fermée, lèvre du bas pleine, léger sourire */T(0,1.5325,.020,.0042,0,1.1,1.5),T(0,1.5240,.022,.0040,0,2.3,.7),T(0,1.5405,.016,.0038,0,-2.7,-.6),T(.0145,1.5385,.0085,.0032,0,-2.0,.4),T(.0265,1.5345,.009,.008,1.6,3.0,-1.4),T(.036,1.548,.010,.010,0,1.0,2.0),T(0,1.518,.022,.0060,0,.6,.2),T(0,1.505,.014,.010,0,0,.6),T(0,1.492,.022,.009,0,-2.2,.4),T(0,1.5575,.009,.0042,0,.3,-1.6),
 /* mâchoire */T(.050,1.518,.016,.018,.6,-.6,.4),T(.022,1.495,.013,.011,.9,.2,1.2),T(0,1.535,.026,.011,0,0,-1.5),/* arcade plus lourde et plus basse, comme sur la capture */T(.028,1.6225,.020,.005,0,-.5,.8),T(0,1.578,.007,.010,0,-1.2,.3),T(0,1.5625,.008,.0045,0,-1.6,0),/* œil : le creux sous l'arcade se remplit, le pli descend près des cils, l'ouverture grandit */T(.030,1.6175,.019,.0034,0,.3,1.5),T(.031,1.6225,.018,.0035,0,-.3,.8),T(.029,1.6115,.012,.0017,0,.8,.1),T(.029,1.6028,.012,.0017,0,-.8,.1),T(.029,1.5965,.015,.0040,0,0,2.9),
 /* la peau sous le sourcil retombe sur la paupière, surtout vers l'extérieur */T(.0445,1.6120,.007,.0040,0,-.5,.6),/* l'arcade ressort au-dessus d'un creux, le pli reste près des cils */T(.030,1.6225,.020,.0035,0,.6,1.3),T(.028,1.6172,.014,.0022,0,0,-.6),T(.0135,1.6140,.0055,.0070,0,0,-1.9),/* poche qui descend plus bas */T(.030,1.5925,.014,.0050,0,0,1.3),T(.030,1.5850,.016,.0035,0,0,-1.0),
 /* bouche moins avancée, creux sous la lèvre */T(0,1.534,.024,.011,0,0,-1.9),T(.008,1.533,.011,.006,0,0,-1.1),T(0,1.5150,.016,.0045,0,0,-.9),
 /* angle et bord de la mâchoire */T(.056,1.524,.012,.014,1.1,-.6,.4),T(.040,1.503,.014,.007,1.4,-1.2,1.0),T(.044,1.541,.012,.012,-1.2,0,-1.0),
 /* planche en argile : bouche presque droite, lèvres plus minces, celle du bas plus avancée */T(0,1.5345,.019,.0050,0,1.9,.4),T(0,1.5275,.021,.0050,0,2.0,1.2),T(0,1.5310,.017,.0050,0,0,1.4),T(.0275,1.5370,.0050,.0050,0,-.9,-1.3),T(.0150,1.5355,.0070,.0045,0,1.2,0),
 /* creux sous la lèvre, menton rond et plus court */T(0,1.5205,.019,.0045,0,0,-1.6),T(0,1.5080,.015,.0090,0,.6,1.6),T(0,1.4960,.024,.011,0,2.4,.6),
 /* joue creusée sous la pommette, bourrelet le long du pli du sourire */T(.053,1.562,.009,.013,-1.0,0,-1.0,-.4),T(.034,1.562,.0075,.013,.3,0,1.5,-.35)];
export function volumes(P,k=1,o={}){const L=JEUX[o.nom||'homme'].v;for(let i=0;i<13380*3;i+=3){const x=P[i]/k,y=P[i+1]/k,z=P[i+2]/k;if(y<1.46||z<.03)continue;const sg=x<0?-1:1,w=s01(.03,.07,z);let a=0,b=0,c=0;for(const t of L)for(const m of t.x?[1,-1]:[1]){const u=m*Math.abs(x)-t.x,v=y-t.y,p=(u*t.c+v*t.s)/t.rx,q=(v*t.c-u*t.s)/t.ry,g=Math.exp(-(p*p+q*q))*w;if(g<1e-3)continue;a+=t.d[0]*g*m;b+=t.d[1]*g;c+=t.d[2]*g}P[i]+=a*sg*k;P[i+1]+=b*k;P[i+2]+=c*k}
 if(o.F)ferme(P,k,o.F)}
/* lèvres : la face du haut descend et celle du bas monte jusqu'à se toucher */
function ferme(P,k,F){const N=new Float32Array(P.length);for(const{g,v}of F){if(g!=='body'||v.length!==4)continue;const[a,b,c,d]=v.map(i=>i*3),e=[0,1,2].map(j=>P[c+j]-P[a+j]),f=[0,1,2].map(j=>P[d+j]-P[b+j]),n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];for(const i of[a,b,c,d])for(let j=0;j<3;j++)N[i+j]+=n[j]}for(let i=0;i<13380*3;i+=3){const x=Math.abs(P[i]/k),y=P[i+1]/k,z=P[i+2]/k;if(x>.028||y<1.528||y>1.546||z<.138)continue;const ny=N[i+1]/(H(N[i],N[i+1],N[i+2])||1),w=s01(.028,.020,x);if(ny<-.25)P[i+1]-=.0014*Math.min(1,-ny*1.4)*w*k;else if(ny>.35){P[i+1]+=.0009*ny*w*k}}}
/* trait : ligne brisée, profondeur (creux négatif) et demi-largeur en mm, atténué aux bouts */
/* les points donnés sont reliés par une courbe, pas par des segments droits */
const courbe=p=>{if(p.length<3)return p;const r=[],g=i=>p[Math.max(0,Math.min(p.length-1,i))];for(let i=0;i<p.length-1;i++)for(let k=0;k<5;k++){const t=k/5,[a,b,c,d]=[g(i-1),g(i),g(i+1),g(i+2)];r.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)))}r.push(p.at(-1));return r};
const S=(pts,d,l,o={})=>({p:courbe(pts),d:d/1e3,l:l/1e3,...o});
const TRAITS=[
 /* pli de la paupière */S([[.0165,1.6070],[.0205,1.6108],[.0285,1.6133],[.0370,1.6120],[.0450,1.6080],[.0530,1.6045]],-.75,.9),S([[.0185,1.6130],[.0285,1.6168],[.0385,1.6150],[.0475,1.6105]],.6,1.5),/* dessous de l'arcade */S([[.0130,1.6170],[.0200,1.6200],[.0300,1.6212],[.0410,1.6190],[.0500,1.6140]],-.55,1.8),
 /* sous l'œil : poche large et pli long, comme sur la planche */S([[.0160,1.5985],[.0215,1.5910],[.0300,1.5870],[.0390,1.5880],[.0460,1.5930]],-.75,1.7),S([[.022,1.601],[.029,1.5992],[.038,1.6015]],.6,1.6),
 /* pattes d'oie */S([[.0475,1.6095],[.056,1.6130]],-.35,1.0),S([[.048,1.6065],[.057,1.6065]],-.4,1.0),S([[.047,1.603],[.055,1.5985]],-.35,1.0),
 /* pli du sourire et bourrelet de la joue */S([[.0180,1.5760],[.0215,1.5680],[.0265,1.5610],[.0325,1.5515],[.0355,1.5420],[.0350,1.5320],[.0320,1.5250]],-1.5,1.6),S([[.0235,1.5745],[.0300,1.5640],[.0370,1.5520],[.0395,1.5400]],1.1,3.6),
 /* contour des ailes du nez */S([[.0108,1.5715],[.0135,1.5752],[.0172,1.5748],[.0195,1.5700],[.0195,1.5630]],-.95,1.7),
 /* gouttière sous le nez */S([[0,1.5560],[0,1.5455]],-.6,2.0),S([[.0040,1.5560],[.0046,1.5450]],.35,1.5),
 /* contour des lèvres */S([[0,1.5412],[.0055,1.5424],[.014,1.5405],[.0255,1.5375]],.25,.9),S([[0,1.5290],[.010,1.5298],[.019,1.5335]],-.35,1.6),
  /* pli de la joue */S([[.0435,1.5600],[.0465,1.5450],[.0445,1.5280],[.0385,1.5140]],-.85,2.3),
 /* front : rides, et plis entre les sourcils */S([[0,1.6425],[.018,1.6440],[.036,1.6430]],-.35,.9,{r:1}),S([[0,1.6525],[.020,1.6545],[.040,1.6525]],-.42,1.0,{r:2}),S([[0,1.6630],[.018,1.6645],[.036,1.6620]],-.35,1.0,{r:3}),S([[.0070,1.6170],[.0052,1.6250],[.0060,1.6340]],-.75,1.3),
 /* racine du nez */S([[0,1.6150],[.0045,1.6146],[.0085,1.6130]],-.6,1.3)];
export function fin(m,k=1,nom='homme'){const L=JEUX[nom].t;const N=normalesQ(m.P,m.Q),n=m.P.length/3,Q=L.map(t=>{let a=9,b=-9,c=9,d=-9;for(const[x,y]of t.p){a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,y);d=Math.max(d,y)}const e=t.l*3;return[a-e,b+e,c-e,d+e]});for(let i=0;i<n;i++){const x0=m.P[i*3]/k,x=Math.abs(x0),y=m.P[i*3+1]/k,z=m.P[i*3+2]/k;if(y<1.5||y>1.7||z<.05||N[i*3+2]<.05)continue;let h=0;L.forEach((t,j)=>{const b=Q[j];if(x<b[0]||x>b[1]||y<b[2]||y>b[3])return;const yy=t.r?y+.0010*Math.sin(x0*150+t.r*2)+.0005*Math.sin(x0*410+t.r):y;let D=9,U=0,s=0,to=0;const l=t.p.map((p,q)=>q?H(p[0]-t.p[q-1][0],p[1]-t.p[q-1][1]):0),LT=l.reduce((a,b)=>a+b,0);for(let q=1;q<t.p.length;q++){const[a,b]=t.p[q-1],[c,d]=t.p[q],e=c-a,f=d-b,u=Math.max(0,Math.min(1,((x-a)*e+(yy-b)*f)/(e*e+f*f))),r=H(x-a-e*u,yy-b-f*u);if(r<D){D=r;U=(to+u*l[q])/LT}to+=l[q]}const bord=t.p[0][0]===0?1:s01(-.05,.22,U);h+=t.d*Math.exp(-((D/t.l)**2))*bord*s01(1.05,.72,U)});h*=s01(.05,.45,N[i*3+2]);if(h)for(let c=0;c<3;c++)m.P[i*3+c]+=N[i*3+c]*h*k}}
export const sculpte=(P,b,nom)=>volumes(P,1,{F:b.F,nom});
/* ---------- les femmes : mesures lues sur leurs planches (yeux y 1,603 et 1,606, bouche 1,537 et 1,539) ---------- */
const DAMES=[
 /* nez : arête fine, bout avancé, ailes rondes */T(.0095,1.590,.0055,.015,-1.3,0,-.7),T(0,1.588,.0055,.014,0,0,.8),T(0,1.5735,.0075,.0065,0,.2,1.5),T(.0095,1.5715,.0035,.0055,-.5,0,-.7),T(.0165,1.5665,.0045,.0055,.9,-.5,1.3),T(.0185,1.5745,.004,.005,-.6,0,-.7),
 /* lèvres fermées, coins plus bas et plus larges */T(.0255,1.5395,.0075,.0050,2.2,-1.9,-.5),T(0,1.5400,.017,.0030,0,-1.0,0),T(0,1.5345,.018,.0035,0,1.0,0),T(.0205,1.5280,.0070,.0050,0,1.0,-1.2),
 /* angle de la mâchoire, joue */T(.056,1.530,.012,.016,1.2,-1.6,.5),T(.042,1.507,.014,.008,.2,-.7,.4),T(.044,1.545,.013,.012,-.9,0,-.6),
 /* creux entre l'œil et le nez, os sous le sourcil */T(.0155,1.608,.0055,.007,0,0,-1.3),T(.034,1.6175,.018,.0040,0,0,1.0)];
const FEMME=[...DAMES,T(0,1.5455,.019,.0065,0,0,-1.7),T(0,1.556,.008,.004,0,.6,-1.5),T(0,1.529,.018,.007,0,0,-.7),T(0,1.500,.020,.009,0,-1.3,.5)];
const MURE=[...DAMES,T(0,1.5460,.021,.0070,0,.2,-3.0),T(0,1.557,.009,.005,0,.4,-2.2),T(0,1.529,.020,.007,0,.8,-1.7),T(0,1.5265,.020,.0040,0,1.8,0),T(.0265,1.538,.007,.007,0,-.7,-.8),
 /* joues qui tombent un peu, poches, tempes */T(.034,1.562,.010,.012,.4,0,1.5),T(.040,1.527,.010,.012,.8,-.6,1.0),T(.030,1.5935,.014,.0045,0,0,1.0),T(.030,1.5855,.016,.0035,0,0,-.8),T(.062,1.640,.014,.024,-1.6,0,-.6),T(.050,1.590,.010,.010,.8,0,.6)];
const PAUPIERE=(d,p=1)=>[S([[.0165,1.5995+d],[.0205,1.6054+d],[.0265,1.6092+d],[.0335,1.6100+d],[.0410,1.6078+d],[.0490,1.6030+d]],-1.0*p,.9),S([[.0190,1.6095+d],[.0270,1.6140+d],[.0345,1.6148+d],[.0430,1.6120+d],[.0505,1.6060+d]],.5*p,1.8)],
 AILES=[S([[.0165,1.5775],[.0188,1.5735],[.0198,1.5680],[.0194,1.5625],[.0165,1.5595]],-1.0,1.4),S([[0,1.5580],[0,1.5470]],-.55,2.0),S([[.0042,1.5575],[.0050,1.5465]],.35,1.4)],
 LEVRES=[S([[0,1.5445],[.0050,1.5462],[.013,1.5445],[.0245,1.5390]],.16,.9),S([[0,1.5255],[.010,1.5268],[.019,1.5315]],-.35,1.8)];
const TFEMME=[...PAUPIERE(0),...AILES,...LEVRES,S([[.0180,1.5955],[.0250,1.5925],[.0330,1.5920],[.0420,1.5955]],-.3,1.6)];
const TMURE=[...PAUPIERE(.0025,1.1),...AILES,...LEVRES,
 /* poche et pli sous l'œil */S([[.0165,1.5970],[.0215,1.5905],[.0290,1.5865],[.0380,1.5862],[.0450,1.5895]],-.6,1.7),S([[.0185,1.5985],[.0250,1.5950],[.0340,1.5945],[.0425,1.5985]],-.3,1.2),
 /* pattes d'oie */S([[.0480,1.6050],[.0570,1.6035]],-.45,.9),S([[.0480,1.6015],[.0560,1.5985]],-.3,.9),S([[.0490,1.6085],[.0575,1.6090]],-.25,.9),
 /* plis du sourire, puis second pli de la joue */S([[.0180,1.5745],[.0225,1.5640],[.0285,1.5545],[.0325,1.5460],[.0335,1.5370],[.0315,1.5290]],-1.0,1.7),S([[.0245,1.5720],[.0310,1.5590],[.0370,1.5480]],.8,4.2),S([[.0400,1.5520],[.0415,1.5380],[.0385,1.5220]],-.45,2.0),
 /* coin de la bouche, entre les sourcils, front */S([[.0265,1.5375],[.0290,1.5325],[.0285,1.5270]],-.4,1.5),S([[.0045,1.6195],[.0042,1.6270],[.0055,1.6330]],-.4,1.1),S([[0,1.6500],[.018,1.6515],[.034,1.6500]],-.16,1.0,{r:2})];
const SVIV=[1.6244,.0041,.0040,.0036];
/* v : volumes, t : traits, s : sourcil (hauteur au départ, arc, pente, demi-épaisseur) */
const JEUX=new Proxy({homme:{v:VOLUMES,t:TRAITS,s:[1.6185,.0048,.0012,.0040]},femme:{v:FEMME,t:TFEMME,s:[1.6156,.0052,.0014,.0017]},porteuse:{v:MURE,t:TMURE,s:[1.6172,.0046,.0022,.0016]}},/* têtes venues de l'outil : tout est dans leur fichier d'écarts */{get:(J,n)=>J[n]||J.homme&&{v:[],t:[],s:SVIV}});
/* sourcils posés sur l'arcade : milieu et demi-épaisseur selon l'écart au nez (repères du corps droit) */
export const SOURCIL2=(X,nom)=>{const[y,a,c,e]=JEUX[nom].s,t=Math.max(0,Math.min(1,(X-.0105)/.043));return[y+a*Math.sin(Math.pow(t,1.15)*2.75)-c*t,e*Math.pow(1-t,.5)*(.7+.6*Math.min(1,t*4))+.0007]};
export function sourcil2(x,y,z,nom){const X=Math.abs(x);if(X<.0095||X>.0545||z<.07)return 0;const[c,e]=SOURCIL2(X,nom);/* femmes : la queue s'éclaircit et s'arrête plus tôt */if(nom==='femme'||nom==='porteuse')return s01(e*1.35,e*.3,Math.abs(y-c))*s01(.0095,.018,X)*(1-.75*s01(.036,.050,X))*s01(.0525,.048,X);return s01(e*1.3,e*.4,Math.abs(y-c))*s01(.0095,.015,X)}
