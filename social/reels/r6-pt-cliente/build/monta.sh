#!/bin/bash
# Montaggio reel r6. Uso: bash build/monta.sh  (dalla cartella r6-pt-cliente)
set -e
F=/tmp/claude-0/s/985372562239/scratchpad/r6; O=$F/seg; mkdir -p $O
seg(){ # nome clip start dur blur scena
  local n=$1 c=$2 ss=$3 d=$4 bl=$5 sc=$6
  local bg="[0:v]fps=30,scale=1080:1920,setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=4"
  [ "$bl" = 1 ] && bg="$bg,boxblur=24:2,eq=brightness=-0.08"
  if [ -n "$sc" ]; then
    ffmpeg -v error -y -ss $ss -t $d -i $c -framerate 30 -i $F/$sc/%03d.png -filter_complex "$bg[b];[b][1:v]overlay=eof_action=pass,format=yuv420p" -t $d -r 30 -c:v libx264 -crf 17 -an $O/$n.mp4
  else
    ffmpeg -v error -y -ss $ss -t $d -i $c -filter_complex "$bg,format=yuv420p" -t $d -r 30 -c:v libx264 -crf 17 -an $O/$n.mp4
  fi
  echo "file '$O/$n.mp4'" >> $O/list.txt
}
rm -f $O/list.txt
seg 01 clips/C1-lipsync.mp4 0 5.0 0 d1
seg 02 clips/C2.mp4 0.3 2.0 1 link
seg 03 clips/C2.mp4 0.5 2.3 1 ultima
seg 04 clips/C2.mp4 2.5 3.5 0 ""
seg 05 clips/C2.mp4 5.0 2.0 1 kg
seg 06 clips/C3.mp4 1.0 2.6 0 ""
seg 07 clips/C3.mp4 2.2 1.8 1 salva
seg 08 clips/C4-lipsync.mp4 0 2.2 1 ptlog
seg 09 clips/C4-lipsync.mp4 0 5.0 0 d4
seg 10 clips/C4-lipsync.mp4 1.4 3.6 1 fine
ffmpeg -v error -y -f concat -safe 0 -i $O/list.txt -c copy $O/video.mp4
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $O/video.mp4)
# voce: battute alle loro posizioni (seg01 a 0 s, seg09 a 5+2+2.3+3.5+2+2.6+1.8+2.2 = 21.4 s)
ffmpeg -v error -y -f lavfi -t $D -i anullsrc=r=44100:cl=mono -i audio/c1-voce.mp3 -i audio/c4-voce.mp3 \
 -filter_complex "[2:a]adelay=21400[b];[0:a][1:a][b]amix=inputs=3:normalize=0:duration=first,highpass=f=70" $O/voce.wav
ffmpeg -v error -y -i $O/voce.wav -i ../r3-higgsfield/v4/voce-hf/musica.mp3 -filter_complex \
 "[0:a]aresample=44100,asplit[v1][v2];[1:a]aresample=44100,atrim=0:$D,afade=t=in:d=0.3,afade=t=out:st=$(python3 -c "print($D-1.5)"):d=1.5,volume=0.45[m];[m][v1]sidechaincompress=threshold=0.03:ratio=8:attack=15:release=350[md];[md][v2]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5" -ar 44100 -ac 2 $O/mix.wav
ffmpeg -v error -y -i $O/video.mp4 -i $O/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest build/reel-r6.mp4
echo "durata: $D"
