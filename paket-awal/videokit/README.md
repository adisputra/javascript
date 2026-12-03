# VideoKit — pipeline suara (Gemini TTS)

Skrip Python kecil untuk membuat narasi, mencari waktu tiap kata, dan menggabungkan dua bagian suara.
Hasilnya `vo.wav` + `vo.json` yang dibaca Remotion untuk subtitle per kata dan pemicu adegan.

## Kebutuhan
- Python 3.11+ dengan `numpy` (`pip install numpy`)
- `ffmpeg`
- Kunci Google AI Studio. **Jangan** tulis kunci di chat, file yang di-commit, atau naskah.
  - Di Claude Code cloud: simpan sebagai *network secret* environment untuk host `generativelanguage.googleapis.com`
    (header `x-goog-api-key`), lalu isi `tts/.key` dengan teks apa saja, mis. `injected-by-proxy`.
  - Di komputer sendiri: tulis kunci ke `tts/.key`, `chmod 600 tts/.key`. File ini sudah di-gitignore.

## Alur satu video
```bash
# 1. Naskah suara dibagi 2 bagian, masing-masing ≤ ±1000 karakter (batas aman Gemini TTS)
python3 tts/tts.py bag1.txt vNN/p1.wav gemini-2.5-flash-preview-tts
python3 tts/tts.py bag2.txt vNN/p2.wav gemini-2.5-flash-preview-tts
#    suara lain: TTS_VOICE=Kore python3 tts/tts.py ...   (model cadangan: gemini-3.1-flash-tts-preview)

# 2. Waktu tiap kata (tanpa model, berdasarkan jeda diam)
python3 tts/align.py bag1.txt vNN/p1.wav vNN/p1_raw.json
python3 tts/align.py bag2.txt vNN/p2.wav vNN/p2_raw.json

# 3. Gabung p1 + p2 (jeda 1,1 dtk) dan sisipkan jeda 1,5 dtk di detik <INS> pada p2
#    (mis. setelah pertanyaan kuis). Bila tidak perlu jeda, pakai INS = durasi p2.
python3 tools/splice.py vNN <INS>      # -> vNN/vo.wav, vNN/vo.json, daftar kata@waktu

# 4. Cek pelafalan
python3 tts/stt.py vNN/vo.wav Indonesia
#    atau whisper.cpp (lihat di bawah)

# 5. Salin ke Remotion
cp vNN/vo.wav vNN/vo.json ../remotion/public/vNN/
```

Format `vo.json`: `{"segments":[{"text","words":[{"text","start_time","end_time"}]}]}` (detik).

## Tips pelafalan
- Kata asing/Jepang ditulis sesuai bunyinya di naskah suara; ejaan layar diperbaiki lewat `FIX` di `tools/splice.py`
  atau fungsi ejaan-layar di Remotion.
- Akhiran "n" pada kata Jepang lebih jelas bila ditulis "ng" (contoh: "-sang"), lalu dikembalikan ke "-san" di subtitle.
- Kuota gratis Gemini TTS terbatas (±10 permintaan per model per hari). Satu video = 2 permintaan.

## whisper.cpp (cek pelafalan tanpa kuota)
```bash
mkdir -p ~/video-tools && cd ~/video-tools
git clone https://github.com/ggml-org/whisper.cpp && cd whisper.cpp
cmake -B build && cmake --build build -j --config Release
sh models/download-ggml-model.sh small
ffmpeg -i vo.wav -ar 16000 -ac 1 /tmp/vo16.wav
./build/bin/whisper-cli -m models/ggml-small.bin -l id -f /tmp/vo16.wav
```
