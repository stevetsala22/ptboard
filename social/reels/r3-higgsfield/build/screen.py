# Sostituisce lo schermo verde di una clip con schermate vere (seguendo il telefono fotogramma per fotogramma).
# uso: python3 screen.py in.mp4 out.mp4 start dur img1[:scroll0:scroll1] [img2...]
import sys,cv2,numpy as np,subprocess,os
args=[a for a in sys.argv[1:] if not a.startswith('--')]; opt=dict(a[2:].split('=',1) for a in sys.argv[1:] if a.startswith('--'))
src,dst,st,du=args[0],args[1],float(args[2]),float(args[3]); specs=args[4:]
Z0,Z1=[float(x) for x in opt.get('zoom','1,1').split(',')]; TITLE=opt.get('title',''); SUB=opt.get('sub','')
IMG='/home/user/ptboard/social/posts-it/tools/img/'
W,H=2160,3840; OW,OH=1080,1920
cap=cv2.VideoCapture(src); fps=cap.get(cv2.CAP_PROP_FPS) or 24
cap.set(cv2.CAP_PROP_POS_MSEC,st*1000)
n=int(du*fps); frames=[]
for _ in range(n):
    ok,f=cap.read()
    if not ok: break
    frames.append(cv2.resize(f,(W,H),interpolation=cv2.INTER_LANCZOS4))
shots=[]
for s in specs:
    p=s.split(':'); im=cv2.imread(IMG+p[0]); shots.append((im,float(p[1]) if len(p)>1 else 0,float(p[2]) if len(p)>2 else 0))
def order(pts):
    pts=pts.reshape(4,2).astype(np.float32); s=pts.sum(1); d=np.diff(pts,axis=1).ravel()
    return np.array([pts[s.argmin()],pts[d.argmin()],pts[s.argmax()],pts[d.argmax()]],np.float32)
prev=None; out=[]; cents=[]
for i,f in enumerate(frames):
    hsv=cv2.cvtColor(f,cv2.COLOR_BGR2HSV)
    gb=cv2.inRange(hsv,(35,70,60),(90,255,255))   # forma larga: solo per trovare i bordi del telefono
    gb=cv2.morphologyEx(gb,cv2.MORPH_CLOSE,np.ones((15,15),np.uint8))
    fi=f.astype(np.int16); dom=((fi[...,1]-np.maximum(fi[...,0],fi[...,2]))>55).astype(np.uint8)*255
    # schermo = dentro il telefono e con tinta verde (G > R): la pelle ha R > G e resta davanti
    g=(((fi[...,1]-fi[...,2])>12)&((fi[...,1]-fi[...,0])>0)).astype(np.uint8)*255
    g=cv2.morphologyEx(g,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
    glare=np.clip((np.minimum(fi[...,0],fi[...,2]).astype(np.float32)-90)/140,0,1)  # riflesso bianco del modello
    cs,_=cv2.findContours(gb,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
    if not cs: out.append(f); continue
    c=max(cs,key=cv2.contourArea); hull=cv2.convexHull(c)
    ap=cv2.approxPolyDP(hull,0.02*cv2.arcLength(hull,True),True)
    q=order(ap) if len(ap)==4 else order(cv2.boxPoints(cv2.minAreaRect(hull)))
    prev=q if prev is None else 0.6*prev+0.4*q
    q=prev
    # quale schermata
    t=i/max(1,len(frames)-1); k=min(len(shots)-1,int(t*len(shots))); im,s0,s1=shots[k]
    tl=(t*len(shots))-k; tl=1-(1-tl)**3
    qw=int(np.linalg.norm(q[1]-q[0])); qh=int(np.linalg.norm(q[3]-q[0]))
    sw=im.shape[1]; sh=int(sw*qh/max(qw,1)); y0=int(s0+(s1-s0)*tl); y0=max(0,min(y0,im.shape[0]-sh))
    crop=im[y0:y0+sh,:]
    if crop.shape[0]<sh: crop=cv2.copyMakeBorder(crop,0,sh-crop.shape[0],0,0,cv2.BORDER_CONSTANT,value=(255,255,255))
    M=cv2.getPerspectiveTransform(np.float32([[0,0],[sw,0],[sw,sh],[0,sh]]),q)
    warp=cv2.warpPerspective(crop,M,(W,H),flags=cv2.INTER_AREA)
    warp=cv2.convertScaleAbs(warp,alpha=0.9,beta=0)  # luminosità come uno schermo in una stanza buia
    quad=np.zeros((H,W),np.uint8); cv2.fillConvexPoly(quad,q.astype(np.int32),255)
    m=cv2.bitwise_and(cv2.dilate(g,np.ones((5,5),np.uint8)),cv2.erode(quad,np.ones((5,5),np.uint8)))
    m=cv2.GaussianBlur(m,(9,9),0).astype(np.float32)/255
    fd=f.copy(); b,gg,r=cv2.split(fd); near=cv2.dilate(quad,np.ones((61,61),np.uint8))>0
    lim=np.maximum(b,r); gg=np.where(near,np.minimum(gg,(lim.astype(np.int16)*1.0).clip(0,255).astype(np.uint8)),gg); fd=cv2.merge([b,gg,r])  # toglie l'alone verde
    wf=warp.astype(np.float32); gl=(glare*m)[...,None]*0.35; wf=wf*(1-gl)+255*gl
    o=(wf*m[...,None]+fd*(1-m[...,None])).astype(np.uint8)
    out.append(o); cents.append(q.mean(0))
from PIL import Image,ImageDraw,ImageFont,ImageFilter
cen=np.median(np.array(cents),0) if cents else np.array([W/2,H/2])
ov=None
if TITLE:
    B='/usr/share/fonts/opentype/inter/'; ovi=Image.new('RGBA',(OW,OH),(0,0,0,0))
    gm=Image.new('L',(OW,OH),0); ImageDraw.Draw(gm).rectangle((0,0,OW,430),fill=190); gm=gm.filter(ImageFilter.GaussianBlur(110))
    ovi.paste((0,0,0,255),(0,0),gm); d=ImageDraw.Draw(ovi)
    d.text((OW//2,200),TITLE,font=ImageFont.truetype(B+'InterDisplay-Bold.otf',92),fill='white',anchor='mm')
    d.text((OW//2,300),SUB,font=ImageFont.truetype(B+'InterDisplay-Medium.otf',46),fill=(147,197,253),anchor='mm')
    ov=np.array(ovi); ova=ov[...,3:4].astype(np.float32)/255; ovc=ov[...,:3][...,::-1].astype(np.float32)
def finish(o,i):
    t=i/max(1,len(out)-1); e=t*t*(3-2*t); z=Z0+(Z1-Z0)*e
    cw,ch=W/z,H/z; c=np.array([W/2,H/2])+(cen-np.array([W/2,H/2]))*min(1,(z-1)/0.6 if z>1 else 0)
    x=int(np.clip(c[0]-cw/2,0,W-cw)); y=int(np.clip(c[1]-ch/2,0,H-ch))
    r=cv2.resize(o[y:y+int(ch),x:x+int(cw)],(OW,OH),interpolation=cv2.INTER_AREA)
    if ov is not None:
        a=ova*min(1,t*len(out)/12); r=(ovc*a+r*(1-a)).astype(np.uint8)
    return r
out=[finish(o,i) for i,o in enumerate(out)]
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{OW}x{OH}','-r',str(fps),'-i','-',
  '-vf','fps=30,eq=contrast=1.05:saturation=1.05','-c:v','libx264','-pix_fmt','yuv420p','-crf','18','-an',dst],stdin=subprocess.PIPE)
for o in out: p.stdin.write(o.tobytes())
p.stdin.close(); p.wait(); print('ok',len(out),fps)
