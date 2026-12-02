#!/bin/bash
c=$1; cd "$(dirname "$0")"
true
D=$(python3 -c "import json;print(json.load(open('tl_$c.json'))['total'])")
ffmpeg -y -loglevel error -f concat -safe 0 -i ${c}_parts.txt -c copy ${c}_video.mp4
ffmpeg -y -loglevel error -i voice_$c.wav -i music_$c.wav -i sfx_$c.wav -filter_complex "[0:a]aresample=48000,loudnorm=I=-15:TP=-1.5:LRA=7,apad=whole_dur=$D,atrim=0:$D,asplit=2[v][sc];[1:a]volume=0.36[m];[m][sc]sidechaincompress=threshold=0.03:ratio=6:attack=40:release=450[md];[2:a]volume=0.5[fx];[md][v][fx]amix=inputs=3:normalize=0:duration=first,alimiter=limit=0.95,atrim=0:$D[a]" -map "[a]" -c:a aac -b:a 192k ${c}_mix.m4a
ffmpeg -y -loglevel error -i ${c}_video.mp4 -i ${c}_mix.m4a -map 0:v -map 1:a -c:v copy -c:a copy -movflags +faststart $2
ffprobe -v error -show_entries format=duration -of csv=p=0 $2
# chequeo de parpadeo del video final
python3 flicker_check.py $2 tl_$c.json
