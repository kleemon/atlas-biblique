/* Vrai pouce : la maille d'origine en fait un cylindre qui s'amincit. On sculpte, sur le corps droit, l'articulation du milieu, le creux avant et après,
   la dernière phalange large et charnue, l'ongle et son bourrelet, les plis du dessus. Mesures en mètres pour un homme de 1,72 m. */
import*as C from'./corps.mjs';const{nrm,cro,sca,sub}=C,H=Math.hypot,G=(d,l)=>Math.exp(-d*d/l/l),bo=x=>x<0?0:x>1?1:x,pe=(a,b,x)=>{x=bo((x-a)/(b-a));return x*x*(3-2*x)};
/* repère du pouce droit au repos : a = articulation du milieu, t = vers le bout, n = côté de l'ongle, u = travers */
export function repere(B,c){const a=B['finger1-3.'+c].a,e=B['finger1-3.'+c].b,t=nrm(sub(e,B['finger1-2.'+c].a)),n=C.dosPouce(B,c);return{a,t,n,u:cro(t,n),l:H(...sub(e,a))}}
/* écarts du corps droit P (Q : ses faces), en mètres */
export function pouces(P,B,o,Q){const N=C.normalesQ(P,Q);const D=new Float32Array(P.length),k=o.taille/1.72*(o.femme?.86:1);for(const c of['L','R']){const r=repere(B,c),L=r.l;for(let i=0;i<P.length;i+=3){const d=[P[i]-r.a[0],P[i+1]-r.a[1],P[i+2]-r.a[2]];if(H(...d)>.05)continue;const s=sca(d,r.t),u=sca(d,r.u),h=sca(d,r.n);if(s<-.034||H(u,h)>.020)continue;
 const m=pe(-.034,-.022,s),q=s/L,g=N[i]*r.n[0]+N[i+1]*r.n[1]+N[i+2]*r.n[2],dos=pe(-.1,.75,g),pa=pe(-.1,.75,-g);
 /* largeur : creux de la phalange, articulation, dernière phalange évasée */let fu=1-.09*G(s+.019*k,.009*k)+.09*G(s+.001*k,.0065*k)+.20*G(q-.60,.34);
 /* épaisseur : bosse de l'articulation sur le dessus, pulpe charnue dessous, pli de flexion */let dh=dos*k*(.0011*G(s+.001*k,.006*k)-.0006*G(s+.016*k,.008*k))-pa*k*(.0019*G(q-.58,.30)-.0008*G(s+.0005*k,.003*k));
 /* plis du dessus de l'articulation */const fl=pe(.35,.8,g);for(const[z,f]of[[-.0040,.6],[-.0006,1],[.0028,.7]])dh-=fl*k*.00032*f*G(s-z*k-.0006*Math.sin(u*900+z*4000),.0010*k);
 /* ongle : plaque bombée, sillon autour, bourrelet de peau à sa base et sur les côtés */const U=u*fu,b=.0066*k,x=U/b,y=(q-.75)/.25,e=(Math.abs(x)**2.6+Math.abs(y)**2.6)**(1/2.6),on=pe(.25,.6,g);if(on){const libre=pe(.55,.9,y);dh+=on*k*(-.00045*G(e-1.0,.13)*(1-libre)+.00060*G(e-1.32,.20)*(1-libre)+.00045*pe(1,.7,e)+.0006*libre*pe(1.05,.85,Math.abs(x))*pe(1.3,1.05,y))}
 for(let j=0;j<3;j++)D[i+j]=m*(r.u[j]*u*(fu-1)+r.n[j]*dh)}}return D}
