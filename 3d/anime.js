/* Mouvements simples des personnages, calculés sommet par sommet par la carte graphique. p en mètres depuis les pieds, z vers l'avant. */
/* vie : phase, tête (droite-gauche), pas, allure (0 arrêté, 1 en marche, de 0 à -1 : arrêté et qui parle avec la main) */
export const PNJ_GLSL={decl:`attribute vec4 vie;
vec3 anime(vec3 p,inout vec3 n,float t){float ph=vie.x*6.2832;
 /* étendu sur le dos (vie.w=-2) : il respire et tourne un peu la tête sur le coussin, rien d'autre */if(vie.w<-1.5){float re=sin(t*1.25+ph),h=smoothstep(-.03,.08,p.z);p.z+=re*h*(.0065*smoothstep(1.,1.12,p.y)*(1.-smoothstep(1.2,1.32,p.y))+.0045*smoothstep(1.18,1.3,p.y)*(1.-smoothstep(1.38,1.47,p.y)));float g=vie.y*smoothstep(1.46,1.56,p.y)*smoothstep(-.02,.05,p.z)*(1.-smoothstep(.13,.2,abs(p.x)));mat2 M=mat2(cos(g),-sin(g),sin(g),cos(g));p.z-=.03;p.xz=M*p.xz;p.z+=.03;n.xz=M*n.xz;return p;}
 float a=max(vie.w,0.),pa=max(-vie.w,0.),cs=smoothstep(-.07,.07,p.x)*2.-1.,s1=sin(vie.z),c1=cos(vie.z);
 float bas=clamp(1.-p.y/.88,0.,1.),haut=smoothstep(.85,1.15,p.y),R=length(p.xz);
 /* tête, d'abord, autour du cou : la coiffe suit jusqu'aux épaules ; ce qui est tenu à bout de bras ne tourne pas avec elle */
 float w=smoothstep(1.33,1.53,p.y)*(1.-smoothstep(.21,.27,R)),g=vie.y*w;mat2 M=mat2(cos(g),-sin(g),sin(g),cos(g));p.z+=.012;p.xz=M*p.xz;p.z-=.012;n.xz=M*n.xz;
 {float in1=w*(.035*sin(t*.23+ph*5.)+pa*.045*sin(t*2.6+ph)),ro=w*(.055*sin(t*.19+ph*7.)+.10*vie.y*.3);vec3 q=p;p.z+=in1*(q.y-1.5);p.y-=in1*q.z;p.x+=ro*(q.y-1.5);p.y-=ro*q.x;p.z+=w*.01*sin(t*.8+ph*2.);}
 /* respiration */
 float re=sin(t*1.5+ph);p.z+=.007*re*smoothstep(1.02,1.22,p.y)*(1.-smoothstep(1.4,1.5,p.y));p.y+=.004*re*haut;
 /* chacun se tient plus ou moins droit */p.z+=.030*fract(vie.x*17.3)*smoothstep(1.05,1.5,p.y);
 /* poids sur une jambe puis sur l'autre : hanche haute de ce côté, épaule basse, genou libre fléchi. Un bâton tenu loin du corps reste planté */
 {float s=sin(t*.16+ph*3.),k=(1.-a)*clamp(1.35*s/(.35+abs(s)),-1.,1.),co=1.-smoothstep(.27,.35,R)*(p.x<0.?1.:1.-smoothstep(1.25,1.45,p.y)),h=smoothstep(.0,.9,p.y);p.x+=co*k*(.044*h-.028*smoothstep(1.,1.45,p.y))+co*(1.-a)*.006*sin(t*.42+ph);
  p.y+=co*k*p.x*(.075*smoothstep(.7,.95,p.y)*(1.-smoothstep(1.05,1.22,p.y))-.105*smoothstep(1.05,1.35,p.y)*(1.-smoothstep(1.42,1.54,p.y)));
  float e=(p.y-.50)/.21;p.z+=co*abs(k)*.075*exp(-e*e)*smoothstep(-.01,.09,-sign(k)*p.x)*smoothstep(-.16,.05,p.z);
  float r=co*k*.07*(smoothstep(1.,1.3,p.y)-smoothstep(1.4,1.52,p.y));p.xz=mat2(cos(r),-sin(r),sin(r),cos(r))*p.xz;p.z+=(1.-a)*.005*sin(t*.61+ph)*smoothstep(.1,1.4,p.y)*co;}
 /* avant-bras droit : plus ou moins baissé selon la personne (tours entiers ajoutés à vie.z), et il accompagne la parole */
 float ba=floor(vie.z/6.2832+.0005)/20.;if(ba>.01||pa>.001){float b0=smoothstep(.10,.30,p.z)*smoothstep(-.04,-.13,p.x)*smoothstep(.86,1.02,p.y)*(1.-smoothstep(1.34,1.46,p.y)),an=b0*ba*(1.-.75*pa);p.yz-=vec2(1.12,.07);p.yz=mat2(cos(an),sin(an),-sin(an),cos(an))*p.yz;p.yz+=vec2(1.12,.07);n.yz=mat2(cos(an),sin(an),-sin(an),cos(an))*n.yz;float b=pa*b0;p.y+=b*(.045*sin(t*2.1+ph)+.028*sin(t*3.7+ph*2.));p.x+=b*.045*sin(t*1.3+ph*4.);p.z+=b*.02*sin(t*1.9);}
 /* marche : jambes sous la robe, pied levé, bassin et épaules en sens contraire, bras ; l'étoffe traîne un peu derrière */
 if(a>.001){p.z+=a*.21*s1*cs*bas*(1.-.25*bas);p.y+=a*.055*max(0.,c1*cs)*smoothstep(.3,.02,p.y);p.x+=a*.018*c1*haut;p.y-=a*.018*abs(s1);p.z+=a*.045*smoothstep(.8,1.5,p.y);p.z-=a*.05*smoothstep(-.04,-.18,p.z)*bas*smoothstep(.1,.3,p.y);
  p.y+=a*.035*c1*p.x*smoothstep(.75,.95,p.y)*(1.-smoothstep(1.1,1.3,p.y));
  float br=smoothstep(.17,.27,abs(p.x))*smoothstep(1.38,1.1,p.y)*smoothstep(.6,.85,p.y);p.z-=a*.095*s1*sign(p.x)*br;
  float r=a*.085*s1*(smoothstep(.95,1.25,p.y)-smoothstep(1.4,1.5,p.y));p.xz=mat2(cos(r),-sin(r),sin(r),cos(r))*p.xz;p.x+=a*.012*sin(vie.z*2.+p.y*7.)*bas*(1.-smoothstep(0.,.12,.12-p.y));}
 return p;}`,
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
export function animeTout(m,uT){/* les étoffes se voient des deux côtés : sans cela, l'ombre de contact du mur se dessinait sur leur envers */m.side=2;m.onBeforeCompile=s=>{s.uniforms.uT=uT;/* personnages : leurs creux sont déjà calculés d'avance (om0, om1) ; l'alpha de l'image des normales dit au mélange (mode3d.js) d'y mettre peu d'ombre d'écran */s.fragmentShader='varying float vPe;\n'+s.fragmentShader.replace(/}\s*$/,'gl_FragColor.a=vPe>.5?.6:1.;}');s.vertexShader='uniform float uT;varying float vPe;attribute vec3 om1;attribute vec4 om0;\n#ifdef USE_INSTANCING\n'+PNJ_GLSL.decl+BETE_GLSL.decl+'\nattribute vec4 fil;attribute vec3 tg;\n#endif\n'+s.vertexShader.replace('#include <beginnormal_vertex>','vPe=0.;\n#ifdef USE_INSTANCING\nif(vie.x>0.&&om0.x+om1.x>0.)vPe=1.;\n#endif\n#include <beginnormal_vertex>').replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n#ifdef USE_INSTANCING\nif(vie.x>0.)'+PNJ_GLSL.normale+BETE_GLSL.normale+'\n#endif').replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nif(vie.x>0.)'+PNJ_GLSL.corps+BETE_GLSL.corps+'\n#endif')/* barbe : même ruban tourné vers l'œil que dans humainGL.js ; sans largeur, le dessous du menton passait pour un creux vide et noir */.replace('#include <project_vertex>','#include <project_vertex>\n#ifdef USE_INSTANCING\nif(vie.x>0.&&fil.x!=0.&&fil.w>.5&&fil.w<1.5){vec3 c=cross(normalize((modelViewMatrix*instanceMatrix*vec4(tg,0.)).xyz),normalize(mvPosition.xyz));mvPosition.xyz+=c/max(length(c),.01)*max(abs(fil.x)*.5,-mvPosition.z*.00062/projectionMatrix[1][1])*-sign(fil.x);gl_Position=projectionMatrix*mvPosition;}\n#endif')}}
