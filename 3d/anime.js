/* Mouvements simples des personnages, calculés sommet par sommet par la carte graphique. p en mètres depuis les pieds, z vers l'avant. */
/* vie : phase, tête (droite-gauche), pas, allure (0 arrêté, 1 en marche, de 0 à -1 : arrêté et qui parle avec la main) */
export const PNJ_GLSL={decl:`attribute vec4 vie;
vec3 anime(vec3 p,inout vec3 n,float t){float ph=vie.x*6.2832,a=max(vie.w,0.),pa=max(-vie.w,0.),cs=smoothstep(-.07,.07,p.x)*2.-1.,s1=sin(vie.z),c1=cos(vie.z);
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
/* même mouvement pour une matière qui dessine tout le lieu (calcul des creux) : les copies qui ne sont pas des personnages n'ont pas l'attribut vie, leur phase vaut 0 */
export function animeTout(m,uT){m.onBeforeCompile=s=>{s.uniforms.uT=uT;s.vertexShader='uniform float uT;\n#ifdef USE_INSTANCING\n'+PNJ_GLSL.decl+'\n#endif\n'+s.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n#ifdef USE_INSTANCING\nif(vie.x>0.)'+PNJ_GLSL.normale+'\n#endif').replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nif(vie.x>0.)'+PNJ_GLSL.corps+'\n#endif')}}
