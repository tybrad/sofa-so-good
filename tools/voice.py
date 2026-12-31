# python voice.py takes lines.json [tries]: Chester via Chatterbox. Each take is transcribed (right words?) and accent-scored (still British?); best kept.
import torch,time,json,os,re,sys,difflib,soundfile as sf,librosa,numpy as np
torch.set_num_threads(2)
from chatterbox.tts import ChatterboxTTS
from transformers import WhisperProcessor,WhisperForConditionalGeneration
from speechbrain.inference.classifiers import EncoderClassifier
O,LP=sys.argv[1:3];K=int(sys.argv[3]) if len(sys.argv)>3 else 3;os.makedirs(O,exist_ok=True);L=json.load(open(LP));E=.75
m=ChatterboxTTS.from_local('cb','cpu');m.prepare_conditionals('chester_ref.wav',exaggeration=E)

P=WhisperProcessor.from_pretrained('wh');W=WhisperForConditionalGeneration.from_pretrained('wh');A=EncoderClassifier.from_hparams(source='acc',savedir='acc_s')
lab=[A.hparams.label_encoder.decode_torch(torch.tensor([i]))[0] for i in range(16)];NA=[i for i,l in enumerate(lab) if l in('us','canada')]
spoken=lambda t:t.replace('______','... blank').replace('Play-Doh','Play Dough').replace('MOO','moo').replace('Baa Baa','Bah, bah,').replace('Frankensong!','Franken-song!').replace('Asked and answered!','Asked, and answered!').replace('"','')
norm=lambda s:''.join(re.sub(r'[^a-z0-9 ]','',s.lower().replace('defence','defense').replace('baabaa','bahbah').replace('favour','favor').replace('apologise','apologize').replace('honour','honor').replace('______','blank')).split())
R=json.load(open(O+'/log.json')) if os.path.exists(O+'/log.json') else {}
t0=time.time();aud=0
for rnd in range(K):
    q=[i for i in L if R.get(i,{}).get('text')!=L[i] or (R[i]['n']<=rnd and (R[i]['w']<.88 or R[i]['score']<.8))]
    print('ROUND',rnd,len(q),flush=True)
    for c,i in enumerate(q):
        torch.manual_seed(1000*rnd+hash(i)%997)
        w=m.generate(spoken(L[i]),exaggeration=E,cfg_weight=.35,temperature=.8)
        x=w.squeeze().float().numpy();ix=np.where(np.abs(x)>.012)[0]
        if len(ix)<2000: continue
        x=x[max(0,ix[0]-700):ix[-1]+2600];y=librosa.resample(x,orig_sr=m.sr,target_sr=16000);d=len(x)/m.sr;aud+=d
        h=P.batch_decode(W.generate(P(y,sampling_rate=16000,return_tensors='pt').input_features,max_new_tokens=90),skip_special_tokens=True)[0]
        a=norm(L[i]);ws=difflib.SequenceMatcher(None,a,norm(h)).ratio()
        if not 4<len(a)/d<23: ws-=.25
        pr=torch.softmax(A.classify_batch(torch.tensor(y)[None])[0][0]*8,0);na=float(pr[NA].sum()) if d>1.6 else .4
        s=ws-.3*na;o=R.get(i,{});n=o.get('n',0)+1 if o.get('text')==L[i] else 1
        if o.get('text')!=L[i] or s>o['score']: sf.write(f'{O}/{i}.wav',x,m.sr);R[i]=dict(text=L[i],w=round(ws,3),na=round(na,2),score=round(s,3),heard=h,d=round(d,2),n=n)
        else: o['n']=n
        if c%5==4 or c==len(q)-1: json.dump(R,open(O+'/log.json','w'));print(rnd,c+1,'/',len(q),'audio',round(aud),'s in',round(time.time()-t0),flush=True)
print('DONE')
