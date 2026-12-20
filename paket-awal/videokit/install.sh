#!/bin/bash
# Pasang ulang alat produksi suara/video di ruang kerja baru (server sesi baru = /home/claude kosong).
# Pemakaian: bash paket-awal/videokit/install.sh [--whisper]
#   - salin tts/ dan tools/ ke /home/claude/ (skrip yang dipanggil di catatan produksi: /home/claude/tts/tts.py dst.)
#   - isi /home/claude/tts/.key dengan "proxy-injected" bila belum ada (kunci asli disuntikkan proxy cloud; JANGAN tulis kunci)
#   - npm install di teman-belajar bila node_modules belum ada
#   - --whisper: clone + build whisper.cpp ke /root/video-tools/whisper.cpp dan unduh model ggml-small + ggml-base
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
REPO=$(cd "$HERE/../.." && pwd)
mkdir -p /home/claude/tts /home/claude/tools
cp "$HERE"/tts/*.py /home/claude/tts/
cp "$HERE"/tools/*.py "$HERE"/tools/*.sh /home/claude/tools/
chmod +x /home/claude/tools/*.sh
[ -f /home/claude/tts/.key ] || { echo proxy-injected > /home/claude/tts/.key; chmod 600 /home/claude/tts/.key; }
python3 -c "import numpy" 2>/dev/null || pip install numpy
[ -d "$REPO/teman-belajar/node_modules" ] || (cd "$REPO/teman-belajar" && npm install --no-audit --no-fund)
if [ "$1" = "--whisper" ] && [ ! -x /root/video-tools/whisper.cpp/build/bin/whisper-cli ]; then
  mkdir -p /root/video-tools && cd /root/video-tools
  [ -d whisper.cpp ] || git clone --depth 1 https://github.com/ggml-org/whisper.cpp
  cd whisper.cpp
  cmake -B build -DCMAKE_BUILD_TYPE=Release && cmake --build build -j"$(nproc)" --config Release
  for m in small base; do
    [ -s models/ggml-$m.bin ] || curl -sSL -o models/ggml-$m.bin https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-$m.bin
  done
fi
echo "OK: /home/claude/tts, /home/claude/tools"; ls /home/claude/tts /home/claude/tools
[ -x /root/video-tools/whisper.cpp/build/bin/whisper-cli ] && echo "whisper.cpp OK" || echo "whisper.cpp belum ada (jalankan dengan --whisper)"
