# Packs takes/*.wav into ../voice/*.mp3 with a JSON index of where each line starts. Run from tools/. Needs ffmpeg.
import json,subprocess,re,os,numpy as np,soundfile as sf
import sys;D=sys.argv[1] if len(sys.argv)>1 else 'takes';L=json.load(open('lines.json'));G={}
def grp(i):
    if re.match(r'^(w_|q\d|l\d)',i):return 'wrong'
    if re.match(r'^(b_|s\d)',i):return 'beast'
    if re.match(r'^(c_|c\d|o\d|n\d)',i):return 'court'
    if re.match(r'^(f_|t_|w\d)',i):return 'song'
    return 'gen'
for i in L:G.setdefault(grp(i),[]).append(i)
for g,ids in G.items():
    out=[];pos=0;m={}
    for i in ids:
        p=f'{D}/{i}.wav';s,r=sf.read(p if os.path.exists(p) else f'{D}/{i}.mp3');s=s/max(.05,np.sqrt(np.mean(s**2)))*.11
        m[i]=[pos/r,len(s)/r];out.append(s);out.append(np.zeros(int(r*.12)));pos+=len(s)+int(r*.12)
    sf.write(f'/tmp/{g}.wav',np.concatenate(out),24000)
    subprocess.run(['ffmpeg','-y','-v','error','-i',f'/tmp/{g}.wav','-af','highpass=f=60,equalizer=f=170:t=q:w=1:g=2,equalizer=f=3400:t=q:w=1.2:g=1.5,acompressor=threshold=-18dB:ratio=2.5:attack=8:release=120:makeup=1.6,volume=3dB,alimiter=limit=0.9:level=false','-ac','1','-b:a','64k',f'../voice/{g}.mp3'],check=True)
    d=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'../voice/{g}.mp3']))
    json.dump({k:[round(a*1.0,3),round(b+.04,3)] for k,(a,b) in m.items()},open(f'../voice/{g}.json','w'));print(g,len(ids),round(pos/24000,1),d,os.path.getsize(f'../voice/{g}.mp3')//1024,'KB')
