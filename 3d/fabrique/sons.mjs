/* Monte les extraits sonores du mode 3D à partir des enregistrements d'origine (voir 3d/s/SOURCES.md) : node 3d/fabrique/sons.mjs <dossier des originaux>. Demande ffmpeg. */
import{execFileSync as x}from'node:child_process';import path from'node:path';import{fileURLToPath}from'node:url';
const D=process.argv[2],S=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../s'),SR=44100;
const lit=(f,t,d,af,ch=1)=>{const b=x('ffmpeg',['-loglevel','error','-ss',''+t,'-t',''+d,'-i',path.join(D,f),'-ac',''+ch,'-ar',''+SR,'-af',af,'-f','f32le','-'],{maxBuffer:1e9});return new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))};
const norme=(p,v)=>{let m=0;for(const q of p)m=Math.max(m,Math.abs(q));return p.map(q=>q*v/m)};
const fond=(p,a,b)=>{const n=a*SR|0,k=b*SR|0,L=p.length;for(let i=0;i<n;i++)p[i]*=i/n;for(let i=0;i<k;i++)p[L-1-i]*=i/k;return p};
/* entre les notes, le souffle de l'enregistrement est abaissé */
const porte=(p,s)=>{let e=0,g=0,m=0;const o=p.slice();for(let i=0;i<p.length;i++){e=Math.max(Math.abs(p[i]),e*.9985);if(e>m)m=e}e=0;for(let i=0;i<p.length;i++){e=Math.max(Math.abs(p[Math.min(p.length-1,i+220)]),e*.9985);const v=Math.min(1,(e/m/s)**3);g+=(v-g)*.01;o[i]=p[i]*g}return o};
const ecrit=(nom,p,ch,debit)=>x('ffmpeg',['-y','-loglevel','error','-f','f32le','-ar',''+SR,'-ac',''+ch,'-i','-','-map_metadata','-1','-b:a',debit,path.join(S,nom+'.mp3')],{input:Buffer.from(p.buffer,p.byteOffset,p.byteLength)});
/* vagues : deux passages superposés, pour qu'on n'entende pas une vague seule aller et venir comme une respiration ; 36 s qui tournent sans raccord, plus une seconde de marge */
{const L=36,X=3,af='highpass=f=70,lowpass=f=7500',A=lit('vagues.mp3',38,L+X,af,2),B=lit('vagues.mp3',151.7,L+X,af,2),n=L*SR,m=X*SR,y=new Float32Array((L+1)*SR*2);for(let i=0;i<n;i++)for(let c=0;c<2;c++){const f=k=>A[k*2+c]+.8*B[k*2+1-c];y[i*2+c]=i<m?f(i)*Math.sqrt(i/m)+f(n+i)*Math.sqrt(1-i/m):f(i)}for(let i=0;i<SR*2;i++)y[n*2+i]=y[i];ecrit('vagues',norme(y,.8),2,'96k')}
/* coque : corde qui grince, ralentie de moitié environ pour donner le poids d'une grosse charpente */
[[95.4,1.1],[49.8,1.5],[3.6,.8],[53.4,1],[99.3,.8],[29.7,.6],[55.8,.95]].forEach(([t,d],i)=>ecrit('coque-'+i,fond(norme(lit('corde.ogg',t,d,`asetrate=48000*.55,aresample=${SR},highpass=f=60,lowpass=f=1500`),.8),.05,.35),1,'64k'));
/* tourterelle : les oiseaux aigus qui chantent en même temps sont retirés */
[[.4,8.0],[23.2,5.6],[45.6,5.2]].forEach(([t,d],i)=>ecrit('tourterelle-'+i,fond(norme(lit('tourterelle.ogg',t,d,'highpass=f=180,lowpass=f=1500,lowpass=f=1700,afftdn=nr=14:nf=-38'),.8),.35,.5),1,'64k'));
[[.5,1.75],[12.3,1.9],[18.7,1.8],[25.5,2.4],[31.7,2.4]].forEach(([t,d],i)=>ecrit('chardonneret-'+i,fond(norme(lit('chardonneret.mp3',t,d,'highpass=f=3000,highpass=f=2800,afftdn=nr=16:nf=-50'),.8),.12,.25),1,'80k'));
[[2.55,.85],[5.9,1.15],[7.3,.85],[8.8,.8],[12.3,.75],[14.9,.95]].forEach(([t,d],i)=>ecrit('verdier-'+i,fond(norme(porte(lit('verdier.ogg',t,d,'highpass=f=3400,highpass=f=3400,lowpass=f=5600,lowpass=f=5600'),.55),.8),.08,.15),1,'80k'));
