/* Poissons du lac de Galilée : la tilapia, haute et plate, et le barbeau, long et rond. Mètres ; x vers la tête, y vers le dos, z l'épaisseur. */
import{T,Q}from'./outils.js?v=4303d928';
import{matiere,MAILLES}from'./matieres.js?v=4303d928';
/* profils de la bouche (0) à la naissance de la queue (1) : [place, dos, ventre, demi-épaisseur] */
const ESPECES={
 'poisson-tilapia':{L:.205,P:[[0,.002,-.003,.003],[.04,.015,-.012,.009],[.12,.035,-.025,.016],[.25,.056,-.040,.021],[.38,.062,-.046,.0205],[.55,.055,-.041,.017],[.75,.034,-.025,.010],[.9,.019,-.016,.0055],[1,.017,-.015,.0035]],
  oeil:[.135,.42,.0068],ouie:.27,dos:[.27,.88,.021,.030],anale:[.64,.88,.024],queue:[.046,.036,.008],pect:.062,pelv:[.33,.045],ec:.0088},
 'poisson-barbeau':{L:.26,P:[[0,.002,-.003,.003],[.05,.011,-.010,.009],[.14,.021,-.015,.0155],[.28,.030,-.021,.019],[.42,.032,-.023,.019],[.6,.027,-.020,.0155],[.78,.018,-.014,.0095],[.92,.012,-.010,.0055],[1,.012,-.010,.0035]],
  oeil:[.11,.45,.0042],ouie:.23,dos:[.40,.56,.034,.012],anale:[.72,.82,.026],queue:[.052,.034,.026],pect:.040,pelv:[.46,.030],ec:.0062}};
/* courbe douce qui passe par les points sans les dépasser (Fritsch et Carlson, 1980) */
function courbe(P,k){const n=P.length,d=[],m=[];for(let i=0;i<n-1;i++)d.push((P[i+1][k]-P[i][k])/(P[i+1][0]-P[i][0]));for(let i=0;i<n;i++)m.push(i===0?d[0]:i===n-1?d[n-2]:d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]));return s=>{s=Math.min(1,Math.max(0,s));let i=0;while(i<n-2&&s>P[i+1][0])i++;const h=P[i+1][0]-P[i][0],t=(s-P[i][0])/h,a=t*t,b=a*t;return(2*b-3*a+1)*P[i][k]+(b-2*a+t)*h*m[i]+(3*a-2*b)*P[i+1][k]+(b-a)*h*m[i+1]}}
function faire(nom){const E=ESPECES[nom],L=E.L,[ha,ba,ep]=[1,2,3].map(k=>courbe(E.P,k)),P=[],U=[],I=[],fin=Q.g>1?1.1:Q.g<.6?.45:.75,X=s=>L*(.5-s);
 /* uv : 0 corps, 1 nageoire, 2 œil ; puis place le long du rayon, ou bord du corps */
 const pt=(x,y,z,k,v)=>{P.push(x,y,z);U.push(k,v);return P.length/3-1};
 /* corps */const NU=Math.round(40*fin),NV=Math.round(20*fin/2)*2;for(let i=0;i<=NU;i++){const s=(i/NU)**1.25,h=ha(s),b=ba(s),e=ep(s),so=E.ouie;for(let j=0;j<=NV;j++){const a=j/NV*2*Math.PI,c=Math.cos(a),n=Math.sin(a),y=n>0?n*h:-n*b;let z=e*Math.sign(c)*Math.abs(c)**1.15;/* l'opercule dépasse un peu du flanc, l'orbite est en creux */const v=n,q=s-(so-.055*v*v);z*=1+.10*Math.exp(-Math.max(0,-q)*26)*(q<0?1:Math.exp(-q*90))*(Math.abs(v)<.92?1:0);pt(X(s),y,z,0,v)}}
 for(let i=0;i<NU;i++)for(let j=0;j<NV;j++){const a=i*(NV+1)+j,b=a+NV+1;I.push(a,a+1,b,a+1,b+1,b)}
 /* nageoire : nappe entre une base et un bord ; f(u,v) -> [x,y,z] */const nappe=(nu,nv,f)=>{nu=Math.max(3,Math.round(nu*fin));const o=P.length/3;for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const p=f(i/nu,j/nv);pt(p[0],p[1],p[2],1,j/nv)}for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=o+i*(nv+1)+j,b=a+nv+1;I.push(a,b,a+1,a+1,b,b+1)}};
 const pli=(u,n,v)=>.0007*Math.sin(u*n*Math.PI*2)*v;
 {const[a,b,h0,h1]=E.dos,til=nom.endsWith('tilapia');nappe(44,3,(u,v)=>{const s=a+(b-a)*u,h=til?(h0*Math.min(1,.45+u*4)+(h1-h0)*Math.max(0,(u-.6)/.25)*(u<.85?1:Math.max(0,1-(u-.85)/.15*1.1)))*(u<.62?1-.22*(u*17%1):1):h0+(h1-h0)*u;return[X(s)-v*h*(.45+.5*u),ha(s)-.0012+v*h*.9*(u>.97?.55:1),pli(u,15,v)]})}
 {const[a,b,h]=E.anale;nappe(18,2,(u,v)=>{const s=a+(b-a)*u,k=h*(1-.45*u)*Math.min(1,.5+u*3);return[X(s)-v*k*.85,ba(s)+.0012-v*k*.72,pli(u,8,v)]})}
 {const[l,h,f]=E.queue;nappe(30,5,(u,v)=>{const y=u*2-1,y0=y*.0155*(nom.endsWith('tilapia')?1:.72),e=l-f*(1-Math.abs(y)**1.4)-.10*l*Math.max(0,Math.abs(y)-.88)/.12;return[X(1)+.004-v*(e+.004),y0+(y*h-y0)*v**1.15,pli(u,13,v)]})}
 for(const c of[-1,1]){/* pectorales couchées sur le flanc, pelviennes sous le ventre */const so=E.ouie+.02,l=E.pect;nappe(10,4,(u,v)=>{const a=-.30+.42*(u-.5)*(1-.35*v),k=l*v*(1-.5*Math.abs(u-.35)**1.5),s=so+(k*Math.cos(a))/L,y=ba(so)*.18+(.5-u)*.010*(1-v*.5)+Math.sin(a)*k,hh=y>0?ha(s):-ba(s),e=ep(s)*Math.sqrt(Math.max(0,1-(y/hh)**2));return[X(s),y,c*(e*1.03+.0012+.0016*v)+pli(u,4,v)]});
  const[sp,lp]=E.pelv;nappe(6,3,(u,v)=>{const s=sp+u*.02,k=lp*v*(1-.35*u);return[X(s)-k*.94,ba(s)*.93-k*.24,c*(.005+.003*v+.002*u)]})}
 /* yeux */for(const c of[-1,1]){const[s,v,r]=E.oeil,y0=ha(s)*v,z0=ep(s)*Math.abs(Math.cos(Math.asin(v)))**1.15,o=P.length/3,A=Math.max(8,Math.round(14*fin)),R=4;for(let i=0;i<=R;i++)for(let j=0;j<=A;j++){const t=i/R,a=j/A*2*Math.PI;pt(X(s)+Math.cos(a)*r*t,y0+Math.sin(a)*r*t,c*(z0-.0010+.0024*Math.sqrt(1-t*t*.98)),2,t)}for(let i=0;i<R;i++)for(let j=0;j<A;j++){const a=o+i*(A+1)+j,b=a+A+1;c>0?I.push(a,b,a+1,a+1,b,b+1):I.push(a,a+1,b,a+1,b+1,b)}}
 const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();/* la couture du ventre à l'arrière et à l'avant : normales des deux bords réunies */const N=g.attributes.normal;for(let i=0;i<=NU;i++){const a=i*(NV+1),b=a+NV,x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),l=Math.hypot(x,y,z)||1;N.setXYZ(a,x/l,y/l,z/l);N.setXYZ(b,x/l,y/l,z/l)}
 MAILLES.set(nom,{pos:new Float32Array(P),nor:N.array,uv:new Float32Array(U),idx:g.index.array})}
export function poissons(){for(const n in ESPECES)if(!MAILLES.has(n))faire(n)}
const f=(v,n=4)=>v.toFixed(n);
/* une peau par espèce : écailles en tuiles, la plus proche de la tête par-dessus ; opercule, bouche, rayons des nageoires. La teinte de chaque copie dit s'il est frais (neutre) ou séché (doré) */
export const peau=nom=>{const E=ESPECES[nom],til=nom.endsWith('tilapia');return matiere(nom,{c:0xffffff,r:.34,v:0,d:1,code:{p:`varying vec3 vPo;varying vec2 vZo;
float gE;float hE=0.,fE=0.,sec=0.;
float ecaille(vec2 q,out vec2 c){float k=ceil(q.x),o=mod(k,2.)*.5;c=vec2(k,floor(q.y-o+.5)+o);float d=length((q-c)*vec2(1.,1.12));if(d>.86){k-=1.;o=mod(k,2.)*.5;c=vec2(k,floor(q.y-o+.5)+o);d=length((q-c)*vec2(1.,1.12));}return d;}`,
 v:'vPo=position;vZo=uv;',
 c:`{vec3 t=vec3(1.);
#if defined(USE_INSTANCING_COLOR)||defined(USE_COLOR)
t=vColor.rgb;
#endif
sec=smoothstep(.12,.45,t.r-t.b);float s=.5-vPo.x/${f(E.L)},v=vZo.y,n=bz(vPo*60.)*.6+bz(vPo*190.)*.4;vec3 c;
if(vZo.x<.5){/* dos sombre, flanc argenté, ventre clair */float y=v+(n-.5)*.35;c=mix(${til?'vec3(.50,.50,.44),vec3(.20,.215,.17)':'vec3(.47,.44,.34),vec3(.17,.16,.10)'},smoothstep(.05,.9,y));c=mix(c,vec3(.70,.68,.61),smoothstep(-.15,-.75,y));
${til?'/* barres verticales à peine visibles */c*=1.-.16*smoothstep(.2,.8,sin(s*52.)*.5+.5)*smoothstep(-.6,.3,v)*smoothstep(.3,.36,s);':''}
float so=${f(E.ouie)}-.055*v*v,te=smoothstep(so+.006,so-.006,s);vec2 q=vPo.xy/${f(E.ec)},id;fE=(1.-te)*clamp(1.5-length(fwidth(q))*2.6,0.,1.);float d=ecaille(q,id),r=fract(sin(dot(id,vec2(12.9,78.2)))*437.5);
c*=mix(1.,(.80+.34*r)*mix(1.10,.70,smoothstep(.50,.88,d)),fE);hE=fE*.00030*d*(1.-smoothstep(.62,.90,d));
/* fente de l'ouïe, joue, bouche */float g=s-so;c*=1.-.72*exp(-pow(g/.0065,2.))*step(abs(v),.96);c=mix(c,c*vec3(.86,.84,.74)+.03*n,te);c*=1.-.35*te*exp(-pow((s-so*.66+.03*v)/.006,2.));${til?'c=mix(c,vec3(.05,.055,.05),.75*smoothstep(.022,.010,length(vec2(g+.028,(v-.42)*.045))));':''}
float bo=abs(vPo.y-(-.0005-s*.035));c=mix(c,vec3(.10,.06,.045),(1.-smoothstep(.0004,.0013,bo))*step(s,.062));
/* ligne latérale */float ll=abs(v-(.34-.45*s));c*=1.-.28*fE*(1.-smoothstep(.02,.05,ll));}
else if(vZo.x<1.5){/* rayons : fins, plus serrés vers la base */c=${til?'vec3(.30,.30,.25)':'vec3(.36,.30,.20)'};float a=${til?'vPo.x*1500.+vPo.y*900.':'vPo.x*1700.+vPo.y*1100.'},w=clamp(1.4-fwidth(a)*.45,0.,1.);if(s>.985)a=atan(vPo.y,.034+(-vPo.x-${f(E.L/2)}))*66.;c*=mix(1.,.70+.6*smoothstep(-.3,.7,sin(a)),w);c*=mix(1.05,.72,v);c*=.72+.26*n;}
else{/* œil : pupille noire, anneau doré ; terne une fois sec */float d=v;c=mix(vec3(.008),mix(vec3(.55,.42,.16),vec3(.60,.55,.42),smoothstep(.6,.95,d)),smoothstep(.50,.58,d));c*=1.-.8*smoothstep(.88,1.,d);c=mix(c,mix(vec3(.10,.085,.07),vec3(.22,.17,.11),d),sec*.85);}
/* séché : peau ambrée, ridée, plus sombre par plaques */float w=bz(vPo*vec3(240.,70.,120.));c=mix(c,(vec3(dot(c,vec3(.33)))*.4+c*.6)*(.80+.44*w)*mix(vec3(1.06),vec3(.80,.66,.50),smoothstep(.42,.72,n+.12*v)),sec);if(vZo.x<.5)hE+=sec*.0011*w;
diffuseColor.rgb*=c;}`,
 n:`{vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition),r1=cross(dy,normal),r2=cross(normal,dx);float de=dot(dx,r1);if(abs(de)>1e-14){vec3 gr=sign(de)*(dFdx(hE)*r1+dFdy(hE)*r2);vec3 a=abs(de)*normal-gr;normal=normalize(mix(normal,normalize(a),.85));}}`,
 r:'roughnessFactor=mix(roughnessFactor,.47,sec);if(vZo.x>1.5)roughnessFactor=mix(.08,.5,sec);else if(vZo.x>.5)roughnessFactor=.55;'}})};
export const EPAISSEUR=.0205;
/* un poisson couché sur le côté ; y : dessus du support, cap : vers où va la tête, e : taille */
export function couche(l,n,x,y,z,cap,e=1,teinte,dos=1){const nom=n?'poisson-barbeau':'poisson-tilapia';l.seme(peau(nom),nom,[x,y+EPAISSEUR*.93*e,z,dos*Math.PI/2,0,-dos*cap,e],teinte)}
