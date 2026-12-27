#!/bin/bash
# Montaggio reel r7 «Il timer che lavora per te». Uso: bash build/monta.sh (da r7-timer)
set -e
F=/tmp/claude-0/s/985372562239/scratchpad/r7; O=$F/seg; mkdir -p $O; rm -f $O/list.txt $O/alist.txt
seg(){ # nome clip start dur blur scena volume_audio
  local n=$1 c=$2 ss=$3 d=$4 bl=$5 sc=$6 av=${7:-1.0} as=${8:-$3}
  local bg="[0:v]fps=30,scale=1080:1920,setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=4"
  [ "$bl" = 1 ] && bg="$bg,boxblur=24:2,eq=brightness=-0.1"
  ffmpeg -v error -y -ss $ss -t $d -i $c -framerate 30 -i $F/$sc/%03d.png -filter_complex "$bg[b];[b][1:v]overlay=eof_action=pass,format=yuv420p" -t $d -r 30 -c:v libx264 -crf 17 -an $O/$n.mp4
  ffmpeg -v error -y -ss $as -i $c -vn -t $d -af "apad,atrim=0:$d,volume=$av,aresample=44100" -ac 2 $O/$n.wav
  echo "file '$O/$n.mp4'" >> $O/list.txt; echo "file '$O/$n.wav'" >> $O/alist.txt
}
seg 1 clips/A.mp4 0 6.5 0 hook
# telefono con il timer vero (fotogrammi della pagina cliente)
ffmpeg -v error -y -ss 5.5 -t 5.5 -i clips/A.mp4 -i ins/emom-live.mp4 -loop 1 -i v/phone.png -framerate 30 -i $F/emomT/%03d.png -filter_complex \
 "[0:v]fps=30,scale=1080:1920,setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=4,boxblur=24:2,eq=brightness=-0.1[b];[1:v]fps=30,scale=720:-1,crop=552:1188:84:260,setpts=PTS-STARTPTS[s];[b][s]overlay=264:544[x];[x][2:v]overlay=0:0[y];[y][3:v]overlay=eof_action=pass,format=yuv420p" \
 -t 5.5 -r 30 -c:v libx264 -crf 17 -an $O/2.mp4
ffmpeg -v error -y -ss 5.5 -i clips/A.mp4 -vn -t 5.5 -af "apad,atrim=0:5.5,volume=0.35,aresample=44100" -ac 2 $O/2a.wav
ffmpeg -v error -y -f lavfi -i "aevalsrc=0.5*sin(2*PI*1000*t)*lt(t\,0.14):s=44100:d=0.3" -ac 2 $O/beep.wav
ffmpeg -v error -y -i $O/2a.wav -i $O/beep.wav -i $O/beep.wav -filter_complex "[1:a]adelay=530|530[b1];[2:a]adelay=5000|5000[b2];[0:a][b1][b2]amix=inputs=3:normalize=0:duration=first" $O/2.wav
echo "file '$O/2.mp4'" >> $O/list.txt; echo "file '$O/2.wav'" >> $O/alist.txt
seg 3 clips/B.mp4 0 6.0 0 sB
seg 4 clips/B.mp4 2.0 3.5 1 blocco 0.35 0
seg 5 clips/C.mp4 1.0 5.0 0 sC
seg 6 clips/C.mp4 2.5 3.6 1 fine 0.25 0
ffmpeg -v error -y -f concat -safe 0 -i $O/list.txt -c copy $O/video.mp4
ffmpeg -v error -y -f concat -safe 0 -i $O/alist.txt -ar 44100 -ac 2 $O/clip.wav
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $O/video.mp4)
ffmpeg -v error -y -i $O/clip.wav -i ../r3-higgsfield/v4/voce-hf/musica.mp3 -filter_complex \
 "[0:a]aresample=44100,asplit[v1][v2];[1:a]aresample=44100,atrim=0:$D,afade=t=in:d=0.3,afade=t=out:st=$(python3 -c "print($D-1.5)"):d=1.5,volume=0.22[m];[m][v1]sidechaincompress=threshold=0.05:ratio=6:attack=15:release=350[md];[md][v2]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5" -ar 44100 -ac 2 $O/mix.wav
ffmpeg -v error -y -i $O/video.mp4 -i $O/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest build/reel-r7.mp4
echo "durata: $D"
