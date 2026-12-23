
import numpy as np, soundfile as sf, os
SR=48000; rng=np.random.default_rng(11)
os.makedirs('sfxlab',exist_ok=True)
def t(d): return np.arange(int(SR*d))/SR
def lp(x,fc):
    a=np.exp(-2*np.pi*fc/SR); y=np.zeros_like(x); s=0.0
    for i,v in enumerate(x): s=(1-a)*v+a*s; y[i]=s
    return y
def hp(x,fc): return x-lp(x,fc)
def bp(x,lo,hi): return lp(hp(x,lo),hi)
def put(buf,x,at,g=1.0):
    i=int(at*SR)
    if i>=len(buf): return
    e=min(len(buf),i+len(x)); buf[i:e]+=x[:e-i]*g
def norm(x,p=0.8): return x/(np.max(np.abs(x))+1e-9)*p
def save(name,x):
    if x.ndim==1: x=np.stack([x,x],1)
    sf.write('sfxlab/'+name+'.wav',x.astype(np.float32),SR)

# ---- keyboards ----
def key(kind,big=False):
    d=0.14; n=int(SR*d); tt=np.arange(n)/SR
    if kind=='thock':
        f=rng.uniform(140,185)*(0.75 if big else 1.0)
        body=np.sin(2*np.pi*f*tt*(1-0.2*tt/d))*np.exp(-tt*48)
        thud=lp(rng.standard_normal(n),520)*np.exp(-tt*150)*0.7
        click=lp(hp(rng.standard_normal(n),1800),7000)*np.exp(-tt*700)*0.30
        return body*0.9+thud+click
    if kind=='clack':
        return bp(rng.standard_normal(n),900,3400)*np.exp(-tt*150)*0.9+np.sin(2*np.pi*rng.uniform(1500,1900)*tt)*np.exp(-tt*130)*0.18
    return lp(rng.standard_normal(n),1100)*np.exp(-tt*115)*0.8+np.sin(2*np.pi*rng.uniform(190,250)*tt)*np.exp(-tt*85)*0.35
for name,kind,g in [('keys1_thock','thock',0.5),('keys2_clack','clack',0.4),('keys3_tap','tap',0.5)]:
    buf=np.zeros(int(SR*2.8)); at=0.1
    for i in range(30):
        put(buf,key(kind,big=(i%7==6)),at,rng.uniform(0.75,1.0))
        at+=rng.uniform(0.05,0.1)+(0.16 if i%9==8 else 0)
    save(name,norm(buf,g))

# ---- number moments (about 3 s: a count, then landing) ----
def tick():
    n=int(SR*0.02); tt=np.arange(n)/SR
    return lp(hp(rng.standard_normal(n),1500),4500)*np.exp(-tt*420)
buf=np.zeros(int(SR*3.0))
prog=np.linspace(0,1,16)
times=0.2+0.9*(1-(1-prog)**2.2)
for k,tm in enumerate(times): put(buf,tick(),tm,0.35+0.35*k/15)
tt=t(0.5); put(buf,np.sin(2*np.pi*95*tt)*np.exp(-tt*9)+np.sin(2*np.pi*190*tt)*np.exp(-tt*14)*0.3,1.15,0.5)
save('num1_ticks',norm(buf,0.45))

buf=np.zeros(int(SR*3.0)); tt=t(2.2)
chord=[261.63,329.63,392.0,493.88]
sw=sum(np.sin(2*np.pi*f*tt)+0.4*np.sin(2*np.pi*2*f*tt) for f in chord)
env=np.minimum(tt/0.9,1)**2*np.exp(-np.maximum(tt-1.0,0)*2.6)
sw=lp(sw,1800)*env
sh=lp(hp(rng.standard_normal(len(tt)),5000),9000)*env*0.05
put(buf,sw+sh,0.1,1.0)
tt2=t(0.4); put(buf,np.sin(2*np.pi*70*tt2)*np.exp(-tt2*12),1.0,0.35)
save('num2_swell',norm(buf,0.4))

buf=np.zeros(int(SR*3.0)); tt=t(1.8)
ping=(np.sin(2*np.pi*1174.7*tt)*np.exp(-tt*3.2)+0.5*np.sin(2*np.pi*1760*tt)*np.exp(-tt*4.5)+0.25*np.sin(2*np.pi*2349*tt)*np.exp(-tt*6))*np.minimum(tt/0.002,1)
put(buf,ping,1.0,0.7)
tt2=t(0.5); put(buf,np.sin(2*np.pi*80*tt2)*np.exp(-tt2*10),1.0,0.5)
save('num3_ping',norm(buf,0.4))

# ---- UI sets: click, transition, panel-in, logo ----
def ui_set(name,style):
    buf=np.zeros(int(SR*6.5))
    if style=='soft':
        tt=t(0.1); click=(lp(hp(rng.standard_normal(len(tt)),900),3200)*np.exp(-tt*320)+np.sin(2*np.pi*620*tt)*np.exp(-tt*90)*0.5)
        n=int(SR*0.7); tt=np.arange(n)/SR
        fc=np.interp(np.arange(n),[0,n*0.5,n],[500,2400,700])
        sw=np.zeros(n); a=np.exp(-2*np.pi*fc/SR); s=0.0; x=rng.standard_normal(n)
        for i in range(n): s=(1-a[i])*x[i]+a[i]*s; sw[i]=s
        sw*=np.sin(np.pi*tt/0.7)**2*0.8
        tt=t(0.35); pop=np.sin(2*np.pi*(440+120*tt/0.35)*tt)*np.exp(-tt*16)
        tt=t(2.0); logo=(np.sin(2*np.pi*392*tt)+0.6*np.sin(2*np.pi*587.3*tt)+0.4*np.sin(2*np.pi*784*tt))*np.exp(-tt*2.6)*np.minimum(tt/0.01,1)
        logo+=np.sin(2*np.pi*65*tt)*np.exp(-tt*4)*0.8
    else:
        tt=t(0.12); click=(np.sin(2*np.pi*2100*tt)*np.exp(-tt*220)+0.4*np.sin(2*np.pi*3150*tt)*np.exp(-tt*260)+np.sin(2*np.pi*140*tt)*np.exp(-tt*70)*0.5)
        n=int(SR*0.4); tt=np.arange(n)/SR
        x=rng.standard_normal(n); sw=lp(hp(x,1200),np.interp(np.arange(n),[0,n],[2500,9000]).mean())*np.sin(np.pi*tt/0.4)**2*0.6
        tt=t(0.5); pop=(np.sin(2*np.pi*880*tt)*np.exp(-tt*9)+0.4*np.sin(2*np.pi*1320*tt)*np.exp(-tt*12))*np.minimum(tt/0.003,1)
        tt=t(2.4); logo=sum(np.sin(2*np.pi*f*tt)*np.exp(-tt*r) for f,r in [(523.3,2.0),(659.3,2.4),(784,2.8),(1046.5,3.2)])*np.minimum(tt/0.004,1)+np.sin(2*np.pi*55*tt)*np.exp(-tt*3)*0.7
    for k,(snd,at,g) in enumerate([(click,0.1,0.8),(sw,1.1,0.6),(pop,2.3,0.6),(logo,3.4,0.7)]): put(buf,snd,at,g)
    save(name,norm(buf,0.5))
ui_set('ui1_soft','soft'); ui_set('ui2_glass','glass')

# ---- music beds, 14 s ----
def mtof(m): return 440*2**((m-69)/12)
def padnote(m,d,vib=0.0):
    tt=t(d); f=mtof(m); y=sum(np.sin(2*np.pi*f*(1+dt)*tt) for dt in (-0.003,0.0,0.003))+0.25*np.sin(4*np.pi*f*tt)
    return y*np.minimum(tt/1.2,1)*np.minimum((d-tt)/1.5,1)
def pluck(m,d=1.6,bright=1.0):
    tt=t(d); f=mtof(m); y=(np.sin(2*np.pi*f*tt)+0.35*bright*np.sin(4*np.pi*f*tt)*np.exp(-tt*6)+0.15*np.sin(6*np.pi*f*tt)*np.exp(-tt*10))*np.exp(-tt*2.6)
    return y*np.minimum(tt/0.004,1)
D=14; n=int(SR*D)
# M1 warm ambient: slow pad chords + sparse piano-like plucks
L=np.zeros(n); R=np.zeros(n)
chords=[[48,55,64,71],[45,52,60,67],[41,48,57,64],[43,50,59,66]]
for b,ch in enumerate(chords):
    for m in ch:
        p=lp(padnote(m,4.6),1600); put(L,p,b*3.4,0.05); put(R,p,b*3.4,0.05)
mel=[(0.8,76),(2.4,72),(4.2,74),(6.0,71),(7.9,69),(9.6,72),(11.2,76)]
for at,m in mel:
    pk=pluck(m); put(L,pk,at,0.10); put(R,pk,at+0.012,0.10)
fade=np.ones(n); fade[:int(SR*1.2)]=np.linspace(0,1,int(SR*1.2)); fade[-int(SR*2):]=np.linspace(1,0,int(SR*2))
save('music1_warm',np.stack([L*fade,R*fade],1)*0+norm(np.stack([L*fade,R*fade],1),0.5))
# M2 minimal pulse: muted 8th plucks
L=np.zeros(n); R=np.zeros(n); spb=60/92
arp=[57,64,69,72,69,64,60,67,72,76,72,67]
for k in range(int(D/(spb/2))):
    m=arp[k%len(arp)]; pk=pluck(m,0.7)*np.exp(-t(0.7)*5); pan=0.3+0.4*((k%4)/3)
    put(L,pk,k*spb/2,0.08*(1-pan)*2); put(R,pk,k*spb/2,0.08*pan*2)
for b in range(4):
    for m in ([45,52] if b%2==0 else [41,48]):
        p=lp(padnote(m,4.0),700); put(L,p,b*3.3,0.10); put(R,p,b*3.3,0.10)
save('music2_pulse',np.stack([L*fade,R*fade],1)*0+norm(np.stack([L*fade,R*fade],1),0.5))
# M3 airy drone with bells
L=np.zeros(n); R=np.zeros(n)
for m in (36,43,48):
    p=lp(padnote(m,D),500); put(L,p,0,0.12); put(R,p,0,0.12)
tt=t(D); shimmer=lp(hp(rng.standard_normal(len(tt)),3000),8000)*(0.5+0.5*np.sin(2*np.pi*tt/7))*0.02
L+=shimmer; R+=shimmer[::-1]
for at,m in [(1.5,84),(4.5,88),(7.5,86),(10.5,91)]:
    b=sum(np.sin(2*np.pi*mtof(m)*k*t(3.0))*np.exp(-t(3.0)*r) for k,r in [(1,1.6),(2.76,2.5)])*0.07
    put(L,b,at,1.0); put(R,b,at+0.02,1.0)
save('music3_airy',np.stack([L*fade,R*fade],1)*0+norm(np.stack([L*fade,R*fade],1),0.5))
print('done')
