"""Prépare les fichiers audio de l'atlas biblique avec Qwen3-TTS.
  python voix_pc.py --voix 6 --chapitres 0:0-0:2        essai
  python voix_pc.py --voix 6,7b,11                      toute la version, reprend où elle s'est arrêtée
Pause : créer un fichier PAUSE à côté du programme (la carte graphique est libérée) ; le supprimer pour reprendre. Ctrl+C : rien n'est perdu."""
import argparse,gzip,json,os,re,sys,time,gc,difflib,unicodedata
from pathlib import Path
from rapide import accelere,lit
import numpy as np,soundfile as sf,torch,av
I=Path(__file__).resolve().parent;SR=24000
T="Au commencement, Dieu créa les cieux et la terre. La terre était informe et vide : il y avait des ténèbres à la surface de l'abîme, et l'esprit de Dieu se mouvait au-dessus des eaux."
F=" Dieu appela la lumière jour, et il appela les ténèbres nuit. Ainsi, il y eut un soir, et il y eut un matin : ce fut le premier jour."
M=" Dieu dit : Que la lumière soit ! Et la lumière fut. Dieu vit que la lumière était bonne ; et Dieu sépara la lumière d'avec les ténèbres."
REF={'6':T+M+F,'7b':T+F,'11':T+F}
a=argparse.ArgumentParser();a.add_argument('--voix',default='6');a.add_argument('--version',default='lsg');a.add_argument('--chapitres');a.add_argument('--lot',type=int,default=64);a.add_argument('--places',type=int,default=60000,help='mémoire : pas gardés en même temps');a.add_argument('--decodage',type=int,default=8);a.add_argument('--ecoute',type=int,default=16);a.add_argument('--fenetre',type=int,default=1200);a.add_argument('--appareil',default='cuda:0');a.add_argument('--sans-controle',action='store_true');a=a.parse_args()
L=json.load(gzip.open(I/f'textes/{a.version}.json.gz','rt',encoding='utf8'));CH={}
for b,c,v,t in L: CH.setdefault((b,c),[]).append((v,t))
if a.chapitres:
    d,f=[tuple(map(int,x.split(':'))) for x in a.chapitres.split('-')];CH={k:v for k,v in CH.items() if d<=k<=f}
cpu=a.appareil=='cpu';tts=asr=None
def charge():
    global tts,asr
    if tts: return
    from qwen_tts import Qwen3TTSModel
    tts=Qwen3TTSModel.from_pretrained(os.environ.get('QWEN','Qwen/Qwen3-TTS-12Hz-1.7B-Base'),device_map=a.appareil,dtype=torch.bfloat16,attn_implementation='sdpa')
    accelere(tts)
    if not a.sans_controle:
        from transformers import pipeline
        asr=pipeline('automatic-speech-recognition',os.environ.get('WHISPER','openai/whisper-large-v3-turbo'),device=a.appareil,dtype=torch.float32 if cpu else torch.float16)
def decharge():
    global tts,asr;tts=asr=None;gc.collect()
    if not cpu: torch.cuda.empty_cache()
def pause():
    if (I/'PAUSE').exists():
        print('en pause, carte graphique libérée',flush=True);decharge()
        while (I/'PAUSE').exists(): time.sleep(5)
        print('reprise',flush=True);return True
NU='zéro un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize dix-sept dix-huit dix-neuf'.split();ND='- - vingt trente quarante cinquante soixante'.split()
def nombre(n):
    if n<20: return NU[n]
    if n<100:
        d,u=divmod(n,10)
        if d in(7,9): d-=1;u+=10
        b='quatre-vingt' if d==8 else ND[d];return b+('s' if d==8 and not u else '')+('' if not u else ' et ' if u in(1,11) and d<8 else '-')+(NU[u] if u else '')
    if n<1000:
        c,u=divmod(n,100);return('' if c==1 else NU[c]+' ')+'cent'+('s' if c>1 and not u else '')+(' '+nombre(u) if u else '')
    if n<10**6:
        m,u=divmod(n,1000);return('' if m==1 else nombre(m)+' ')+'mille'+(' '+nombre(u) if u else '')
    return str(n)
def chiffres(t):  # la relecture écrit « 910 » pour « neuf cent dix »
    t=re.sub(r'(?<=\d)[ \u00a0\u202f.](?=\d{3}\b)','',t);t=re.sub(r'\b1(er|re|ère)\b',lambda m:'premier' if m[1]=='er' else 'première',t);return re.sub(r'\d+',lambda m:' '+nombre(int(m[0]))+' ',t)
mots=lambda s:re.findall(r'[a-z]+',unicodedata.normalize('NFD',s.lower().replace('œ','oe')).encode('ascii','ignore').decode())
def accord(x,y):  # lettres communes : tolère « il y eut » / « il eut »
    x,y=''.join(mots(x)),''.join(mots(chiffres(y)));return difflib.SequenceMatcher(None,x,y,autojunk=False).ratio() if x else 1
def coupe(x):  # retire les silences du début et de la fin
    n=240;e=np.sqrt(np.convolve(x**2,np.ones(n)/n,'same'));k=np.flatnonzero(e>max(.004,e.max()*.012));return x[max(0,k[0]-480):k[-1]+1440] if len(k) else x[:0]
def lot(textes,ref,graine):
    torch.manual_seed(graine);w,r=lit(tts,textes,ref,a.decodage,max_new_tokens=int(max(map(len,textes))*2.2)+60)
    assert r==SR;return[coupe(np.asarray(x,np.float32)) for x in w]
def note(textes,sons):  # 0 à 1 ; durée plausible et texte retrouvé
    N=[]
    for t,x in zip(textes,sons): v=len(t)/max(.1,len(x)/SR);N.append(1. if 5<v<24 or len(t)<25 and .3<len(x)/SR<5 else .2)
    if asr:
        def relit(l,n): return asr([{'raw':sons[i],'sampling_rate':SR} for i in l],batch_size=n,generate_kwargs={'language':'french','task':'transcribe','num_beams':1},return_timestamps=max(len(sons[i]) for i in l)>29*SR)
        R=relit(range(len(sons)),a.ecoute) if sons else [];A=[accord(t,r['text']) for t,r in zip(textes,R)]
        for i,t in enumerate(textes):  # en groupe la relecture se trompe parfois : on réécoute seul avant de refaire
            if A[i]<.9<=N[i]: A[i]=max(A[i],accord(t,relit([i],1)[0]['text']))
        N=[min(n,x) for n,x in zip(N,A)]
    return N
def ecrit(p,x):
    p.parent.mkdir(parents=True,exist_ok=True);tmp=p.with_suffix('.tmp');y=(np.clip(x,-1,1)*32767).astype(np.int16)
    with av.open(str(tmp),'w',format='webm') as o:
        s=o.add_stream('libopus',rate=48000,layout='mono');s.codec_context.bit_rate=16000;s.codec_context.options={'vbr':'on','application':'audio','frame_duration':'60','cutoff':'12000'}
        R=av.AudioResampler(format='s16',layout='mono',rate=48000)
        for i in range(0,len(y),SR):
            f=av.AudioFrame.from_ndarray(y[None,i:i+SR],format='s16',layout='mono');f.sample_rate=SR;f.pts=i
            for g in R.resample(f):
                for q in s.encode(g): o.mux(q)
        for g in R.resample(None):
            for q in s.encode(g): o.mux(q)
        for q in s.encode(None): o.mux(q)
    os.replace(tmp,p)
for V in a.voix.split(','):
    S=I/'sortie'/V/a.version;todo=[k for k in sorted(CH) if not (S/f'{k[0]}/{k[1]}.webm').exists()];print(f'voix {V} : {len(todo)} chapitres à faire',flush=True);ref=None;gain=None;z0=time.time();fait=car=0.;reste=sum(len(t) for k in todo for _,t in CH[k])
    while todo:
        if pause(): ref=None
        charge()
        if ref is None:
            ref=tts.create_voice_clone_prompt(ref_audio=str(I/f'ref/{V}.wav'),ref_text=REF[V],x_vector_only_mode=False);x=sf.read(I/f'ref/{V}.wav')[0];gain=.075/np.sqrt((x[np.abs(x)>.01]**2).mean())
        W=[];n=0
        while todo and (not W or n+len(CH[todo[0]])<=a.fenetre): W.append(todo.pop(0));n+=len(CH[W[-1]])
        U=sorted([(k,i) for k in W for i in range(len(CH[k]))],key=lambda u:len(CH[u[0]][u[1]][1]));B={}
        encours=U
        for essai in range(4):
            rate=[]
            j=0
            while j<len(encours):
                n=1;pas=ref[0].ref_code.shape[0]+90
                while n<a.lot and j+n<len(encours) and (n+1)*(pas+int(len(CH[encours[j+n][0]][encours[j+n][1]][1])*1.3))<=a.places: n+=1
                g=encours[j:j+n];t=[CH[k][i][1] for k,i in g];x=lot(t,ref,1000*essai+j+7);j+=n
                if not cpu: torch.cuda.empty_cache()
                for u,y,s in zip(g,x,note(t,x)):
                    if u not in B or s>B[u][1]: B[u]=(y,s)
                    if B[u][1]<.9: rate.append(u)
                if (I/'PAUSE').exists() and pause(): charge();ref=tts.create_voice_clone_prompt(ref_audio=str(I/f'ref/{V}.wav'),ref_text=REF[V],x_vector_only_mode=False)
            encours=rate
            if not rate: break
        for k in W:
            P=[];d=[];m=0
            for i,(v,t) in enumerate(CH[k]):
                y=B[(k,i)][0];y=y*gain;c=np.abs(y).max() if len(y) else 0;y=y/max(1,c/.95);d.append([v,round(m/SR,2)]);b=np.zeros(int(SR*(.7 if v<0 else .42)),np.float32);P+=[y,b];m+=len(y)+len(b)
            ecrit(S/f'{k[0]}/{k[1]}.webm',np.concatenate(P));(S/f'{k[0]}/{k[1]}.json').write_text(json.dumps(d,separators=(',',':')));fait+=m/SR;car+=sum(len(t) for _,t in CH[k])
            D=[[k[0],k[1],CH[k][i][0],round(B[(k,i)][1],2),CH[k][i][1]] for i in range(len(CH[k])) if B[(k,i)][1]<.9]
            if D:
                with open(S/'douteux.jsonl','a',encoding='utf8') as f: f.writelines(json.dumps(x,ensure_ascii=False)+'\n' for x in D)
        e=time.time()-z0;print(f'{V} jusqu\'à {W[-1]} : {fait/3600:.2f} h de son en {e/60:.1f} min, {fait/e:.1f} fois la vitesse de lecture ; douteux {sum(s<.9 for _,s in B.values())}/{len(B)} ; reste environ {(reste-car)/max(car,1)*e/3600:.1f} h',flush=True)
print('terminé')
