// Voix de synthèse dans le navigateur : Pocket TTS français de Kyutai (CC BY 4.0), converti en ONNX par Vincweb.
// Reçoit {t:'charge',base,ort} puis {t:'lis',id,texte} ou {t:'stop'} ; renvoie {t:'son',id,pcm}, {t:'fin',id}.
let M,main,flot,mimi,table,voix,jeton,T,prio=0,pret=null;
const tenseur=(type,d,f)=>new ort.Tensor(type,d,f);
function demi(b){const h=new Uint16Array(b),o=new Float32Array(h.length);for(let i=0;i<h.length;i++){const x=h[i],s=x>>15?-1:1,e=x>>10&31,m=x&1023;o[i]=e===0?s*m*2**-24:e===31?(m?NaN:s*Infinity):s*(1+m/1024)*2**(e-15)}return o}
async function prend(base,f,suivi){ // gardé par le navigateur pour les fois suivantes
  const u=base+f,c=self.caches?await caches.open('atlas-voix-1').catch(()=>null):null,d=c&&await c.match(u).catch(()=>null);
  if(d){const b=await d.arrayBuffer();suivi(b.byteLength);return b}
  const r=await fetch(u);if(!r.ok)throw Error(f+' '+r.status);const l=r.body.getReader(),m=[];let n=0;
  for(;;){const{done,value}=await l.read();if(done)break;m.push(value);n+=value.length;suivi(value.length)}
  const o=new Uint8Array(n);let p=0;for(const x of m){o.set(x,p);p+=x.length}
  if(c)await c.put(u,new Response(o,{headers:{'Content-Type':'application/octet-stream'}})).catch(()=>{});return o.buffer}
async function charge(base,lib,total){
  importScripts(lib+'ort.wasm.min.js');ort.env.wasm.wasmPaths=lib;ort.env.wasm.numThreads=self.crossOriginIsolated?Math.min(4,navigator.hardwareConcurrency||1):1;
  let n=0;const suivi=x=>{n+=x;postMessage({t:'charge',n,total})},F=f=>prend(base,f,suivi);
  const [m,tk,tb,v,a,b,c]=await Promise.all(['manifest.json','tokenizer.json','text_embeddings.f16','estelle.f16','flow_lm_main_int8.onnx','flow_lm_flow_int8.onnx','mimi_decoder_int8.onnx'].map(F));
  const dit=b=>JSON.parse(new TextDecoder().decode(b));M=dit(m);T=dit(tk).model.vocab;jeton=new Map(T.map((x,i)=>[x[0],i]));
  table=new Uint16Array(tb);voix=demi(v);const O={executionProviders:['wasm'],graphOptimizationLevel:'all'};
  main=await ort.InferenceSession.create(a,O);flot=await ort.InferenceSession.create(b,O);mimi=await ort.InferenceSession.create(c,O)}
function decoupe(s){ // Unigram : le découpage le plus probable, lettre par lettre en dernier recours
  const c=[...s.replace(/ /g,'▁')],n=c.length,B=new Array(n+1).fill(-1e9),P=new Array(n+1);B[0]=0;
  for(let i=0;i<n;i++){if(B[i]<=-1e9)continue;let w='';for(let j=i;j<n&&j<i+24;j++){if(j>i&&c[j]==='▁')break;w+=c[j];const k=jeton.get(w);
      if(k!==undefined&&B[i]+T[k][1]>B[j+1]){B[j+1]=B[i]+T[k][1];P[j+1]=[i,[k]]}}
    if(!jeton.has(c[i])&&B[i]-30>B[i+1]){B[i+1]=B[i]-30;P[i+1]=[i,[...new TextEncoder().encode(c[i])].map(o=>jeton.get(`<0x${o.toString(16).toUpperCase().padStart(2,'0')}>`))]}}
  const r=[];for(let i=n;i>0;i=P[i][0])r.unshift(...P[i][1]);return r}
function prepare(s){for(const[a,b]of Object.entries(M.replace_characters))s=s.split(a).join(b);
  s=s.replace(/;/g,',').replace(/\s+/g,' ').trim().replace(/([.!?…])\s*[,:]/g,'$1').replace(/\s+([,.])/g,'$1');if(!s)return'';
  s=s[0].toUpperCase()+s.slice(1);if(!/[.!?…]['’)\]]*$/.test(s))s=s.replace(/[,;:\-–— ]+$/,'')+'.';
  return s.split(' ').length<5&&M.pad_with_spaces_for_short_inputs?' '.repeat(8)+s:s}
const gauss=e=>e*Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(2*Math.PI*Math.random());
async function lis(id,texte,tour){
  const s=prepare(texte);if(!s)return;const ids=decoupe('▁'+s),D=M.conditioning_dim,mots=s.trim().split(' ').length;
  const em=new Uint16Array(ids.length*D);ids.forEach((k,i)=>em.set(table.subarray(k*D,k*D+D),i*D));
  const L=M.flow_layers.length,t=voix.length/L/2/1024,et={};for(let i=0;i<L;i++){et['cache_'+i]=tenseur('float32',voix.slice(i*t*2048,(i+1)*t*2048),[2,1,t,16,64]);et['offset_'+i]=tenseur('int64',BigInt64Array.of(BigInt(t)),[1])}
  const garde=(o,r)=>{for(const k in r)if(k.startsWith('out_'))o[k.slice(4)]=r[k]};
  garde(et,await main.run({sequence:tenseur('float32',new Float32Array(0),[1,0,32]),text_embeddings:tenseur('float32',demi(em.buffer),[1,ids.length,D]),...et}));
  const em0=tenseur('float32',new Float32Array(0),[1,0,D]),mi={};M.mimi_states.forEach((e,i)=>{const n=e.shape.reduce((a,b)=>a*b,1);
    mi['mimi_'+i]=e.dtype==='bool'?tenseur('bool',new Uint8Array(n).fill(e.key==='first'?1:0),e.shape):e.dtype==='int64'?tenseur('int64',new BigInt64Array(n),e.shape):tenseur('float32',new Float32Array(n),e.shape)});
  const max=Math.ceil((ids.length/M.tokens_per_second+M.gen_seconds_padding)*M.frame_rate),ec=Math.sqrt(M.temperature),apres=M.frames_after_eos??((mots<=4?3:1)+2);
  let lat=new Float32Array(32).fill(NaN),fin=-1,at=[],lot=3;
  const un=tenseur('float32',Float32Array.of(1),[1,1]),ze=tenseur('float32',Float32Array.of(0),[1,1]);
  const sors=async()=>{if(!at.length)return;const q=new Float32Array(at.length*32);at.forEach((x,i)=>q.set(x,i*32));const r=await mimi.run({latent:tenseur('float32',q,[1,at.length,32]),...mi});garde(mi,r);
    at=[];lot=8;const p=Float32Array.from(r[mimi.outputNames[0]].data);if(tour===prio)postMessage({t:'son',id,pcm:p},[p.buffer])};
  for(let k=0;k<max;k++){if(tour!==prio)return;
    const r=await main.run({sequence:tenseur('float32',lat,[1,1,32]),text_embeddings:em0,...et});garde(et,r);const[nc,ne]=main.outputNames;
    if(fin<0&&k>=M.min_frames_before_eos&&r[ne].data[0]>M.eos_threshold)fin=k;
    if(fin>=0&&k>=fin+apres)break;
    const x=Float32Array.from({length:32},()=>gauss(ec)),f=await flot.run({c:r[nc],s:ze,t:un,x:tenseur('float32',x,[1,32])}),d=f[flot.outputNames[0]].data;
    lat=x.map((v,i)=>v+d[i]);at.push(lat);if(at.length>=lot)await sors()}
  await sors()}
let file=Promise.resolve();
onmessage=({data:d})=>{
  if(d.t==='charge'){pret=charge(d.base,d.ort,d.total).then(()=>postMessage({t:'pret'}),e=>postMessage({t:'erreur',m:String(e&&e.message||e)}));return}
  if(d.t==='stop'){prio++;return}
  if(d.t==='jetons'){postMessage({t:'jetons',j:d.x.map(x=>decoupe('▁'+prepare(x)))});return}
  const tour=prio;file=file.then(async()=>{if(tour!==prio)return;try{await lis(d.id,d.texte,tour);if(tour===prio)postMessage({t:'fin',id:d.id})}catch(e){postMessage({t:'erreur',m:String(e&&e.message||e)})}})};
