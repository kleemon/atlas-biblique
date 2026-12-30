/* Allège les objets numérisés de Poly Haven (CC0) : node scans.mjs <dossier des originaux> <dossier 3d/m> */
import{lods,litGltf,fusionne}from'./commun.mjs';import path from'node:path';
const[,,src,out]=process.argv,g=(n,k)=>litGltf(path.join(src,n+'.gltf'),k);
const un=(n,nom,c)=>{const R=g(n);lods(out,nom,fusionne(Object.values(R).map(x=>x.m)),c)};
un('bull_head','tete-boeuf',[17000,7000,2200]);un('marble_bust_01','buste',[17400,7000,2200]);
un('wicker_basket_01','panier',[20000,7000,2200]);
un('namaqualand_cliff_02','falaise',[150000,45000,12000]);
for(const[n,p,c]of[['namaqualand_boulders_01','rocher',[14000,4000,900]],['shrub_02','buisson',[8000,4000,2000]],['grass_medium_02','herbe',[1600,800,400]],['dry_branches_medium_01','branche',[5000,2000,600]]]){let i=0;for(const x of Object.values(g(n)))lods(out,p+'-'+'abcdef'[i++],x.m,c,p==='buisson'||p==='herbe'?[.05,.15,.4]:undefined)}
