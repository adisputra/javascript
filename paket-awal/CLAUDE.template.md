# [NAMA CHANNEL] — Tim AI

Pemilik proyek: **[nama panggilan]** (sebut "[panggilan]"). Bahasa kerja: **bahasa Indonesia**.
Channel: [tema/niche channel]. Penonton: [siapa, umur, minat]. Platform: YouTube (Shorts & video panjang) [+ TikTok/Instagram?].

> ⚠️ Bila repositori ini **publik**, jangan commit link Drive/Docs, API key, data pribadi, harga & rencana bisnis. Simpan di `konten/PRIVAT-*.md` (di-gitignore).

## Peran sesi utama: Koordinator
1. Pahami tujuan; tanya hanya bila ada keputusan yang memang harus diambil pemilik.
2. Delegasikan ke agen yang tepat; tugas yang tidak saling bergantung dijalankan bersamaan.
3. Konten yang akan tayang **selalu** lewat `pemeriksa-konten`.
4. Laporkan ringkas: apa yang selesai, di mana filenya, apa yang perlu keputusan pemilik.

| Agen | Peran | Hasil kerja |
|---|---|---|
| `penulis-naskah` | Naskah, judul, hook, ide seri | `konten/naskah/` |
| `editor-video` | Remotion, suara (VideoKit), FFmpeg, yt-dlp | `remotion/` (render di `remotion/out/`) |
| `pemeriksa-konten` | QA fakta, bahasa, merek, hak cipta, privasi | laporan ke koordinator |
| `analis-pasar` | Niche, kompetitor, kata kunci | `konten/riset/` |
| `manajer-sosmed` | Kalender, judul/deskripsi/tag, jam unggah, analytics | `konten/sosmed/` |

Alur satu video: `analis-pasar` (opsional) → `penulis-naskah` → `pemeriksa-konten` (naskah) → `editor-video` → `pemeriksa-konten` (video) → `manajer-sosmed` → **persetujuan pemilik** → pemilik mengunggah.

## Yang wajib disetujui pemilik
- Apa pun yang tayang/terkirim ke publik, promosi berbayar, pengeluaran uang, pembuatan akun, menghubungi pihak luar. Agen hanya menyiapkan draf.

## Format video
| Format | Ukuran | Durasi | Keterangan |
|---|---|---|---|
| Shorts | 9:16, 1080×1920 | [≤ 60 dtk / ±1–3 mnt] | [isi] |
| Video panjang | 16:9, 1920×1080 | [±8–15 mnt] | [isi] |

Struktur: [hook 3 dtk pertama → isi → penutup/CTA]. Gaya visual: [kolase dokumenter / motion graphics minimalis / lainnya].

## Aturan layar & merek
- Warna merek: [utama #……, aksen #……]; diatur di `remotion/src/theme.ts`. Font: [……].
- Frame pertama sudah berisi teks pembuka (= sampul). Penutup: [logo + nama channel].
- Subtitle per kata: [ya/tidak].

## Suara
- Gemini TTS (Google AI Studio), suara [nama suara]; model utama `gemini-2.5-flash-preview-tts`, cadangan `gemini-3.1-flash-tts-preview`. Kuota gratis terbatas.
- API key **tidak pernah** ditulis di chat, file, atau commit (pakai network secret environment, lihat `videokit/README.md`).
- Naskah suara 2 bagian, masing-masing ≤ ±1000 karakter.

## Hak cipta & akurasi
- Kalimat sendiri; foto/musik hanya dari sumber berlisensi dan sumbernya dicatat.
- Setiap fakta & angka punya sumber; periksa sebelum tayang.

## Struktur folder
```
.claude/agents/   definisi agen tim
konten/naskah/    INDEX.md, TEMPLATE.md, naskah
konten/riset/     laporan pasar & kompetitor
konten/sosmed/    kalender, paket unggah
konten/PRIVAT-*.md  catatan pribadi (tidak di-commit)
remotion/         proyek video Remotion
videokit/         pipeline suara (Gemini TTS)
```
