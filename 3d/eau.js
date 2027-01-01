/* L'eau des bassins, du lac et de la mer. Trois choses la font :
   1. la surface reflète vraiment le décor : on dessine la scène vue dans un miroir posé au niveau de l'eau ;
   2. ce qui est sous l'eau perd sa couleur avec la distance parcourue dans l'eau, et l'eau elle-même renvoie un peu de lumière (loi de Beer-Lambert) ;
   3. les rides concentrent le soleil en un réseau de lignes claires sur le fond et, par reflet, sur les murs à l'ombre.
   Mètres et secondes. */
import*as T from'../lib/three/three.min.js?v=74e11d7c';
import{Q,TEMPS,BRUIT}from'./matieres.js?v=74e11d7c';
export const NZE=4,NCO=5,NPR=32;
/* partagé avec toutes les matières : elles savent si elles sont sous l'eau */
export const UE={uEn:{value:0},uEr:{value:[...Array(NZE)].map(()=>new T.Vector4)},uEd:{value:[...Array(NZE)].map(()=>new T.Vector4)},/* niveau, puis rayon si la surface est ronde */uEl:{value:[...Array(NZE)].map(()=>new T.Vector2)},uEa:{value:[...Array(NZE)].map(()=>new T.Vector3(1,1,1))},uEs:{value:[...Array(NZE)].map(()=>new T.Vector3)},uEk:{value:new T.Vector3(1,1,1)},uSo:{value:new T.Vector3(0,1,0)},uSc:{value:new T.Vector3},uSm:{value:new T.Matrix4},tCa:{value:null},/* taille du réseau, lumière dansante, force du réseau, hauteur mouillée */uEg:{value:[...Array(NZE)].map(()=>new T.Vector4(3,.03,1,1))},uCn:{value:0},uCo:{value:[...Array(NCO)].map(()=>new T.Vector4)},uCp:{value:[...Array(NCO)].map(()=>new T.Vector2)},/* demi-largeurs : une ligne par coque */tCw:{value:(()=>{const t=new T.DataTexture(new Uint16Array(NCO*NPR),NPR,NCO,T.RedFormat,T.HalfFloatType);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t})()}};
/* une tuile de rides : somme d'ondes dont les longueurs divisent la tuile, pour qu'elle se répète sans couture. Rouge et vert : pente ; bleu : carré de la pente, qui dit ce que la réduction au loin a effacé (méthode LEAN, Olano et Baker 2010) */
let tuile=null,caust=null;
function fabrique(){if(tuile)return;const n=256,sx=new Float32Array(n*n),sz=new Float32Array(n*n),si=new Float32Array(n);for(let i=0;i<n;i++)si[i]=Math.sin(i/n*2*Math.PI);let g=7;const al=()=>(g=(g*16807)%2147483647)/2147483647;
 let E=0;for(let q=0;q<110;q++){const k=2+34*Math.pow(al(),1.7),a=(al()+al()+al()-1.5)*1.25+(q%7===0?Math.PI*al():0),kx=Math.round(k*Math.cos(a)),kz=Math.round(k*Math.sin(a)),K=Math.hypot(kx,kz);if(K<1.5)continue;const p=(al()*n)|0,s=Math.pow(K,-.55);E+=s*s/2;for(let j=0,o=0;j<n;j++)for(let i=0;i<n;i++,o++){const v=s*si[(kx*i+kz*j+p)&(n-1)];sx[o]+=v*kx/K;sz[o]+=v*kz/K}}
 const H=T.DataUtils.toHalfFloat,D=new Uint16Array(n*n*4),e=1/Math.sqrt(E);for(let o=0;o<n*n;o++){const a=sx[o]*=e,b=sz[o]*=e;D[o*4]=H(a);D[o*4+1]=H(b);D[o*4+2]=H(a*a+b*b);D[o*4+3]=H(1)}
 const fin=(d,w,f)=>{const t=new T.DataTexture(d,w,w,f,T.HalfFloatType);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=Q.aniso||4;t.needsUpdate=true;return t};tuile=fin(D,n,T.RGBAFormat);
 /* lumière du soleil déviée par ces rides : on lance des rayons et on compte ceux qui arrivent à chaque endroit du fond */
 const m=512,A=new Float32Array(m*m),u=2,lit=(S,x,y)=>{const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,I=i&255,J=j&255,K=(i+1)&255,L=(j+1)&255;return(S[J*n+I]*(1-a)+S[J*n+K]*a)*(1-b)+(S[L*n+I]*(1-a)+S[L*n+K]*a)*b};for(let j=0;j<m*u;j++)for(let i=0;i<m*u;i++){const x=i/(m*u)*n,y=j/(m*u)*n,X=(x-lit(sx,x,y)*4.6)/n*m,Y=(y-lit(sz,x,y)*4.6)/n*m,a=Math.floor(X),b=Math.floor(Y),p=X-a,q=Y-b,k=1/(u*u),f=(c,d,w)=>{A[(d&(m-1))*m+(c&(m-1))]+=w*k};f(a,b,(1-p)*(1-q));f(a+1,b,p*(1-q));f(a,b+1,(1-p)*q);f(a+1,b+1,p*q)}
 const C=new Uint16Array(m*m);for(let o=0;o<m*m;o++)C[o]=H(Math.min(A[o],9));caust=fin(C,m,T.RedFormat);UE.tCa.value=caust}
/* dans l'ouverture d'une coque, l'eau n'entre pas : demi-largeur à la ligne d'eau, relevée en 32 points de la longueur */
const COQ=`uniform int uCn;uniform vec4 uCo[${NCO}];uniform vec2 uCp[${NCO}];uniform sampler2D tCw;
bool dansCoque(vec2 p){for(int i=0;i<uCn;i++){vec2 q=p-uCo[i].xy;q=vec2(dot(q,uCo[i].zw),dot(q,vec2(-uCo[i].w,uCo[i].z)));float L=uCp[i].x;if(abs(q.x)>=L||abs(q.y)>uCp[i].y)continue;if(abs(q.y)<textureLod(tCw,vec2((q.x/L*.5+.5)*${(NPR-1)/NPR}+${.5/NPR},(float(i)+.5)/${NCO}.),0.).r)return true;}return false;}`;
/* ---------- à mettre dans chaque matière ---------- */
export const SOUS={pre:`uniform int uEn;uniform vec4 uEr[${NZE}],uEd[${NZE}],uEg[${NZE}];uniform vec2 uEl[${NZE}];uniform vec3 uEa[${NZE}],uEs[${NZE}],uEk,uSo,uSc;uniform mat4 uSm;uniform sampler2D tCa;${COQ}
float eH=0.,eL=0.;vec3 eW;int eI=0;
/* fl : flou, qui grandit avec la distance à l'eau et au regard */float reseau(vec2 p,float fl,float e){float l=max(fl,log2(max(length(vViewPosition)*.5/e,1.)));return pow(min(textureLod(tCa,p/e+uT*vec2(.021,.013),l).r,textureLod(tCa,p.yx/(e*1.31)+uT*vec2(-.017,.019)+.37,l).r)*1.4,.8);}
float solE(vec3 p){
#if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
 vec3 s=(uSm*vec4(p,1.)).xyz;if(s.x>0.&&s.x<1.&&s.y>0.&&s.y<1.&&s.z<1.)/* niveau imposé : sinon la carte graphique recopie tout le calcul pour chaque tour de boucle */return textureLod(directionalShadowMap[0],vec3(s.xy,s.z-.0006),0.);
#endif
 return 1.;}
void sousEau(){for(int i=0;i<uEn;i++){/* rien de lourd ici */vec4 r=uEr[i];float h=uEl[i].x-vMo.y;vec3 D=vMo-cameraPosition;if(h<=0.||cameraPosition.y<uEl[i].x)continue;/* le regard traverse-t-il la surface ? */vec3 W=cameraPosition+D*((uEl[i].x-cameraPosition.y)/D.y);if(W.x<r.x||W.z<r.y||W.x>r.z||W.z>r.w||uCn>0&&dansCoque(W.xz)||uEl[i].y>0.&&distance(W.xz,(r.xy+r.zw)*.5)>uEl[i].y)continue;eW=W;eI=i;float c=D.y*D.y/dot(D,D);eH=h;eL=h/sqrt(1.-(1.-c)*.5653);}}\n`,
/* pierre mouillée juste au-dessus de l'eau */mouille:`if(metalness<.3){int z=-1;for(int i=0;i<uEn;i++){vec4 r=uEr[i];float h=(vMo.y-uEl[i].x)/uEg[i].w;if(h<.3&&h>(uEg[i].w<.9?-.1:-.4)&&vMo.x>r.x&&vMo.z>r.y&&vMo.x<r.z&&vMo.z<r.w&&(uEl[i].y<=0.||distance(vMo.xz,(r.xy+r.zw)*.5)<uEl[i].y*1.06))z=i;}if(z>=0){/* petite eau : bande étroite et douce */float P=step(uEg[z].w,.9),h=(vMo.y-uEl[z].x)/uEg[z].w;diffuseColor.rgb*=mix(mix(vec3(.5,.49,.47),vec3(.7,.69,.67),P),vec3(1.),smoothstep(.03,mix(.16,.24,P),h+(bz(vMo*vec3(2.1,.5,2.1))-.5)*.16));}}`,
/* lumière qui arrive au fond ; et, au-dessus, reflets dansants renvoyés par l'eau sur les murs et les plafonds */
lum:danse=>`if(uEn>0){sousEau();if(eH>0.){vec3 a=exp(-uEa[eI]*eH*1.12);vec4 G=uEg[eI];if(G.w<.9&&eH>.022)a*=mix(.72,1.,metalnessFactor);vec2 q=vMo.xz+uSo.xz/uSo.y*eH*.7;float k=smoothstep(0.,.35*G.w,eH)*G.z*exp(-eH*.16);reflectedLight.directDiffuse*=a*mix(1.,reseau(q,.6,G.x),k);reflectedLight.indirectDiffuse*=a;/* le métal garde son éclat sous l'eau, et le réseau de lumière s'y voit en mat */vec3 ma=a*metalnessFactor;reflectedLight.directSpecular*=ma*.6;reflectedLight.indirectSpecular*=ma;if(metalnessFactor>.3){vec3 n=normalize((vec4(normal,0.)*viewMatrix).xyz);float l=max(dot(n,uSo),0.);if(l>0.)reflectedLight.directDiffuse+=ma*diffuseColor.rgb*RECIPROCAL_PI*.3*uSc*l*solE(vec3(eW.x,eW.y+.01,eW.z))*reseau(q,.6,G.x);}}
${danse?`else{int z=-1;vec2 w=vec2(0.);float h=0.;for(int i=0;i<uEn;i++){vec4 r=uEd[i];float e=vMo.y-uEl[i].x;if(e<.02||e>12.*uEg[i].w)continue;vec2 q=vMo.xz+uSo.xz/uSo.y*e,b=min(q-r.xy,r.zw-q);if(b.x<0.||b.y<0.)continue;z=i;w=q;h=e;}if(z>=0){vec3 n=normalize((vec4(normal,0.)*viewMatrix).xyz);float l=dot(n,vec3(uSo.x,-uSo.y,uSo.z));if(l>0.){float v=solE(vec3(w.x,uEl[z].x+.05,w.y));if(v>0.)reflectedLight.directDiffuse+=diffuseColor.rgb*RECIPROCAL_PI*uSc*uEg[z].y*l*v*pow(reseau(w,1.+h*.32,uEg[z].x),2.)*exp(-h*.13);}}}`:''}
}`,
/* la lumière faiblit dans l'eau, et l'eau trouble renvoie la sienne : plus claire au soleil, plus sombre à l'ombre */
fin:`if(eL>0.){vec3 t=exp(-uEa[eI]*eL);float s=dot(uEa[eI],vec3(.333)),T1=1.-exp(-s*eL),g=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))),v=0.;for(int i=0;i<4;i++){float d=-log(1.-(float(i)+g)*.25*T1)/s;v+=solE(mix(eW,vMo,min(d/eL,1.)));}outgoingLight=outgoingLight*t+uEs[eI]*(uEk+uSc*v*.25*.3183)*(1.-t);}`};
/* ---------- la surface ---------- */
/* h : morceaux propres à une mer agitée. p déclarations, v sommets (déplace w), n ajoute la pente des vagues à s, c décide de l'écume gE et de la couleur de l'eau op */const VS=h=>`varying vec3 w;uniform float uT;${h?BRUIT+h.p.split('/*fragment*/')[0]:''}void main(){w=(modelMatrix*vec4(position,1.)).xyz;${h?h.v:''}gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
const FS=h=>`precision highp sampler2DShadow;varying vec3 w;uniform sampler2D tR,tS;uniform sampler2DShadow tO;uniform mat4 uTm,uSm;uniform vec3 uSo,uSc,uFc,uOp;uniform vec2 uFo2;uniform vec4 uTa,uAm;uniform float uT,uD,uOm;
#if defined(BASSIN)||defined(PETIT)
uniform vec4 uRe;
#endif
#ifdef PETIT
uniform float uMi,uRo,uGo;uniform vec3 uRp;
#endif
${BRUIT}${COQ}${h?'uniform sampler2D tCa;float gE=0.;'+h.p:''}
#ifdef FOND
uniform sampler2D uFo;uniform vec4 uFb;
#endif
vec3 pt(vec2 u){return texture2D(tS,u).rgb;}
/* ce que l'on voit dans le miroir pour une petite facette inclinée */vec3 miroir(vec3 V,vec2 s){vec3 n=normalize(vec3(-s.x,1.,-s.y)),r=reflect(-V,n);r.y=abs(r.y)+.004;r=normalize(r);float D=uD;
#ifdef BASSIN
 /* le reflet vient du mur du bassin, ou du portique en retrait si le rayon passe au-dessus */{vec2 e=(mix(uRe.xy,uRe.zw,step(0.,r.xz))-w.xz)/(r.xz+(step(0.,r.xz)*2.-1.)*1e-4);float m=max(min(e.x,e.y),.05);D=m+6.5*smoothstep(2.3,3.3,r.y*m);}
#endif
 vec4 q=uTm*vec4(w+r*D,1.);return texture2D(tR,clamp(q.xy/q.w,vec2(.002),vec2(.998))).rgb;}
void main(){
#ifdef COQUES
 if(dansCoque(w.xz))discard;
#endif
 vec3 V=cameraPosition-w;float d=length(V);V/=d;vec2 p=w.xz;
 /* risées : le vent ride l'eau par plaques */float ri=mix(1.,.45+1.1*smoothstep(.3,.7,bz(vec3(p*uAm.w,uT*.03))*.65+bz(vec3(p*uAm.w*2.7+9.,uT*.05))*.35),.85);
 vec3 a=pt(p/uTa.x+uT*vec2(.9,.25)*uTa.w/uTa.x),b=pt(mat2(.82,.57,-.57,.82)*p/uTa.y+uT*vec2(-.35,.6)*uTa.w/uTa.y),c=pt(mat2(.31,-.95,.95,.31)*p/uTa.z+uT*vec2(.5,-.3)*uTa.w/uTa.z);
 b.xy=b.xy*mat2(.82,.57,-.57,.82);c.xy=c.xy*mat2(.31,-.95,.95,.31);
 vec3 A=uAm.xyz*ri;vec2 s=a.xy*A.x+b.xy*A.y+c.xy*A.z;float va=max(0.,dot(A*A,vec3(a.z-dot(a.xy,a.xy),b.z-dot(b.xy,b.xy),c.z-dot(c.xy,c.xy))));
 float de=9.;
#ifdef FOND
 {vec2 u=(p-uFb.xy)/uFb.zw;float bd=min(min(u.x,1.-u.x),min(u.y,1.-u.y));de=mix(9.,texture2D(uFo,clamp(u,0.,1.)).r,smoothstep(0.,.05,bd));s*=smoothstep(.0,.35,de);}
#endif
#ifdef PETIT
 {vec2 c0=(uRe.xy+uRe.zw)*.5,q=p-c0,t2=(uRe.zw-uRe.xy)*.5;float R=min(t2.x,t2.y);
 /* l'eau remonte d'un rien contre la paroi */if(uRo>0.){float e=uRo-length(q);s+=-normalize(q+1e-5)*.45*exp(-max(e,0.)/.006);}else{vec2 e=t2-abs(q);s+=-sign(q)*.45*exp(-max(e,0.)/.006);}
 /* de temps en temps une goutte tombe : un rond s'élargit et s'éteint (ondes de capillarité, allure seulement) */for(int i=0;i<3;i++){float T=uT*uGo*(.8+.17*float(i))+float(i)*.41,j=floor(T),f=fract(T)/max(uGo,.01);vec2 o=(fract(sin(vec2(j*12.7+float(i)*5.1,j*7.3+float(i)*9.7))*43758.5)-.5)*1.3*t2;vec2 v=q-o;float l=length(v)+1e-4,z=(l-.16*f)/(.022+.02*f);s+=v/l*.3*cos(z*3.1)*exp(-z*z*.6)*exp(-f*1.5)*step(.001,uGo);}}
#endif
vec3 op=uOp;${h?h.n+h.c:''}
 vec3 n=normalize(vec3(-s.x,1.,-s.y));float cv=max(dot(n,V),.012),sv=sqrt(va);
 /* Fresnel moyen d'une eau ridée : Bruneton, Neyret et Holzschuch 2010 */float F=.02+.98*pow(1.-cv,5.*exp(-2.69*sv))/(1.+22.7*pow(sv,1.5));
 vec2 h=normalize(V.xz+1e-5);float k=min(sv*.75,.22);vec3 C=miroir(V,s)*.34;
 C+=(miroir(V,s+h*k*.7)+miroir(V,s-h*k*.7))*.22+(miroir(V,s+h*k*1.5)+miroir(V,s-h*k*1.5))*.11;
#ifdef PETIT
 /* trop petite à l'écran, ou pas la plus proche : couleur moyenne des alentours au lieu du miroir */{vec3 a0=uRp;
#if defined(DIRECT)&&defined(TONE_MAPPING)
 a0=linearToOutputTexel(vec4(toneMapping(a0),1.)).rgb;
#endif
 C=mix(a0*(.85+.9*clamp(s.x+s.y,-.3,.3)),C,uMi);}
#endif

#ifdef DIRECT
 /* sans effets, le miroir est déjà une image d'écran : on l'ajoute à la fin, un peu renforcé parce que le mélange se fait après le réglage des couleurs */float Fd=pow(F,.62);vec3 o=vec3(0.);float al=F;
#else
 vec3 o=C*F;float al=F;
#endif
#ifdef OPAQUE_E
 o+=op*(1.-F);al=1.;
#endif
 /* soleil sur l'eau : part des facettes qui le renvoient vers l'œil (Cox et Munk 1954) */
 {vec3 H=normalize(V+uSo);vec2 q=-H.xz/H.y-s;float vt=va*.5+.0011,D=exp(-dot(q,q)/(2.*vt))/(6.2831853*vt),f=.02+.98*pow(1.-max(dot(H,V),0.),5.);float g=f*D/(4.*max(V.y,.06)*H.y*H.y*H.y*H.y);if(g>.0005){float om=1.;if(uOm>.5){vec3 m=(uSm*vec4(w,1.)).xyz;if(m.x>0.&&m.x<1.&&m.y>0.&&m.y<1.&&m.z<1.)om=textureLod(tO,vec3(m.xy,m.z-.0006),0.);}o+=min(uSc*g*om,vec3(6.));}}
#ifdef FOND
 /* frange d'écume que la vaguelette laisse en se retirant */if(de<.3){float on=.05+.045*sin(uT*.8+bz(vec3(p*.3,1.))*12.),no=bz(vec3(p*9.,uT*.25))*.55+bz(vec3(p*23.,uT*.4))*.45,e=smoothstep(on+.035,on,de)*smoothstep(on-.07,on-.01,de)*smoothstep(.42,.62,no);e=max(e,.35*smoothstep(on,0.,de)*smoothstep(.55,.72,no));o=mix(o,(uSc*.2+.35)*.5,e*.75);al=max(al,e*.8);float z=smoothstep(0.,.015,de);o*=z;al*=z;}
#endif
 ${h?'/* écume : dentelle de bulles, mate */o=mix(o,(uSc*.3183*max(uSo.y,.2)+uFc*.75)*.8,gE);':''}
 float fo=smoothstep(uFo2.x,uFo2.y,d);
#ifndef DIRECT
 o=mix(o,uFc*al,fo);
#elif defined(TONE_MAPPING)
 o=toneMapping(o);
#endif
 gl_FragColor=vec4(o,al);
#ifdef DIRECT

#ifdef OPAQUE_E
 gl_FragColor=linearToOutputTexel(vec4(o,1.));gl_FragColor.rgb=mix(gl_FragColor.rgb,C,Fd*(1.-fo)*(1.-${h?'gE':'0.'}));
#else
 gl_FragColor=linearToOutputTexel(vec4(o,1.));float k2=max(al,Fd);gl_FragColor=vec4(gl_FragColor.rgb+C*Fd*(1.-fo),k2);
#endif
 /* la brume s'ajoute après le réglage des couleurs, comme dans les autres matières */gl_FragColor.rgb=mix(gl_FragColor.rgb,uFc*gl_FragColor.a,fo);
#endif
}`;
/* en JS, L : les grandes nappes du lieu, PE : les petites (bains, cuves, vasques) */
const L=[],PE=[];let fixes=0;
const zone=(i,o)=>{UE.uEr.value[i].set(...o.rect);UE.uEd.value[i].set(...(o.rive||o.rect));UE.uEl.value[i].set(o.y,o.rond||0);UE.uEa.value[i].set(...o.abs);UE.uEs.value[i].set(...o.dif);UE.uEg.value[i].set(o.rides[1]*1.1,o.danse||0,o.reseau??1,o.petit?.22:1)};
/* petite eau claire, ronde (r) ou à angles droits (rect) */
export function vasque(g,{x,y,z,r=0,rect,rep=[.5,.52,.55],gouttes=0,vent=1,abs=[.5,.2,.18],dif=[.02,.04,.04]}){const q=rect||[x-r,z-r,x+r,z+r],w=q[2]-q[0],d=q[3]-q[1],m=Math.min(Math.max(w,d),4);return nappe(g,{petit:1,geo:r?new T.CircleGeometry(r,64):new T.PlaneGeometry(w,d),x:(q[0]+q[2])/2,y,z:(q[1]+q[3])/2,rect:q,rond:r,rides:[.35+.45*m,.2+.22*m,.9+.9*m,.05],pente:[.016*vent,.012*vent,.016*vent,.5],loin:.5+m*.6,abs,dif,danse:.1,reseau:.9,rep,gouttes})}
/* o : geo, y, rect [x0,z0,x1,z1], rides [tailles des trois tuiles, vitesse], pente [trois forces, taille des risées], loin (distance des choses reflétées), abs, dif, fond {t,b}, coques, plein (couleur d'une eau sans fond visible) */
export function nappe(g,o){fabrique();const u={tR:{value:null},tS:{value:tuile},tO:{value:null},uTm:{value:new T.Matrix4},uSm:UE.uSm,uSo:UE.uSo,uSc:UE.uSc,uFc:{value:new T.Color},uFo2:{value:new T.Vector2(1e6,2e6)},uOp:{value:new T.Vector3(...(o.plein||[0,0,0]))},uTa:{value:new T.Vector4(...o.rides)},uAm:{value:new T.Vector4(...o.pente)},uT:TEMPS,uD:{value:o.loin},uOm:{value:0},uCn:UE.uCn,uCo:UE.uCo,uCp:UE.uCp,tCw:UE.tCw,tCa:UE.tCa};const def={};if(!Q.fx)def.DIRECT=1;if(o.plein)def.OPAQUE_E=1;if(o.coques?.length)def.COQUES=1;if(o.bassin){def.BASSIN=1;u.uRe={value:new T.Vector4(...o.rect)}}if(o.petit){def.PETIT=1;u.uRe={value:new T.Vector4(...o.rect)};u.uMi={value:0};u.uRo={value:o.rond};u.uGo={value:o.gouttes};u.uRp={value:new T.Vector3(...o.rep)}}if(o.fond){def.FOND=1;u.uFo={value:o.fond.t};u.uFb={value:new T.Vector4(...o.fond.b)}}
 const m=new T.ShaderMaterial({uniforms:u,defines:def,vertexShader:VS(o.mer),fragmentShader:FS(o.mer),transparent:true,depthWrite:true,premultipliedAlpha:true,blending:/* addition au fond déjà dessiné, atténué par la part opaque */5,blendSrc:201,blendDst:205,toneMapped:true}),e=new T.Mesh(o.geo,m);if(!o.droit)e.rotation.x=-Math.PI/2;e.position.set(o.x||0,o.y,o.z||0);e.renderOrder=3;e.userData.feu=true;e.userData.nappe=o;if(!o.fond&&!o.mer)e.userData.plat=true;g.add(e);if(o.petit){PE.push(e);return e}L.push(e);
 if(o.rect&&!o.plein){zone(fixes++,o);UE.uEn.value=fixes}
 (o.coques||[]).slice(0,NCO).forEach((P,i)=>{/* P : contour à la ligne d'eau, un bord puis l'autre en sens inverse */const n=P.length/2,A=P.slice(0,n),B=P.slice(n).reverse(),M=A.map((a,j)=>[(a[0]+B[j][0])/2,(a[1]+B[j][1])/2,Math.hypot(a[0]-B[j][0],a[1]-B[j][1])/2]),p=M[0],q=M[n-1],l=Math.hypot(q[0]-p[0],q[1]-p[1])/2,c=[(p[0]+q[0])/2,(p[1]+q[1])/2],dx=(q[0]-p[0])/(2*l),dz=(q[1]-p[1])/(2*l);UE.uCo.value[i].set(...c,dx,dz);UE.uCp.value[i].set(l,Math.max(...M.map(m=>m[2]))+.02);const S=M.map(m=>(m[0]-c[0])*dx+(m[1]-c[1])*dz);for(let k=0;k<NPR;k++){const x=-l+2*l*k/(NPR-1);let j=0;while(j<n-2&&S[j+1]<x)j++;const f=Math.min(1,Math.max(0,(x-S[j])/(S[j+1]-S[j]||1)));UE.tCw.value.image.data[i*NPR+k]=T.DataUtils.toHalfFloat(M[j][2]*(1-f)+M[j+1][2]*f)}UE.tCw.value.needsUpdate=true;UE.uCn.value=i+1});return e}
export function vide(){L.length=PE.length=fixes=0;tient=null;UE.uEn.value=UE.uCn.value=0;for(const m of[GM,PM]){m.rt?.dispose();m.cop?.dispose();m.rt=m.cop=null;m.plein=false}}
/* soleil et brume du lieu, à chaque changement de lumière */
export function eclaire(sol,fog,ciel){UE.uSo.value.copy(sol.position).sub(sol.target.position).normalize();UE.uSc.value.set(sol.color.r,sol.color.g,sol.color.b).multiplyScalar(sol.intensity);UE.uEk.value.set(ciel.r,ciel.g,ciel.b);for(const e of[...L,...PE]){const u=e.material.uniforms;if(fog){u.uFc.value.copy(fog.color);u.uFo2.value.set(fog.near,fog.far)}}}
/* ---------- le miroir ---------- */
/* ce que l'on avait vu la dernière fois : le décor ne bouge pas, on ne redessine le miroir que si le regard change, et une image sur deux sur les appareils modestes */const GM={vu:new T.Matrix4,tour:0,plein:false,rt:null,cop:null},PM={vu:new T.Matrix4,tour:0,plein:false,rt:null,cop:null};let tient=null;const vc=new T.PerspectiveCamera,p4=new T.Vector4,q4=new T.Vector4,mt=new T.Matrix4,bx=new T.Box3,a=new T.Vector3,b=new T.Vector3,tl=new T.Vector2;
/* une boîte est hors de l'image si ses huit coins sont du même côté d'un bord */
function visible(b,m){const c=[1,1,1,1,1];for(let i=0;i<8;i++){q4.set(i&1?b.max.x:b.min.x,i&2?b.max.y:b.min.y,i&4?b.max.z:b.min.z,1).applyMatrix4(m);if(q4.x<q4.w)c[0]=0;if(q4.x>-q4.w)c[1]=0;if(q4.y<q4.w)c[2]=0;if(q4.y>-q4.w)c[3]=0;if(q4.w>0)c[4]=0}return!c.some(v=>v)}
/* Deux miroirs au plus par image : un pour la grande nappe la plus proche (il sert à toutes), un pour la petite eau la plus visible, resserré sur elle */
export function reflete(R,Sc,Ca,sol,cache=[]){if(!L.length&&!PE.length)return;Ca.updateMatrixWorld();mt.multiplyMatrices(Ca.projectionMatrix,Ca.matrixWorldInverse);const vue=mt.clone(),cy=Ca.position.y;let N=null,dm=1e9;
 for(const e of L){if(!e.visible||cy<=e.position.y)continue;bx.setFromObject(e);if(!visible(bx,vue))continue;const d=bx.distanceToPoint(Ca.position);if(d<dm){dm=d;N=e}}
 if(PE.length){const k=1/Math.tan(Ca.fov*Math.PI/360);let M=null,mm=0;const P=[];for(const e of PE){const o=e.userData.nappe,d=Ca.position.distanceTo(e.position),r=Math.max(o.rect[2]-o.rect[0],o.rect[3]-o.rect[1])/2;/* part de la hauteur de l'image */let t=r*k/Math.max(d,.2);e.userData.t=t;P.push(e);if(cy<=e.position.y+.01)continue;bx.setFromObject(e);if(!visible(bx,vue))continue;t*=Math.min(1,.25+(cy-e.position.y)/d);if(t>mm){mm=t;M=e}}
  /* seules les plus proches teintent ce qu'elles couvrent ; de loin, rien ne se voit */P.sort((a,b)=>b.userData.t-a.userData.t);let n=fixes;for(const e of P){if(n>=NZE)break;zone(n++,e.userData.nappe)}UE.uEn.value=n;
  /* on ne change de petite eau qu'une fois l'ancien reflet effacé */if(mm<.045)M=null;if(M!==tient){const u=tient?.material.uniforms.uMi;if(!u||u.value<=0){tient=M;PM.plein=false}}for(const e of PE){const u=e.material.uniforms.uMi,c=e===tient&&M===tient?Math.min(1,Math.max(0,(mm-.045)/.05)):0;u.value+=Math.max(-.12,Math.min(.12,c-u.value))}
  if(tient&&cy>tient.position.y+.01)miroir(R,Sc,Ca,sol,cache,tient,[tient],PM,vue,true)}
 if(N)miroir(R,Sc,Ca,sol,cache,N,L,GM,vue,false)}
function miroir(R,Sc,Ca,sol,cache,N,usage,S,vue,petit){if(Q.fx<2&&S.plein){S.tour++;if(S.tour&1||!Q.fx&&S.vu.equals(vue)&&S.tour<60)return}S.tour=0;S.vu.copy(vue);const y=N.position.y,o=sol.shadow;
 UE.uSm.value.copy(o.matrix);
 /* caméra symétrique, un peu plus ouverte pour que les rides trouvent de quoi refléter au bord */vc.matrixAutoUpdate=false;vc.near=Ca.near;vc.far=Ca.far;vc.fov=Ca.fov;vc.aspect=Ca.aspect;vc.updateProjectionMatrix();vc.projectionMatrix.elements[0]*=.9;vc.projectionMatrix.elements[5]*=.9;
 vc.matrix.set(1,0,0,0,0,-1,0,2*y,0,0,1,0,0,0,0,1).multiply(Ca.matrixWorld).multiply(mt.makeScale(-1,1,1));vc.matrixWorldNeedsUpdate=true;vc.updateMatrixWorld();
 const P=vc.projectionMatrix.elements;
 if(petit){/* on ne dessine que la part de l'image où se trouve l'eau, plus une marge */mt.multiplyMatrices(vc.projectionMatrix,vc.matrixWorldInverse);bx.setFromObject(N);let a0=9,a1=-9,b0=9,b1=-9;for(let i=0;i<4;i++){q4.set(i&1?bx.max.x:bx.min.x,y,i&2?bx.max.z:bx.min.z,1).applyMatrix4(mt);if(q4.w<=vc.near){a0=b0=-1;a1=b1=1;break}const u=q4.x/q4.w,v=q4.y/q4.w;a0=Math.min(a0,u);a1=Math.max(a1,u);b0=Math.min(b0,v);b1=Math.max(b1,v)}const m=.12*(a1-a0)+.01,n=.3*(b1-b0)+.02;a0=Math.max(-1,a0-m);a1=Math.min(1,a1+m);b0=Math.max(-1,b0-n);b1=Math.min(1,b1+n);if(a1-a0<.002||b1-b0<.002)return;const hx=(a1-a0)/2,hy=(b1-b0)/2,cx=(a0+a1)/2,cz=(b0+b1)/2;P[0]/=hx;P[8]=(P[8]+cx)/hx;P[5]/=hy;P[9]=(P[9]+cz)/hy}
 S.plein=true;const tm=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);
 /* rien de ce qui est sous l'eau n'entre dans le miroir : plan de coupe oblique (Lengyel 2005) */p4.set(0,1,0,-(y-(petit?.002:.01))).applyMatrix4(mt.copy(vc.matrixWorld).transpose());q4.set((Math.sign(p4.x)+P[8])/P[0],(Math.sign(p4.y)+P[9])/P[5],-1,(1+P[10])/P[14]);p4.multiplyScalar(2/p4.dot(q4));P[2]=p4.x;P[6]=p4.y;P[10]=p4.z+1;P[14]=p4.w;vc.projectionMatrixInverse.copy(vc.projectionMatrix).invert();
 R.getDrawingBufferSize(tl);const k=Q.fx>1?.7:Q.fx?.5:Q.t?.5:.34,c0=Q.fx>1?900:Q.fx?560:360,w=petit?Math.min(c0,tl.x):Math.max(8,Math.round(tl.x*k)),h=petit?Math.min(c0*.75|0,tl.y):Math.max(8,Math.round(tl.y*k)),vu=[];for(const e of[...L,...PE,...cache])if(e.visible){e.visible=false;vu.push(e)}let tex;
 if(Q.fx){if(!S.rt||S.rt.width!==w||S.rt.height!==h){S.rt?.dispose();S.rt=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,samples:Q.fx>1?4:0})}const c=R.getRenderTarget();R.setRenderTarget(S.rt);R.clear();Sc.userData.reflet?.(true);R.render(Sc,vc);Sc.userData.reflet?.(false);R.setRenderTarget(c);tex=S.rt.texture}
 else{/* sans effets, on dessine dans un coin de l'écran puis on copie : les programmes restent les mêmes, donc rien à préparer en double */if(!S.cop||S.cop.image.width!==w||S.cop.image.height!==h){S.cop?.dispose();const c=S.cop=new T.Texture({width:w,height:h});c.isFramebufferTexture=true;c.generateMipmaps=false;c.needsUpdate=true;c.minFilter=c.magFilter=T.LinearFilter}const x=R.getPixelRatio();R.setViewport(0,0,w/x,h/x);R.setScissor(0,0,w/x,h/x);R.setScissorTest(true);R.clear();Sc.userData.reflet?.(true);R.render(Sc,vc);Sc.userData.reflet?.(false);R.copyFramebufferToTexture(S.cop,new T.Vector2(0,0));R.setScissorTest(false);R.setViewport(0,0,tl.x/x,tl.y/x);tex=S.cop}
 for(const e of vu)e.visible=true;for(const e of usage){const u=e.material.uniforms;u.tR.value=tex;u.uTm.value.copy(tm)}for(const e of[...L,...PE]){const u=e.material.uniforms,d=o.map?.depthTexture;u.tO.value=d||null;u.uOm.value=d?1:0}UE.uSm.value.copy(o.matrix)}
