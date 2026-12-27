import sys,os,math
from PIL import Image,ImageDraw,ImageFont,ImageFilter
W,H,FPS=1080,1920,30
IMG='/home/user/ptboard/social/posts-it/tools/img/'
OUT='/home/user/ptboard/social/reels/r3-higgsfield/build/'
B='/usr/share/fonts/opentype/inter/'
fB=lambda s:ImageFont.truetype(B+'InterDisplay-Bold.otf',s)
fM=lambda s:ImageFont.truetype(B+'InterDisplay-Medium.otf',s)
def bg():
    im=Image.new('RGB',(W,H),(9,13,24)); g=Image.new('L',(W,H),0); d=ImageDraw.Draw(g)
    d.ellipse((W*0.35,H*0.55,W*1.6,H*1.35),fill=140); g=g.filter(ImageFilter.GaussianBlur(220))
    im.paste(Image.new('RGB',(W,H),(37,99,235)),(0,0),g); return im
BG=bg()
def ease(t): return 1-(1-t)**3
def rr(size,r):
    m=Image.new('L',size,0); ImageDraw.Draw(m).rounded_rectangle((0,0,size[0]-1,size[1]-1),r,fill=255); return m
SW,SH=560,1214; PX=(W-SW-28)//2; PY=560
def phone_screen(img,scroll=0):
    s=img.resize((SW,int(img.size[1]*SW/img.size[0])))
    view=Image.new('RGB',(SW,SH),(255,255,255)); view.paste(s,(0,-int(scroll)))
    return view
def frame(view,cap,sub,t_in,scale=1.0):
    im=BG.copy(); d=ImageDraw.Draw(im)
    # phone body
    pw,ph=SW+28,SH+28; ph_im=Image.new('RGBA',(pw,ph),(0,0,0,0))
    body=Image.new('RGBA',(pw,ph),(22,28,40,255)); ph_im.paste(body,(0,0),rr((pw,ph),78))
    ph_im.paste(view,(14,14),rr((SW,SH),66))
    if scale!=1.0: ph_im=ph_im.resize((int(pw*scale),int(ph*scale)))
    y=PY+int(80*(1-ease(min(1,t_in/0.5))))
    sh=Image.new('L',(ph_im.size[0]+120,ph_im.size[1]+120),0); ImageDraw.Draw(sh).rounded_rectangle((60,60,ph_im.size[0]+60,ph_im.size[1]+60),80,fill=150)
    sh=sh.filter(ImageFilter.GaussianBlur(40)); x=(W-ph_im.size[0])//2
    im.paste((0,0,0),(x-60,y-30),sh); im.paste(ph_im,(x,y),ph_im)
    a=ease(min(1,t_in/0.4)); col=tuple(int(c*a+9*(1-a)) for c in (255,255,255))
    d.text((W//2,250),cap,font=fB(78),fill=col,anchor='mm')
    col2=tuple(int(c*a+9*(1-a)) for c in (147,197,253))
    d.text((W//2,345),sub,font=fM(44),fill=col2,anchor='mm')
    return im
def seg(name,parts,cap,sub):
    os.makedirs(OUT+name,exist_ok=True); n=0; T=0
    total=sum(p[1] for p in parts)
    for i,(src,dur,sc0,sc1) in enumerate(parts):
        img=Image.open(IMG+src).convert('RGB')
        for k in range(int(dur*FPS)):
            t=k/(dur*FPS); v=phone_screen(img,sc0+(sc1-sc0)*ease(t))
            if i>0 and k<8:
                prev=phone_screen(Image.open(IMG+parts[i-1][0]).convert('RGB'),parts[i-1][3]); v=Image.blend(prev,v,k/8)
            frame(v,cap,sub,T+k/FPS).save(OUT+name+'/%04d.jpg'%n,quality=92); n+=1
        T+=dur
    print(name,n)
seg('p1',[('s1.png',1.4,0,120),('s2.png',1.4,0,160)],'VALUTA','Test guidati, punteggio automatico')
seg('p2',[('s3.png',2.8,0,330)],'PROGRAMMA','La scheda come la imposti tu')
seg('p3',[('share-it-emom.png',1.6,0,90),('bilan.png',1.6,0,900)],'CONSEGNA','Link con timer · PDF con il tuo logo')
