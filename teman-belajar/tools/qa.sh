#!/bin/bash
# Ambil still dari MP4 hasil render (cek akhir: lihat setiap adegan) + ringkasan resolusi/durasi/loudness.
# Pemakaian: tools/qa.sh <video.mp4> <outdir> t1 t2 ...
F=$1; D=$2; shift 2; mkdir -p "$D"
for t in "$@"; do
  ffmpeg -nostdin -v error -y -ss "$t" -i "$F" -frames:v 1 "$D/s_$t.png"
done
ffprobe -v error -show_entries stream=width,height:format=duration,size -of compact "$F"
ffmpeg -nostdin -i "$F" -af ebur128=peak=true -f null - 2>&1 | grep -A14 Summary | grep -E "I:|Peak:"
