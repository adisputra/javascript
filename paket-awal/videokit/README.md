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

## Pasang ulang di server baru (satu perintah)
```bash
bash paket-awal/videokit/install.sh --whisper
```
Menyalin `tts/` dan `tools/` ke `/home/claude/`, mengisi `/home/claude/tts/.key` dengan `proxy-injected` (kunci asli disuntikkan
proxy untuk `generativelanguage.googleapis.com` lewat header `x-goog-api-key`), `npm install` di `teman-belajar`, dan dengan
`--whisper` membangun whisper.cpp di `/root/video-tools/whisper.cpp` + model `ggml-small` dan `ggml-base` (huggingface
`ggerganov/whisper.cpp`). Alat QA Remotion ada di `teman-belajar/tools/` (lihat README di sana).

## Alat tambahan (`tools/`)
| Skrip | Fungsi |
|---|---|
| `tts/tts.py ... --voice Kore --style "..."` | TTS dengan suara/gaya lain; model selain 2.5/3.1 ditolak; keluar kode 3 bila kuota habis (jangan diulang) |
| `shortpause.py in out [MAXP KEEP]` | pendekkan jeda panjang; **3.1: `0.7 0.55`**; 2.5 biasanya 0 dtk dibuang |
| `wjson.sh p1.wav p1_w "istilah"` + `walign.py p1.txt p1_w.json p1_raw.json p1.wav` | penyelarasan berbasis whisper bila `align.py` gagal (derau ±-48 dB: "cocok" jauh < jumlah frasa) |
| `wcheck.sh p1.wav 20.7 22.0 label` | cek pelafalan satu potongan dalam ja/id/en |
| `patch.py src dst A B fix.wav C D` | ganti kata salah ucap; semua kalimat perbaikan (beberapa varian ejaan) dalam **satu** request |
| `limit.sh vo_prelim.wav vo.wav [0.45]` + `loud.sh file` | limiter vo; target video true peak ≤ -1,9 dBTP (batas -1,8) |
| `split.py s.wav N s [a-b,c-d]` | potong rekaman dialog Hari per kalimat |
| `hari_build.py spec.json` | rakit vo.wav + vo.json seri Hari (narasi + dialog + jeda tunggu/hitung mundur); contoh `hari/h06_spec.json` |
| `music.py music.wav 200` | musik latar ringan buatan sendiri (pengganti music.wav VideoKit) |

## Alur produksi video unit (catatan operasional)
1. Naskah suara → `p1.txt`, `p2.txt` (≤ ±1000 karakter). `tts.py` dengan gaya
   "Bacakan seluruh teks berikut kata demi kata dengan tenang dan jelas, tanpa melewatkan satu kalimat pun:".
   Model 2.5 dulu; bila 429 → 3.1 (lalu `shortpause.py 0.7 0.55`). Kuota ±10 request/model/hari, pulih ±08:00 UTC.
2. `align.py`; bila "cocok" jauh di bawah "frasa" → `wjson.sh` + `walign.py` (boleh gabung: align untuk bagian yang benar).
3. Cek istilah dengan `wcheck.sh` (ja/id/en). Patch hanya bila penonton bisa salah paham. Catatan: 3.1 membaca "sei" sebagai
   "sai" (tulis "see": seeshiki); "suiming" terdengar "swi-ming" dan ejaan "sui-ming"/"su-i-ming" tidak membantu.
4. `splice.py <dir> <t>`: t = titik tengah antara akhir pilihan B dan awal "Simpan" (detik p2). Waktu video = vo + 1.
5. `limit.sh` → salin `vo.wav vo.json` + `music.wav` ke `teman-belajar/public/vNN/`.
Seri Hari: narasi Algenib, petugas Kore, lansia Enceladus (gaya Jepang: "介護職員が高齢の利用者に話しかけるように、やさしく、
ゆっくり、丁寧に読んでください。各文の間は少し間をあけてください："), dialog dipotong `split.py`, rakit `hari_build.py`,
lalu `limit.sh` → `public/hNN/`.

## whisper.cpp (cek pelafalan tanpa kuota)
```bash
mkdir -p ~/video-tools && cd ~/video-tools
git clone https://github.com/ggml-org/whisper.cpp && cd whisper.cpp
cmake -B build && cmake --build build -j --config Release
sh models/download-ggml-model.sh small
ffmpeg -i vo.wav -ar 16000 -ac 1 /tmp/vo16.wav
./build/bin/whisper-cli -m models/ggml-small.bin -l id -f /tmp/vo16.wav
```
