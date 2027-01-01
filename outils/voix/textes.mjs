// node textes.mjs : textes/<version>.json = [[livre,chapitre,verset(-1 = titre),texte]…], prêts à dire
import fs from'node:fs';import zlib from'node:zlib';
const R=new URL('../../',import.meta.url).pathname;globalThis.localStorage={getItem(){}};
let s=fs.readFileSync(R+'lecteur.js','utf8').replace(/import\.meta\.url/g,'"http://x/"').replace('const titre=','export const titre=')+'\nexport const regle=a=>{A=a};';fs.writeFileSync(R+'outils/voix/lt.tmp.mjs',s);const{propre,titre,regle}=await import(R+'outils/voix/lt.tmp.mjs');
const a=fs.readFileSync(R+'app-2.js','utf8'),LIV=eval(a.match(/LIV=(\[[^\]]*\]|'[^']*'\.split\('[^']*'\)|"[^"]*"\.split\("[^"]*"\))/)[1]),grille=JSON.parse(fs.readFileSync(R+'data/grille.json'));
regle({LIV,grille:Array.isArray(grille)?grille:Object.values(grille)[0]});
for(const v of process.argv.slice(2)){const L=[];for(let i=1;i<5;i++){const f=`${R}data/${v}-${i}.json`;if(!fs.existsSync(f))continue;const d=JSON.parse(fs.readFileSync(f));
  for(const[b,c,V]of d){const t=V.map(x=>typeof x==='string'?propre(x.split('¦').map(y=>y.replace(/^\d+\.\d+\|/,'')).join(' ')):'');if(!t.some(Boolean))continue;L.push([b,c,-1,titre(b,c)]);t.forEach((x,k)=>x&&L.push([b,c,k,x]))}}
  L.sort((x,y)=>x[0]-y[0]||x[1]-y[1]||x[2]-y[2]);fs.mkdirSync('textes',{recursive:true});fs.writeFileSync(`textes/${v}.json.gz`,zlib.gzipSync(JSON.stringify(L),{level:9}));console.log(v,L.length,L.reduce((n,x)=>n+x[3].length,0),'car.',JSON.stringify(L.filter(x=>x[2]<0).filter((_,i)=>[0,1,300,500].includes(i))))}
