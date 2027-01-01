import{TABLE,LIRE}from'./poils.js?v=e2a9783e';
/* Mouvements simples des personnages, calculés sommet par sommet par la carte graphique. p en mètres depuis les pieds, z vers l'avant. */
/* vie : phase, tête (droite-gauche), pas (plus huit tours pour qui porte un bâton), allure (0 arrêté, 1 en marche, de 0 à -1 : arrêté et qui parle avec la main) */
export const PNJ_GLSL={decl:`attribute vec4 vie;float gTi=0.,gRi=0.,gJa=0.;/* gJa : 1 sur la peau, jambes nues comprises *//* 1 sur la tunique, le manteau et le voile : jamais pris pour un pied */
/* Marche. Une foulée (deux pas) fait 1,08 m sur un corps de 1,72 m : foule.js avance la phase d'autant, si bien qu'un pied posé recule sous le corps exactement à la vitesse où le corps avance, donc ne glisse pas.
   u : phase d'une jambe, 0 quand le talon touche, appui jusqu'à .62, puis le pied passe devant. Rend la cheville A, le genou K (z, y), l'angle du pied (> 0 : talon levé), son avance et sa levée. Appui 62 %, talon levé dès 36 % : Perry, Gait Analysis, 1992. Genou placé par les deux longueurs de la jambe (loi des cosinus). */
const vec2 cH=vec2(0.,.90),cK=vec2(.035,.50),cA=vec2(.015,.068);
vec2 tz(vec2 v,float a){float c=cos(a),s=sin(a);return vec2(v.x*c+v.y*s,v.y*c-v.x*s);}
vec2 pied(vec2 q,float th,float bz,float le){vec2 b=vec2(.12,0.),h=vec2(-.035,0.);if(th>0.)q=b+tz(q-b,th*(1.-smoothstep(.10,.15,q.x)));else q=h+tz(q-h,th);return q+vec2(bz,le);}
void jambe(float u,vec2 H,out vec2 K,out vec2 A,out float th,out float bz,out float le){
 if(u<.62){bz=1.08*(.30-u);le=0.;th=-.28*(1.-smoothstep(0.,.10,u))+.75*smoothstep(.36,.62,u);}
 else{float w=(u-.62)/.38,w2=w*w,w3=w2*w;bz=(2.*w3-3.*w2+1.)*-.3456+(3.*w2-2.*w3)*.324-.4104*(2.*w3-3.*w2+w);le=.045*sin(3.1416*w);th=.75*(1.-smoothstep(0.,.6,w))-.28*smoothstep(.55,1.,w);}
 A=pied(cA,th,bz,le);vec2 d=A-H;const float l1=.4015,l2=.4325;float D=min(length(d),l1+l2-.001),g=atan(d.x,-d.y)+acos(clamp((l1*l1+D*D-l2*l2)/(2.*l1*D),-1.,1.));K=H+l1*vec2(sin(g),-cos(g));}
/* place de la jambe à la hauteur y, moins sa place au repos. L'étoffe ne moule pas la jambe : devant (fr = 1) elle tombe du genou, derrière elle va droit de la hanche au talon ; et le côté que la jambe ne pousse pas ne suit qu'en partie */
float avance(float y,vec2 H,vec2 K,vec2 A,float fr){float z=y>K.y?mix(K.x,H.x,clamp((y-K.y)/(H.y-K.y),0.,1.)):mix(A.x,K.x,clamp((y-A.y)/(K.y-A.y),0.,1.));float zf=y<K.y?max(z,K.x-.22*(K.y-y)):z,zb=min(z,mix(A.x,H.x,clamp((y-A.y)/(H.y-A.y),0.,1.)));z=mix(zb,zf,fr)-(y>cK.y?mix(cK.x,cH.x,clamp((y-cK.y)/(cH.y-cK.y),0.,1.)):mix(cA.x,cK.x,clamp((y-cA.y)/(cK.y-cA.y),0.,1.)));return z*(z>0.?mix(.38,1.,fr):mix(1.,.38,fr));}
/* gBa : hauteur de la racine pour un poil de barbe (0 ailleurs). gCh : mèche de cheveux, gVo : voile */
float gBa=0.,gCh=0.,gVo=0.,gDy=0.;
/* part de la rotation de la tête que suit un point. Le visage entier, menton compris, tourne d'un bloc ; le cou se tord entre la mâchoire et les clavicules, sans entraîner les épaules ni la tunique. Le voile et les cheveux longs, posés sur les épaules, glissent dessus */
float poidsTete(vec3 p){float R=length(p.xz),y=p.y+.35*max(p.z-.03,0.),f=max(gVo,gCh);return mix(smoothstep(1.425,1.515,y)*mix(1.-smoothstep(.08,.12,length(p.xz+vec2(0.,.02))),1.,smoothstep(1.47,1.52,y)),smoothstep(mix(1.36,1.455,smoothstep(.085,.14,R)),mix(1.53,1.57,smoothstep(.085,.14,R)),p.y),f)*(1.-smoothstep(.21,.27,R));}
vec3 corps(vec3 p,inout vec3 n,float t){float ph=vie.x*6.2832;
 /* étendu sur le dos (vie.w=-2) : il respire et tourne un peu la tête sur le coussin, rien d'autre */if(vie.w<-1.5){float re=sin(t*1.25+ph),h=smoothstep(-.03,.08,p.z);p.z+=re*h*(.0065*smoothstep(1.,1.12,p.y)*(1.-smoothstep(1.2,1.32,p.y))+.0045*smoothstep(1.18,1.3,p.y)*(1.-smoothstep(1.38,1.47,p.y)));float g=vie.y*smoothstep(1.46,1.56,p.y)*smoothstep(-.02,.05,p.z)*(1.-smoothstep(.13,.2,abs(p.x)));mat2 M=mat2(cos(g),-sin(g),sin(g),cos(g));p.z-=.03;p.xz=M*p.xz;p.z+=.03;n.xz=M*n.xz;return p;}
 float a=max(vie.w,0.),pa=max(-vie.w,0.),cs=smoothstep(-.07,.07,p.x)*2.-1.,s1=sin(vie.z),c1=cos(vie.z);
 float bas=clamp(1.-p.y/.88,0.,1.),haut=smoothstep(.85,1.15,p.y),R=length(p.xz);
 /* tête, d'abord, autour du cou : la coiffe suit jusqu'aux épaules ; ce qui est tenu à bout de bras ne tourne pas avec elle */
 float w=poidsTete(p),g=vie.y*w;mat2 M=mat2(cos(g),-sin(g),sin(g),cos(g));p.z+=.012;p.xz=M*p.xz;p.z-=.012;n.xz=M*n.xz;/* le voile tourné se soulève un peu là où il passe sur l'épaule */p.y+=gVo*.022*min(1.,vie.y*vie.y)*smoothstep(1.34,1.42,p.y)*(1.-smoothstep(1.50,1.58,p.y));
 {float in1=w*(.035*sin(t*.23+ph*5.)+pa*.045*sin(t*2.6+ph)),ro=w*(.055*sin(t*.19+ph*7.)+.10*vie.y*.3);vec3 q=p;p.z+=in1*(q.y+gDy-1.5);p.y-=in1*q.z;p.x+=ro*(q.y+gDy-1.5);p.y-=ro*q.x;p.z+=w*.01*sin(t*.8+ph*2.);}
 /* respiration */
 float re=sin(t*1.5+ph);p.z+=.007*re*smoothstep(1.02,1.22,p.y)*(1.-smoothstep(1.4,1.5,p.y));p.y+=.004*re*haut;
 /* chacun se tient plus ou moins droit */p.z+=.030*fract(vie.x*17.3)*smoothstep(1.05,1.5,p.y);
 /* poids sur une jambe puis sur l'autre : hanche haute de ce côté, épaule basse, genou libre fléchi. Un bâton tenu loin du corps reste planté */
 {float s=sin(t*.16+ph*3.),k=(1.-a)*clamp(1.35*s/(.35+abs(s)),-1.,1.),co=1.-smoothstep(.27,.35,R)*(p.x<0.?1.:1.-smoothstep(1.25,1.45,p.y)),h=smoothstep(.0,.9,p.y);p.x+=co*k*(.044*h-.028*smoothstep(1.,1.45,p.y))+co*(1.-a)*.006*sin(t*.42+ph);
  p.y+=co*k*p.x*(.075*smoothstep(.7,.95,p.y)*(1.-smoothstep(1.05,1.22,p.y))-.105*smoothstep(1.05,1.35,p.y)*(1.-smoothstep(1.42,1.54,p.y)));
  float e=(p.y-.50)/.21;p.z+=co*abs(k)*.075*exp(-e*e)*smoothstep(-.01,.09,-sign(k)*p.x)*smoothstep(-.16,.05,p.z);
  float r=co*k*.07*(smoothstep(1.,1.3,p.y)-smoothstep(1.4,1.52,p.y));p.xz=mat2(cos(r),-sin(r),sin(r),cos(r))*p.xz;p.z+=(1.-a)*.005*sin(t*.61+ph)*smoothstep(.1,1.4,p.y)*co;}
 /* marche */
 if(a>.001){vec3 q=p;float co=fract(vie.z/6.2832-.25),ba=.008+.035*s1*s1,cd=p.x>0.?1.:-1.,th1,bz1,le1,th2,bz2,le2;vec2 K1,A1,K2,A2,H1=cH+vec2(.03*s1*cd,-ba),H2=cH+vec2(-.03*s1*cd,-ba);
  jambe(cd>0.?co:fract(co+.5),H1,K1,A1,th1,bz1,le1);jambe(cd>0.?fract(co+.5):co,H2,K2,A2,th2,bz2,le2);
  /* étoffe : poussée en avant par la jambe de devant, en arrière par celle de derrière */
  float y=p.y-ba*.6,fr=smoothstep(-.10,.11,p.z),d1=avance(y,H1,K1,A1,fr),d2=avance(y,H2,K2,A2,fr),mi=.5-.5*smoothstep(0.,.13,abs(p.x)),k=mix(d2<d1?.42:0.,d2>d1?.42:0.,fr),dz=mix(d1,d2,max(k,mi))*smoothstep(.98,.84,p.y);/* manteau, loin de la jambe : il se balance d'une pièce, sans marquer le genou */dz=mix(dz,.42*(A1.x-cA.x)*clamp(1.12-p.y/.85,0.,1.),smoothstep(.13,.27,abs(p.x)));
  vec3 e=p;e.z+=dz;e.y-=ba*(1.-smoothstep(.2,.0,p.y));e.x-=sign(p.x)*.05*smoothstep(0.,.1,abs(p.x))*clamp(1.-p.y/.9,0.,1.);e.z-=.03*smoothstep(-.04,-.18,p.z)*bas*smoothstep(.1,.3,p.y);
  /* jambe et pied nus, sous l'ourlet */float lx=abs(p.x)-(cd>0.?.128:.149),ha=.108-.42*max(p.z-.06,0.),ri=max((1.-smoothstep(.10,.17,p.y))*(1.-smoothstep(.058,.078,length(vec2(lx,p.z-.018)))),(1.-smoothstep(ha,ha+.014,p.y))*(1.-smoothstep(.066,.082,abs(lx+.012)))*smoothstep(-.085,-.07,p.z))*(1.-gTi);ri=max(ri,gJa*(1.-smoothstep(.45,.50,p.y)));if(ri>0.){vec2 v=p.zy;float sh=atan(A1.x-K1.x,K1.y-A1.y)-atan(cA.x-cK.x,cK.y-cA.y);vec2 S=A1+tz(v-cA,-sh),F=pied(v,th1,bz1,le1);float wf=1.-smoothstep(.055,.095,p.y);v=mix(S,F,wf);vec3 r=vec3(p.x-cd*(cd>0.?.068:.088)*(1.-p.y/.9),v.y,v.x);e=mix(e,r,ri);n.zy=mix(n.zy,tz(n.zy,mix(-sh,th1,wf)),ri*a);}
  p=mix(p,e,a);
  /* le poids passe sur la jambe posée ; la hanche de l'autre côté descend un peu */p.x-=a*.016*c1*smoothstep(.3,1.1,q.y);p.z+=a*.035*smoothstep(.8,1.5,q.y);p.y-=a*.022*c1*q.x*smoothstep(.75,.95,q.y)*(1.-smoothstep(1.1,1.3,q.y));
  float br=smoothstep(.17,.27,abs(q.x))*smoothstep(1.38,1.1,q.y)*smoothstep(.6,.85,q.y);p.z-=a*.065*s1*sign(q.x)*br;
  float r=a*.085*s1*(smoothstep(.95,1.25,q.y)-smoothstep(1.4,1.5,q.y));p.xz=mat2(cos(r),-sin(r),sin(r),cos(r))*p.xz;p.x+=a*.008*sin(vie.z*2.+q.y*7.)*bas*smoothstep(.17,.3,q.y);}
 return p;}
/* Bâton de l'ancien : le bois et la main qui le serre forment un seul bloc rigide, l'avant-bras fait la liaison avec le corps. bG : prise, bC : coude (écrits par humain.mjs).
   La main suit le corps ; le bout du bâton reste planté au sol, et en marche il avance avec le pied d'en face, comme un pied. Sa longueur ne change jamais : la main descend un peu quand il penche. */
const vec3 bG=vec3(-.232,1.210,.329),bC=vec3(-.322,1.177,.017);
float bloc(vec3 p){if(p.x>-.08||p.z<.02)return 0.;float w=(1.-gTi)*(1.-smoothstep(.042,.050,length(p.xz-bG.xz)));vec3 v=bC-bG;float l=length(v),s=dot(p-bG,v)/l,r=length(p-bG-clamp(s,-.09,l)*v/l);return max(w,(1.-smoothstep(.11,l*.95,s))*(1.-smoothstep(.075,.17,r)));}
/* RIGIDE : plaque du pectoral. Le buste penche et respire comme une étoffe ; la plaque prend la place et l'inclinaison moyenne de ce qui la porte, sans changer de forme */
const vec3 rO=vec3(0.,1.262,.172);
/* corps() est long et le compilateur de la carte graphique le recopie à chaque appel : huit appels demandaient 10 s au chargement. Une seule boucle, donc un seul exemplaire : le point lui-même, puis la prise du bâton ou les cinq points qui portent la plaque */
vec3 anime(vec3 p,inout vec3 n,float t){/* barbe : tout le poil suit la peau où il est planté, comme si sa pointe était à la hauteur de sa racine ; sinon la pointe resterait en arrière du visage */gDy=0.;if(gBa>0.){gDy=p.y-gBa;p.y=gBa;}bool ri=gRi>0.;float w=ri||vie.w<-1.5||vie.z<40.?0.:bloc(p);vec3 n0=n,c=p,m=p,x1=p,x2=p,y1=p,y2=p;int nb=ri?6:w>0.?2:1;
 for(int i=0;i<nb;i++){vec3 q=p,z=vec3(0.,0.,1.);if(i==0)z=n;else if(!ri)q=bG;else{q=rO;if(i==2)q.x+=.06;else if(i==3)q.x-=.06;else if(i==4)q.y+=.06;else if(i==5)q.y-=.06;}q=corps(q,z,t);if(i==0){c=q;n=z;}else if(i==1)m=q;else if(i==2)x1=q;else if(i==3)x2=q;else if(i==4)y1=q;else y2=q;}
 if(ri){vec3 X=normalize(x1-x2),Y=normalize(y1-y2),s=normalize(X+Y),d=normalize(X-Y);X=normalize(s+d);Y=normalize(s-d);mat3 M=mat3(X,Y,cross(X,Y));n=mix(n,M*n0,gRi);return mix(c,m+M*(p-rO),gRi);}if(w<=0.){c.y+=gDy;return c;}
 vec3 b=vec3(bG.x,0.,bG.z);float a=max(vie.w,0.);if(a>.001){/* planté devant, il est levé dès qu'il arrive à hauteur du corps, sinon il traverserait le manteau */float u=fract(vie.z/6.2832-.25),v=(u-.46)/.54,z=1.08*(.30-u),e=0.;if(v>0.){float q=v*v*(3.-2.*v);z=mix(-.1728,.324,q)-.5832*v*(1.-v)*(1.-2.*v);e=.06*sin(3.1416*v);}b.yz+=a*vec2(e,z+.05);}
 vec2 h=(m.xz-b.xz)/bG.y;float y=sqrt(max(1.-dot(h,h),.5));m.y=b.y+bG.y*y;vec3 k=vec3(h.y,0.,-h.x),v=p-bG;
 v=v*y+cross(k,v)+k*dot(k,v)/(1.+y);n=mix(n,n0*y+cross(k,n0)+k*dot(k,n0)/(1.+y),w);return mix(c,m+v,w);}`,
 corps:'{vec3 nq=objectNormal;transformed=anime(transformed,nq,uT);}',normale:'{vec3 pq=position;pq=anime(pq,objectNormal,uT);}'};
/* Bêtes. bete : hasard (>0), espèce (1 mouton, 2 bœuf, 3 poule, 4 colombe), envie de brouter, second hasard. Cotes de figures.mjs, en mètres depuis le sol, tête vers +z. */
export const BETE_GLSL={decl:`attribute vec4 bete;
void penche(inout vec3 p,inout vec3 n,vec2 o,float a){float c=cos(a),s=sin(a);vec2 q=p.yz-o;p.yz=o+vec2(q.x*c-q.y*s,q.x*s+q.y*c);n.yz=vec2(n.y*c-n.z*s,n.y*s+n.z*c);}
void vire(inout vec3 p,inout vec3 n,float z0,float a){float c=cos(a),s=sin(a);p.z-=z0;p.xz=vec2(p.x*c+p.z*s,p.z*c-p.x*s);p.z+=z0;n.xz=vec2(n.x*c+n.z*s,n.z*c-n.x*s);}
float bref(float t,float d){return smoothstep(0.,.1*d,t)*(1.-smoothstep(.7*d,d,t));}
/* regard d'oiseau : la tête saute d'une position à l'autre */float saute(float t,float g){float i=floor(t),f=smoothstep(0.,.11,t-i);return mix(fract(sin(i*12.99+g*78.2)*437.5),fract(sin((i+1.)*12.99+g*78.2)*437.5),f)-.5;}
vec3 animal(vec3 p,inout vec3 n,float t){float ph=bete.x*6.2832,e=bete.y;
 if(e<1.5){/* mouton : broute longuement, relève la tête, regarde. Le cou se courbe en arc sur 30 cm, compté depuis la nuque du garrot : la laine garde sa longueur, seul le dessous se replie. */
  float g=bete.z*smoothstep(-.15,.4,sin(t*.13+ph)+.4*sin(t*.057+ph*3.)),o=bref(fract(t*.19+bete.w),.05)+bref(fract(t*.13+bete.x),.04),l=1.-g;
  p.x*=1.+.022*sin(t*2.1+ph)*(1.-smoothstep(.2,.42,abs(p.z)))*smoothstep(.34,.5,p.y);
  p.y+=.02*o*sin(t*24.)*smoothstep(.07,.15,abs(p.x))*smoothstep(.70,.76,p.y)*smoothstep(.56,.60,p.z);p.x+=.03*sin(t*11.)*bref(fract(t*.09+bete.w),.16)*(1.-smoothstep(-.52,-.45,p.z))*(1.-smoothstep(.42,.56,p.y));
  vec2 A=vec2(.67,.20),d=vec2(.309,.951),u=vec2(.951,-.309),r=p.yz-A;float s=dot(r,d),h=dot(r,u),m=smoothstep(.36,.54,p.y+max(p.z-.3,0.)*.6)*smoothstep(0.,.05,s),q=smoothstep(.35,.47,s);
  /* tête, puis cou */float mache=g*.004*sin(t*7.+ph)+l*.003*sin(t*4.2+ph)*step(.2,sin(t*.21+ph));p.x+=q*mache*smoothstep(.70,.78,p.z);
  penche(p,n,vec2(.775,.60),q*(-.62*g+l*(.26+.10*sin(t*.4+ph))));r=p.yz-A;s=dot(r,d);h=dot(r,u);
  float a=1.62*g-l*(.42+.06*sin(t*.31+ph))+.04*g*sin(t*3.+ph),k=a/.30,c=clamp(s,0.,.30),f=k*c,y=sin(f),z=cos(f);if(abs(k)<.01)k=.01;f=k*c;y=sin(f);z=cos(f);
  float R=h;if(k>0.)R=max(h,-.86/k);/* le dessous du cou ne passe jamais au-delà du centre de courbure */
  vec2 b=A+min(s,0.)*d+(y/k)*d-((1.-z)/k)*u+R*(y*d+z*u)+max(s-.30,0.)*(1.+.22*g)*(z*d-y*u);p.yz=mix(p.yz,b,m);{float j=f*m,cj=cos(j),sj=sin(j);n.yz=vec2(n.y*cj-n.z*sj,n.y*sj+n.z*cj);}
  /* garrot plus bas quand la bête broute */p.y-=.035*g*smoothstep(.0,.30,p.z)*smoothstep(.05,.5,p.y);
  float e2=smoothstep(.12,.42,s)*m;vire(p,n,.26,e2*(l*.75*sin(t*.27+ph*2.)*smoothstep(.1,.5,abs(sin(t*.11+ph)))+g*.20*sin(t*.5+ph)));}
 else if(e<2.5){/* bœuf : rumine, balance la queue */
  float w=smoothstep(.5,1.05,p.z)*smoothstep(.8,1.12,p.y),g=bete.z*smoothstep(.1,.7,sin(t*.09+ph)),q=(1.-smoothstep(-.88,-.8,p.z))*(1.-smoothstep(.45,1.28,p.y));
  p.x*=1.+.014*sin(t*1.5+ph)*(1.-smoothstep(.4,.75,abs(p.z)))*smoothstep(.6,.85,p.y);p.x+=q*(.07*sin(t*.9+ph)+.30*sin(t*3.3)*bref(fract(t*.07+bete.w),.28));
  p.x+=.011*sin(t*4.4+ph)*smoothstep(1.2,1.36,p.z)*(1.-smoothstep(1.08,1.24,p.y));penche(p,n,vec2(1.15,.5),w*(.42*g+.05*sin(t*.5+ph)));vire(p,n,.5,w*.26*sin(t*.19+ph*2.));}
 else{/* oiseaux : la colombe est ramenée aux cotes de la poule */float k=e>3.5?1.93:1.;p*=k;float u=fract(t*.11+bete.w),pe=(e>3.5?.55:1.)*smoothstep(0.,.05,u)*(1.-smoothstep(.36,.42,u))*step(.3,fract(sin(floor(t*.11+bete.w)*7.7+bete.x*9.)*91.7)),c=.5+.5*sin(t*13.+ph);
  float co=smoothstep(.02,.10,p.z)*smoothstep(.22,.33,p.y),te=smoothstep(.03,.09,p.z)*smoothstep(.29,.36,p.y);vire(p,n,.11,te*(1.-min(1.,pe*1.4))*1.5*saute(t*.8+ph,bete.x));penche(p,n,vec2(.37,.14),te*(1.-pe)*.35*saute(t*.8+ph,bete.w));penche(p,n,vec2(.25,.07),co*pe*(1.15+.38*c));penche(p,n,vec2(.17,-.01),smoothstep(.11,.18,p.y+co*pe)*(.55*pe+.03*sin(t*.7+ph)));p/=k;}
 return p;}\n`,corps:'if(bete.x>0.){vec3 nq=objectNormal;transformed=animal(transformed,nq,uT);}',normale:'if(bete.x>0.){vec3 pq=position;pq=animal(pq,objectNormal,uT);}'};
/* même mouvement pour une matière qui dessine tout le lieu (calcul des creux) : les copies qui ne sont pas des personnages n'ont pas l'attribut vie, leur phase vaut 0 */
export function animeTout(m,uT){/* les étoffes se voient des deux côtés : sans cela, l'ombre de contact du mur se dessinait sur leur envers */m.side=2;m.onBeforeCompile=s=>{s.uniforms.uT=uT;s.uniforms.uPo=TABLE;/* personnages : leurs creux sont déjà calculés d'avance (om0, om1) ; l'alpha de l'image des normales dit au mélange (mode3d.js) d'y mettre peu d'ombre d'écran */s.fragmentShader='varying float vPe;\n'+s.fragmentShader.replace(/}\s*$/,'gl_FragColor.a=vPe>.5?.6:1.;}');s.vertexShader='uniform float uT;varying float vPe;attribute vec3 om1;\n#ifdef USE_INSTANCING\nvec3 donneP(){return position;}vec3 donneN(){return normal;}\n'+LIRE+'\n#define position pPo\n#define normal pNo\n'+PNJ_GLSL.decl+BETE_GLSL.decl+'\nattribute vec2 eto;attribute float jam;\n#endif\n'+s.vertexShader.replace('void main() {','void main() {\n#ifdef USE_INSTANCING\ngTi=step(.5,abs(eto.x));gRi=clamp(-eto.x-2.,0.,1.);gJa=jam;pPo=donneP();pNo=donneN();fil=om0=vec4(0.);tg=vec3(0.);gBa=gCh=0.;gVo=step(2.5,eto.x)*step(eto.x,3.5);if(lot>0.){lireBrin();if(fil.w>.5&&fil.w<1.5){gBa=pRa.y;gVo=0.;}else gCh=step(fil.w,.5);}\n#endif').replace('#include <beginnormal_vertex>','vPe=0.;\n#ifdef USE_INSTANCING\nif(vie.x>0.&&om0.x+om1.x>0.)vPe=1.;\n#endif\n#include <beginnormal_vertex>').replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n#ifdef USE_INSTANCING\nif(vie.x>0.)'+PNJ_GLSL.normale+BETE_GLSL.normale+'\n#endif').replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nif(vie.x>0.)'+PNJ_GLSL.corps+BETE_GLSL.corps+'\n#endif')/* barbe : même ruban tourné vers l'œil que dans humainGL.js ; sans largeur, le dessous du menton passait pour un creux vide et noir */.replace('#include <project_vertex>','#include <project_vertex>\n#ifdef USE_INSTANCING\nif(vie.x>0.&&fil.x!=0.&&fil.w>.5&&fil.w<1.5){/* brin isolé ou pointe, presque transparents : sans largeur ici, sinon le mur derrière perd son ombre à cet endroit et la mèche paraît claire */float fiO=-mvPosition.z*.00062/projectionMatrix[1][1],laO=max(abs(fil.x)*.5,fiO)*step(fract(fil.y*57.31),.05+1.3*abs(fil.x)*.5/fiO)*step(fil.z,.62);vec3 c=cross(normalize((modelViewMatrix*instanceMatrix*vec4(tg,0.)).xyz),normalize(mvPosition.xyz));mvPosition.xyz+=c/max(length(c),.01)*laO*-sign(fil.x);gl_Position=projectionMatrix*mvPosition;}\n#endif')}}
