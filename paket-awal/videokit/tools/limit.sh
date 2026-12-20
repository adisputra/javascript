#!/bin/bash
# Limiter puncak untuk vo.wav, supaya true peak video jadi <= -1,8 dBTP dengan margin (target hasil render <= -1,9).
# Pemakaian: limit.sh <vo_prelim.wav> <vo.wav> [limit=0.45]
#   limit 0.5 -> biasanya TP video sekitar -2 s.d. -3 dBTP; 0.45 -> sekitar -3 s.d. -4 dBTP (musik latar 0,2 ikut dihitung).
# Setelah render, ukur: loud.sh <video.mp4>. Bila TP masih > -1,9: pakai limit lebih kecil, render ulang audio saja
# (npx remotion render ... --codec=wav) lalu mux: ffmpeg -i video.mp4 -i audio.wav -map 0:v -map 1:a -c:v copy -c:a aac out.mp4
set -e
IN=$1; OUT=$2; LIM=${3:-0.45}
ffmpeg -nostdin -v error -y -i "$IN" -af "alimiter=limit=$LIM:attack=2:release=60:level=false" -ar 24000 "$OUT"
"$(dirname "$0")/loud.sh" "$OUT"
