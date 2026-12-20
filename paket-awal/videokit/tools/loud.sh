#!/bin/bash
# Ukur loudness terintegrasi (LUFS) dan true peak (dBTP) sebuah file audio/video.
# Pemakaian: loud.sh <file>   -> "I: -18.0 LUFS  TP: -3.0 dBTP"
ffmpeg -nostdin -i "$1" -af ebur128=peak=true -f null - 2>&1 | grep -A14 Summary | awk '/I:/{i=$2} /Peak:/{p=$2} END{printf "I: %s LUFS  TP: %s dBTP\n", i, p}'
