/* Cheveux et barbes tirés de l'outil « tête vivante » de Ben, brin par brin : cinq points par brin, en centièmes de mm.
   node tifs.mjs <dossier de tif.json> <nom=clé…> → tete-<nom>.tifs : deux nombres (cheveux, barbe), puis par brin 15 positions, 3 normale, largeur (µm) */
import fs from'node:fs';import zlib from'node:zlib';
const[,,D,...L]=process.argv,J=JSON.parse(fs.readFileSync(D+'/tif.json')),f=s=>{const b=Buffer.from(s,'base64');return new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))};
for(const x of L){const[nom,k]=x.split('='),P=[J[k].t,J[k].b].map(q=>q&&{n:Math.min(32000,q.m)/* rangé sur 16 bits */,c:f(q.c),w:f(q.w),v:f(q.n)}),n=P.map(q=>q?q.n:0),A=new Int16Array(2+19*(n[0]+n[1]));A.set(n);let o=2;for(const q of P)if(q)for(let i=0;i<q.n;i++){for(let j=0;j<15;j++)A[o++]=Math.round((q.c[i*15+j]-(j%3===1?1.6:0))*1e5);for(let j=0;j<3;j++)A[o++]=Math.round(q.v[i*3+j]*1e4);A[o++]=Math.round(q.w[i]*1e6)}
 fs.writeFileSync(new URL(`./tete-${nom}.tifs`,import.meta.url),zlib.gzipSync(Buffer.from(A.buffer),{level:9}));console.log(nom,n)}
