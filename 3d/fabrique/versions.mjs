/* Numérote les fichiers du mode 3D (?v=…) pour qu'un navigateur ne mélange jamais deux versions. À lancer avant chaque publication : node 3d/fabrique/versions.mjs */
import fs from'node:fs';import path from'node:path';import{createHash}from'node:crypto';import{fileURLToPath}from'node:url';
const R=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),lit=f=>fs.readFileSync(path.join(R,f),'utf8').replace(/\r\n/g,'\n'),h=s=>createHash('sha1').update(s).digest('hex').slice(0,8);
const J=[...fs.readdirSync(path.join(R,'3d')).filter(f=>f.endsWith('.js')).map(f=>'3d/'+f),'3d/t/moyennes.js'],nu=s=>s.replace(/(from\s*'\.[^'?]*\.js)\?v=[0-9a-f]+'/g,"$1'"),S=J.map(f=>nu(lit(f))),v=h(S.join('')+lit('lib/three/three.min.js')+['3d/m','3d/t','3d/l'].flatMap(d=>fs.readdirSync(path.join(R,d)).filter(f=>!f.endsWith('.js')).sort().map(f=>h(fs.readFileSync(path.join(R,d,f))))).join(''));
J.forEach((f,i)=>fs.writeFileSync(path.join(R,f),S[i].replace(/(from\s*'\.[^'?]*\.js)'/g,`$1?v=${v}'`)));
const ecrit=(f,r,x)=>{const s=lit(f);if(!r.test(s))throw Error('repère absent dans '+f);fs.writeFileSync(path.join(R,f),s.replace(r,x))};
ecrit('app-2.js',/mode3d\.js\?v=[0-9a-f]+/,'mode3d.js?v='+v);ecrit('index.html',/3d\/style\.css\?v=[0-9a-f]+/,'3d/style.css?v='+h(lit('3d/style.css')));ecrit('index.html',/app-2\.js\?v=[0-9a-f]+/,'app-2.js?v='+h(lit('app-2.js')));console.log('version',v);
