#!/bin/bash
# Cek pelafalan satu potongan dengan whisper.cpp dalam beberapa bahasa (tanpa kuota TTS).
# Pemakaian: wcheck.sh <in.wav> <mulai> <akhir> [label] [bahasa="ja id en"]
#   Contoh: wcheck.sh p1.wav 20.7 22.0 dokee
# Model: $WHISPER_MODEL atau /root/video-tools/whisper.cpp/models/ggml-small.bin
W=${WHISPER_DIR:-/root/video-tools/whisper.cpp}
M=${WHISPER_MODEL:-$W/models/ggml-small.bin}
IN=$1; A=$2; B=$3; LAB=${4:-cek}; LANGS=${5:-"ja id en"}
TMP=$(mktemp --suffix=.wav)
ffmpeg -nostdin -v error -y -ss "$A" -to "$B" -i "$IN" -ar 16000 -ac 1 -af apad=pad_dur=0.4 "$TMP"
for l in $LANGS; do
  echo "$LAB [$l] $("$W/build/bin/whisper-cli" -m "$M" -l "$l" -f "$TMP" -np -nt 2>/dev/null | tr -d '\n')"
done
rm -f "$TMP"
