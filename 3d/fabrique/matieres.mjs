/* Allège les matières photographiées (Poly Haven et ambientCG, CC0) en WebP, trois tailles, et note leur teinte moyenne.
   node matieres.mjs <originaux Poly Haven> <originaux déjà présents> <dossier 3d/t>. Il faut ffmpeg. */
import{execFile}from'node:child_process';import{promisify}from'node:util';import fs from'node:fs';import path from'node:path';
const x=promisify(execFile),[,,A,B,O]=process.argv,p=(...a)=>path.join(...a),ph=n=>[p(A,n+'_Diffuse.jpg'),p(A,n+'_nor_gl.jpg'),p(A,n+'_arm.jpg')],sc=n=>['diff','nor_gl','arm'].map(k=>p(A,n,'textures',n+'_'+k+'_1k.jpg'));
const L={/* nom: [fichiers, tailles] */
 pierre:[ph('sandstone_cracks'),3],rude:[ph('worn_rock_natural_01'),2],blocs:[ph('white_sandstone_blocks_02'),3],dalles:[ph('stone_floor'),3],roc:[ph('rock_face'),3],sol:[ph('dry_ground_rocks'),3],pre:[ph('rocky_terrain_02'),3],
 bois:[ph('raw_plank_wall'),3],debout:[ph('wood_planks_dirt'),3],poix:[ph('old_wood_floor'),3],cedre:[ph('oak_wood_planks'),3],vieux:[ph('weathered_brown_planks'),2],
 lin:[ph('rough_linen'),2],toile:[ph('hessian_230'),2],laine:[ph('curly_teddy_natural'),2],cuir:[ph('brown_leather'),2],
 ecorce:[['albedo.jpg','normal.png','arm.jpg'].map(f=>p(B,'japanese_camphor_bark',f)),2],
 rocher:[sc('namaqualand_boulders_01'),2],falaise:[sc('namaqualand_cliff_02'),2],buisson:[sc('shrub_02'),2],herbe:[sc('grass_medium_02'),2],branche:[sc('dry_branches_medium_01'),2],panier:[sc('wicker_basket_01'),2],
 boeuf:[[null,sc('bull_head')[1],null],2],buste:[[null,sc('marble_bust_01')[1],null],2]};
fs.mkdirSync(O,{recursive:true});const T=[];const moy={};
for(const[n,[f,k]]of Object.entries(L)){f.forEach((s,i)=>{if(!s)return;for(let q=0;q<k;q++){const t=[512,1024,2048][q],w=i===2?t/2:t;T.push(()=>x('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',s,'-vf',`scale=${w}:${w}:flags=lanczos`,'-frames:v','1','-c:v','libwebp','-quality',String([76,84,66][i]),'-compression_level','6',p(O,`${n}-${'anr'[i]}${q}.webp`)]))}});
 if(f[0])T.push(async()=>{const r=await x('ffmpeg',['-loglevel','error','-i',f[0],'-vf','scale=64:64:flags=area','-frames:v','1','-f','rawvideo','-pix_fmt','rgb24','-'],{encoding:'buffer'}),b=r.stdout,m=[0,0,0],l=c=>{c/=255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4};for(let i=0;i<b.length;i++)m[i%3]+=l(b[i])/(b.length/3);moy[n]=m.map(v=>+v.toFixed(4))})}
await Promise.all(Array.from({length:10},async()=>{while(T.length)await T.shift()()}));
fs.writeFileSync(p(O,'moyennes.js'),'/* teinte moyenne (linéaire) de chaque matière et nombre de tailles ; écrit par fabrique/matieres.mjs */\nexport const MOY='+JSON.stringify(moy)+';\nexport const TAILLES='+JSON.stringify(Object.fromEntries(Object.entries(L).map(([k,v])=>[k,v[1]])))+';\n');console.log(moy)
