/* Mouvements simples des personnages, calculés sommet par sommet par la carte graphique. p en mètres depuis les pieds, z vers l'avant. */
/* vie : phase, tête (droite-gauche), pas, allure (0 arrêté, 1 en marche) */
export const PNJ_GLSL={decl:`attribute vec4 vie;
vec3 anime(vec3 p,inout vec3 n,float t){float ph=vie.x*6.2832,a=vie.w,cs=smoothstep(-.07,.07,p.x)*2.-1.,s1=sin(vie.z),c1=cos(vie.z);
 float bas=clamp(1.-p.y/.88,0.,1.),haut=smoothstep(.85,1.15,p.y);
 /* respiration et appui d'un pied sur l'autre */
 float re=sin(t*1.5+ph);p.z+=.007*re*smoothstep(1.02,1.22,p.y)*(1.-smoothstep(1.4,1.5,p.y));p.y+=.004*re*haut;p.x+=(1.-a)*.017*sin(t*.42+ph*3.)*smoothstep(.1,1.1,p.y);p.z+=(1.-a)*.006*sin(t*.61+ph)*smoothstep(.1,1.4,p.y);
 /* marche : jambes sous la robe, pied levé, bassin et épaules en sens contraire, bras */
 if(a>.001){p.z+=a*.21*s1*cs*bas*(1.-.25*bas);p.y+=a*.055*max(0.,c1*cs)*smoothstep(.3,.02,p.y);p.x+=a*.013*c1*haut;p.y-=a*.016*abs(s1);p.z+=a*.03*haut;
  float br=smoothstep(.17,.27,abs(p.x))*smoothstep(1.38,1.1,p.y)*smoothstep(.6,.85,p.y);p.z-=a*.075*s1*sign(p.x)*br;
  float r=a*.07*s1*(smoothstep(.95,1.25,p.y)-smoothstep(1.4,1.5,p.y));p.xz=mat2(cos(r),-sin(r),sin(r),cos(r))*p.xz;p.x+=a*.012*sin(vie.z*2.+p.y*7.)*bas*(1.-smoothstep(0.,.12,.12-p.y));}
 /* tête : la coiffe suit, jusqu'aux épaules */
 /* ce qui est tenu à bout de bras ne tourne pas avec elle */float w=smoothstep(1.33,1.53,p.y)*(1.-smoothstep(.21,.27,length(p.xz))),g=vie.y*w;mat2 M=mat2(cos(g),-sin(g),sin(g),cos(g));p.z+=.012;p.xz=M*p.xz;p.z-=.012;n.xz=M*n.xz;p.z+=w*.01*sin(t*.8+ph*2.);return p;}`,
 corps:'{vec3 nq=objectNormal;transformed=anime(transformed,nq,uT);}',normale:'{vec3 pq=position;pq=anime(pq,objectNormal,uT);}'};
/* même mouvement pour une matière qui dessine tout le lieu (calcul des creux) : les copies qui ne sont pas des personnages n'ont pas l'attribut vie, leur phase vaut 0 */
export function animeTout(m,uT){m.onBeforeCompile=s=>{s.uniforms.uT=uT;s.vertexShader='uniform float uT;\n#ifdef USE_INSTANCING\n'+PNJ_GLSL.decl+'\n#endif\n'+s.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n#ifdef USE_INSTANCING\nif(vie.x>0.)'+PNJ_GLSL.normale+'\n#endif').replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nif(vie.x>0.)'+PNJ_GLSL.corps+'\n#endif')}}
