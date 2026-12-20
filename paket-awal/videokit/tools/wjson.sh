#!/bin/bash
# Timestamp per kata dari whisper.cpp untuk walign.py.
# Pemakaian: wjson.sh <in.wav> <out_prefix> [prompt istilah] [bahasa=id]
#   -> <out_prefix>.json  lalu: python3 walign.py naskah.txt <out_prefix>.json raw.json <in.wav>
W=${WHISPER_DIR:-/root/video-tools/whisper.cpp}
M=${WHISPER_MODEL:-$W/models/ggml-small.bin}
TMP=$(mktemp --suffix=.wav)
ffmpeg -nostdin -v error -y -i "$1" -ar 16000 -ac 1 "$TMP"
"$W/build/bin/whisper-cli" -m "$M" -l "${4:-id}" -f "$TMP" -np -ml 1 -sow -oj -of "$2" --prompt "${3:-}" >/dev/null 2>&1
rm -f "$TMP"
ls -la "$2.json"
