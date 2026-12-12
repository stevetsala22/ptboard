# Musica libera da diritti generata da noi (120 BPM, Am-F-C-G). Uso: python3 music.py <durata_s> <intro_s> <out.wav>
import sys, numpy as np, wave
L=float(sys.argv[1]); intro=float(sys.argv[2]); outp=sys.argv[3]
sr=44100; beat=0.5; n=int(sr*L); t=np.arange(n)/sr; out=np.zeros(n)
def add(sig,start):
    i=int(start*sr); j=min(n,i+len(sig)); out[i:j]+=sig[:j-i]
rng=np.random.default_rng(1)
kt=np.arange(int(.35*sr))/sr; kick=np.sin(2*np.pi*(50+90*np.exp(-kt*30))*kt)*np.exp(-kt*9)
ht=np.arange(int(.06*sr))/sr; hat=np.diff(np.concatenate([[0],rng.standard_normal(len(ht))]))*np.exp(-ht*70)*.16
ct=np.arange(int(.2*sr))/sr; clap=rng.standard_normal(len(ct))*np.exp(-ct*22)*.26
prog=[(220.0,[220,261.63,329.63]),(174.61,[174.61,220,261.63]),(130.81,[261.63,329.63,392]),(196.0,[196,246.94,293.66])]
bar=4*beat
for b in range(int(L/bar)+1):
    root,ch=prog[b%4]; st=b*bar; seg=np.arange(int(bar*sr))/sr
    add(sum(np.sin(2*np.pi*f*seg)+.3*np.sin(2*np.pi*2*f*seg) for f in ch)*.05*np.minimum(1,seg*4)*np.minimum(1,(bar-seg)*6),st)
    for k in range(8):
        bt=np.arange(int(beat/2*sr))/sr; add(np.sign(np.sin(2*np.pi*root/2*bt))*.10*np.exp(-bt*6),st+k*beat/2)
for k in range(int(L/beat)+1):
    s=k*beat
    if s>=intro or k%2==0: add(kick*.9,s)
    add(hat,s+beat/2)
    if s>=intro and k%2==1: add(clap,s)
out*=np.minimum(1,t/0.3)*np.minimum(1,(L-t)/1.5); out=out/np.max(np.abs(out))*.85
w=wave.open(outp,'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((out*32767).astype(np.int16).tobytes());w.close()
