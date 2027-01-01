"""Accélère Qwen3-TTS pour de grands lots : boucle directe pour les 15 codes fins de chaque pas, moins de mémoire gardée, décodage par petits groupes."""
import torch,torch.nn.functional as F
from types import SimpleNamespace
from qwen_tts.core.models.modeling_qwen3_tts import apply_rotary_pos_emb
def choisit(l,echant,temp,k):
    if not echant: return l.argmax(-1,keepdim=True)
    l=l.float()/temp;v,i=l.topk(min(k,l.shape[-1]));return i.gather(-1,torch.multinomial(v.softmax(-1),1))
def accelere(tts):
    T=tts.model.talker;P=T.code_predictor;M=P.model;G=P.config.num_code_groups;N=P.config.num_key_value_heads;H=P.config.head_dim;E=M.get_input_embeddings()
    @torch.inference_mode()
    def genere(inputs_embeds,do_sample=True,top_k=50,temperature=1.,top_p=1.,**_):
        assert top_p is None or top_p>=1
        B,x=inputs_embeds.shape[0],P.small_to_mtp_projection(inputs_embeds);R=P.config.num_attention_heads//N
        C=[x.new_empty(2,B,N,G+1,H) for _ in M.layers];cos,sin=M.rotary_emb(x,torch.arange(G+1,device=x.device)[None]);p=0;S=[]
        for g in range(G-1):
            n=x.shape[1];c,s=cos[:,p:p+n],sin[:,p:p+n]
            for L,kv in zip(M.layers,C):
                A=L.self_attn;y=L.input_layernorm(x);f=(B,n,-1,H);q,k=apply_rotary_pos_emb(A.q_norm(A.q_proj(y).view(f)).transpose(1,2),A.k_norm(A.k_proj(y).view(f)).transpose(1,2),c,s)
                kv[0][:,:,p:p+n]=k;kv[1][:,:,p:p+n]=A.v_proj(y).view(f).transpose(1,2);K,V=(z[:,:,:p+n].repeat_interleave(R,1) for z in kv)
                x=x+A.o_proj(F.scaled_dot_product_attention(q,K,V,is_causal=n>1).transpose(1,2).reshape(B,n,-1));x=x+L.mlp(L.post_attention_layernorm(x))
            p+=n;t=choisit(P.lm_head[g](M.norm(x[:,-1])),do_sample,temperature,top_k);S.append(t)
            if g<G-2: x=P.small_to_mtp_projection(E[g](t))
        return SimpleNamespace(sequences=torch.cat(S,1))
    P.generate=genere
    avant=T.model.forward
    def sobre(*a,output_hidden_states=None,**k):  # ne garde que le dernier état utile
        r=avant(*a,output_hidden_states=False,**k);r.hidden_states=(r.last_hidden_state[:,-1:].clone(),);return r
    T.model.forward=sobre
@torch.inference_mode()
def lit(tts,textes,ref,groupe=8,**k):
    """Comme generate_voice_clone ; ref = create_voice_clone_prompt(...)"""
    n=len(textes);it=list(ref)*n;D=tts._prompt_items_to_voice_clone_prompt(it)
    ids=tts._tokenize_texts([tts._build_assistant_text(t) for t in textes]);r=tts._tokenize_texts([tts._build_ref_text(ref[0].ref_text)])[0]
    C,_=tts.model.generate(input_ids=ids,ref_ids=[r]*n,voice_clone_prompt=D,languages=['French']*n,non_streaming_mode=False,**tts._merge_generate_kwargs(**k))
    c0=ref[0].ref_code[-50:];W=[None]*n;o=sorted(range(n),key=lambda i:len(C[i]))
    for j in range(0,n,groupe):
        g=o[j:j+groupe];w,sr=tts.model.speech_tokenizer.decode([{'audio_codes':torch.cat([c0.to(C[i].device),C[i]])} for i in g])
        for i,x in zip(g,w): W[i]=x[round(len(c0)/(len(c0)+len(C[i]))*len(x)):]
    return W,sr
