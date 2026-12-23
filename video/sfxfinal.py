
import numpy as np, soundfile as sf, json
exec(open('sfxlab.py').read().split('# ---- keyboards ----')[0])
SR=48000
meta=json.load(open('src/meta.json'))
# thock keystrokes at the exact captured times
def key(big=False):
    d=0.14; n=int(SR*d); tt=np.arange(n)/SR
    f=rng.uniform(140,185)*(0.75 if big else 1.0)
    body=np.sin(2*np.pi*f*tt*(1-0.2*tt/d))*np.exp(-tt*48)
    thud=lp(rng.standard_normal(n),520)*np.exp(-tt*150)*0.7
    click=lp(hp(rng.standard_normal(n),1800),7000)*np.exp(-tt*700)*0.30
    return body*0.9+thud+click
keys=meta['keys']; total=max(keys)+0.6
buf=np.zeros(int(SR*total)); sent=meta['sentence']
for i,tk in enumerate(keys):
    ch=sent[i] if i<len(sent) else 'a'
    put(buf,key(big=(ch==' ')),tk,rng.uniform(0.75,1.0)*(1.0 if ch!=' ' else 1.1))
sf.write('public/sfx/typing_thock.wav',np.stack([norm(buf,0.5)]*2,1).astype(np.float32),SR)
# music: minimal pulse, 100 s
def mtof(m): return 440*2**((m-69)/12)
def padnote(m,d):
    tt=t(d); f=mtof(m); y=sum(np.sin(2*np.pi*f*(1+dt)*tt) for dt in (-0.003,0.0,0.003))+0.25*np.sin(4*np.pi*f*tt)
    return y*np.minimum(tt/1.2,1)*np.minimum((d-tt)/1.5,1)
def pluck(m,d=0.7):
    tt=t(d); f=mtof(m); y=(np.sin(2*np.pi*f*tt)+0.35*np.sin(4*np.pi*f*tt)*np.exp(-tt*6)+0.15*np.sin(6*np.pi*f*tt)*np.exp(-tt*10))*np.exp(-tt*2.6)*np.exp(-tt*5)
    return y*np.minimum(tt/0.004,1)
D=100; n=int(SR*D); L=np.zeros(n); R=np.zeros(n); spb=60/92; bar=4*spb
prog=[([45,52],[57,64,69,72]),([41,48],[53,60,65,69]),([48,55],[60,67,72,76]),([43,50],[55,62,67,71])]
nb=int(D/bar)+1
for b in range(nb):
    pads,arp=prog[b%4]; s=b*bar
    for m in pads:
        p=lp(padnote(m,bar+1.2),700); put(L,p,s,0.10); put(R,p,s,0.10)
    for k in range(8):
        m=arp[(k*3)%len(arp)] if k%2==0 else arp[(k*2+1)%len(arp)]+0
        pk=pluck(m); pan=0.3+0.4*((k%4)/3); at=s+k*spb/2
        put(L,pk,at,0.08*(1-pan)*2); put(R,pk,at,0.08*pan*2)
fade=np.ones(n); fi=int(SR*2); fo=int(SR*4); fade[:fi]=np.linspace(0,1,fi); fade[-fo:]=np.linspace(1,0,fo)
m=np.stack([L*fade,R*fade],1); m=m/np.max(np.abs(m))*0.6
sf.write('public/sfx/music_pulse.wav',m.astype(np.float32),SR)
print('ok',total)
