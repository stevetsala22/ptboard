import subprocess, os, sys
D=os.path.dirname(os.path.abspath(__file__)); os.chdir(D)
FONT='/usr/share/fonts/truetype/inter/Inter-ExtraBold.ttf'
import glob
f=[x for x in glob.glob('/usr/share/fonts/**/Inter*Bold*.*',recursive=True)]; FONT=sorted(f,key=len)[0] if f else 'Inter'
def run(c): subprocess.run(c,check=True)
def seg_clip(src,start,dur,out):
    run(['ffmpeg','-v','error','-y','-ss',str(start),'-t',str(dur),'-i',src,'-vf','scale=1080:1920,fps=30,format=yuv420p','-an','-c:v','libx264','-crf','17',out])
def seg_slide(img,dur,out):
    vf=f"scale=w='1080*(1+0.035*t/{dur})':h='1920*(1+0.035*t/{dur})':eval=frame,crop=1080:1920,fps=30,format=yuv420p"
    run(['ffmpeg','-v','error','-y','-loop','1','-t',str(dur),'-framerate','30','-i',img,'-vf',vf,'-c:v','libx264','-crf','17',out])
def build(name,segs,caps,vo,tempo,ambient):
    parts=[]
    for i,(k,src,a,b) in enumerate(segs):
        o=f'{name}_p{i}.mp4'; parts.append(o)
        if k=='clip': seg_clip(src,a,b,o)
        else: seg_slide(src,b,o)
    open(f'{name}_list.txt','w').write(''.join(f"file '{p}'\n" for p in parts))
    run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',f'{name}_list.txt','-c','copy',f'{name}_v.mp4'])
    dt=[]
    for i,(t0,t1,txt) in enumerate(caps):
        tf=f'{name}_c{i}.txt'; open(tf,'w').write(txt)
        dt.append(f"drawtext=fontfile={FONT}:textfile={tf}:fontsize=62:fontcolor=white:line_spacing=14:box=1:boxcolor=0x0f172a@0.88:boxborderw=26:x=(w-text_w)/2:y=1490:text_align=center:enable='between(t,{t0},{t1})'")
    total=sum(s[3] for s in segs)
    # audio: ambient from clips at their timeline positions, + voice
    ins=['-i',f'{name}_v.mp4','-i',vo]; fl=[]; mix=[]
    fl.append(f"[1:a]atempo={tempo},adelay=300|300,volume=1.6[vo]"); mix.append('[vo]')
    for j,(src,clipstart,tlstart,dur) in enumerate(ambient):
        ins+=['-i',src]; n=j+2
        fl.append(f"[{n}:a]atrim={clipstart}:{clipstart+dur},asetpts=PTS-STARTPTS,afade=t=in:d=0.2,afade=t=out:st={dur-0.3}:d=0.3,volume=0.35,adelay={int(tlstart*1000)}|{int(tlstart*1000)}[a{j}]"); mix.append(f'[a{j}]')
    fl.append(f"{''.join(mix)}amix=inputs={len(mix)}:normalize=0,apad,atrim=0:{total},afade=t=out:st={total-0.6}:d=0.6,loudnorm=I=-14:TP=-1.5[aout]")
    fl.append(f"[0:v]{','.join(dt)}[vout]")
    run(['ffmpeg','-v','error','-y',*ins,'-filter_complex',';'.join(fl),'-map','[vout]','-map','[aout]','-c:v','libx264','-crf','19','-preset','slow','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-ar','48000','-movflags','+faststart',f'{name}.mp4'])
    print(name,total)
S='sl/'
build('V1-tempo',
 [('clip','c1.mp4',0,3.2),('slide',S+'s2.png',0,2.0),('slide',S+'s3.png',0,0.8),('slide',S+'top.png',0,1.1),('slide',S+'pdf.png',0,1.4),('clip','c2.mp4',0.6,2.8),('slide',S+'end.png',0,2.6)],
 [(0.15,3.2,"Ancora schede su Excel\na fine giornata?"),(3.2,5.2,"Con PT Board\nvaluti il cliente"),(5.2,6.0,"generi la scheda"),(6.0,7.1,"e gliela mandi\nsul telefono"),(7.1,8.5,"...o in PDF"),(8.5,11.3,"Gratis.\nNessuna carta di credito.")],
 'v1.wav',1.0,[('c1.mp4',0,0,3.2),('c2.mp4',0.6,8.5,2.8)])
build('V2-cliente',
 [('clip','c3.mp4',0.6,3.1),('slide',S+'top.png',0,1.5),('slide',S+'emom.png',0,1.8),('clip','c4.mp4',0,3.7),('slide',S+'end.png',0,2.6)],
 [(0.15,3.1,"La scheda, sempre\nsul telefono del tuo cliente"),(3.1,4.6,"Esercizi con le immagini"),(4.6,6.4,"il timer e\nle sedute precedenti"),(6.4,7.9,"Tu la crei\ncon PT Board"),(7.9,10.1,"Gratis.\nNessuna carta di credito.")],
 'vo2.wav',0.9,[('c3.mp4',0.6,0,3.1),('c4.mp4',0,6.4,3.7)])
