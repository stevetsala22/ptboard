#!/bin/bash
# Montaggio reel r9 «La palestra in ordine». Uso: bash build/monta.sh (da r9-palestra)
set -e
F=/tmp/claude-0/s/985372562239/scratchpad/r9; O=$F/seg; mkdir -p $O; rm -f $O/list.txt $O/alist.txt
seg(){ # nome clip start dur blur scena volume_audio audio_start [file_audio]
  local n=$1 c=$2 ss=$3 d=$4 bl=$5 sc=$6 av=${7:-1.0} as=${8:-$3} af=${9:-$2}
  local bg="[0:v]fps=30,scale=1080:1920,setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=4"
  [ "$bl" = 1 ] && bg="$bg,boxblur=24:2,eq=brightness=-0.1"
  ffmpeg -v error -y -ss $ss -t $d -i $c -framerate 30 -i $F/$sc/%03d.png -filter_complex "$bg[b];[b][1:v]overlay=eof_action=pass,format=yuv420p" -t $d -r 30 -c:v libx264 -crf 17 -an $O/$n.mp4
  ffmpeg -v error -y -ss $as -i $af -vn -t $d -af "apad,atrim=0:$d,volume=$av,aresample=44100" -ac 2 $O/$n.wav
  echo "file '$O/$n.mp4'" >> $O/list.txt; echo "file '$O/$n.wav'" >> $O/alist.txt
}
seg 1 clips/A-lip.mp4 0 8 0 hook 1.0 0 audio/a-mix.wav
seg 2 clips/A.mp4 1.0 3.5 1 clienti 1.0 0 audio/room.wav
seg 3 clips/B-lip.mp4 0 6 0 sB 1.0 0 audio/b-mix.wav
seg 4 clips/B.mp4 3.0 3.5 1 team 1.0 3 audio/room.wav
seg 5 clips/C.mp4 0 3.5 1 brand 1.0 6 audio/room.wav
seg 6 clips/C.mp4 0 6 0 sC
seg 7 clips/C.mp4 2.5 3.6 1 fine 0.8 9 audio/room.wav
ffmpeg -v error -y -f concat -safe 0 -i $O/list.txt -c copy $O/video.mp4
ffmpeg -v error -y -f concat -safe 0 -i $O/alist.txt -ar 44100 -ac 2 $O/clip.wav
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $O/video.mp4)
ffmpeg -v error -y -i $O/clip.wav -i ../r3-higgsfield/v4/voce-hf/musica.mp3 -filter_complex \
 "[0:a]aresample=44100,asplit[v1][v2];[1:a]aresample=44100,atrim=0:$D,afade=t=in:d=0.3,afade=t=out:st=$(python3 -c "print($D-1.5)"):d=1.5,volume=0.22[m];[m][v1]sidechaincompress=threshold=0.05:ratio=6:attack=15:release=350[md];[md][v2]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5" -ar 44100 -ac 2 $O/mix.wav
ffmpeg -v error -y -i $O/video.mp4 -i $O/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest build/reel-r9.mp4
echo "durata: $D"
