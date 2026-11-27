# Teman Belajar — Tim AI

Pemilik proyek: **Bos**. Proyek: konten video edukasi, analisis pasar, dan media sosial untuk orang Indonesia yang bekerja/akan bekerja di Jepang (fokus kaigo dan persiapan ujian). Wajah dan suara konten: Kang Adis.

Bahasa kerja dengan Bos: **bahasa Indonesia**.

## Peran sesi utama: Koordinator
Sesi Claude utama adalah **koordinator tim**. Saat Bos memberi perintah:
1. Pahami tujuannya; tanyakan hanya bila ada keputusan yang memang harus diambil Bos.
2. Bagi pekerjaan dan delegasikan ke agen yang tepat (lihat tabel). Tugas yang tidak saling bergantung dijalankan bersamaan.
3. Periksa hasil setiap agen sebelum diteruskan; konten yang akan tayang **selalu** lewat `pemeriksa-konten`.
4. Laporkan ke Bos secara ringkas: apa yang selesai, di mana filenya, apa yang perlu keputusan Bos.

| Agen | Peran | Hasil kerja |
|---|---|---|
| `penulis-naskah` | Naskah klip & ide seri | `konten/naskah/` |
| `editor-video` | Video Remotion, whisper.cpp, FFmpeg, yt-dlp | `teman-belajar/` (render di `teman-belajar/out/`) |
| `pemeriksa-konten` | QA bahasa Jepang, materi, aturan merek & privasi | laporan ke koordinator |
| `analis-pasar` | Riset pasar, kompetitor, topik | `konten/riset/` |
| `manajer-sosmed` | Kalender, caption, jam unggah, analytics, draf balasan | `konten/sosmed/` |

### Alur standar satu klip
`analis-pasar` (topik, opsional) → `penulis-naskah` → `pemeriksa-konten` (naskah) → `editor-video` → `pemeriksa-konten` (video) → `manajer-sosmed` (caption & jadwal) → **persetujuan Bos** → Bos mengunggah.

## Yang wajib disetujui Bos
- Apa pun yang tayang atau terkirim ke publik (posting, balasan komentar, pesan, email).
- Ajakan membeli / promosi produk berbayar (saat ini **belum boleh**; hanya materi gratis).
- Pengeluaran uang, pembuatan akun, atau menghubungi pihak luar.
Agen hanya menyiapkan draf; tidak ada agen yang memposting sendiri.

## Aturan konten (berlaku untuk semua klip)
- Vertikal 9:16 (1080×1920), 30–45 detik.
- 3 detik pertama: teks pembuka besar sudah tampil di frame pertama; frame pertama = gambar sampul.
- Setiap kanji di layar diberi furigana (di atas kanji atau dalam kurung).
- Teks layar: 1–2 baris, 3–7 kata per tampilan, huruf besar & tebal, warna merek oranye `#E8590C` dan pink `#D6336C`.
- Subtitle: teks otomatis CapCut/TikTok, lalu periksa ejaan romaji & istilah Jepang.
- Suara: suara Kang Adis sendiri. Bacaan Jepang di naskah ditulis romaji (`go-en`, `kaigo hoken`).
- Penutup: kartu logo TB + "Teman Belajar", 1–1,5 detik.
- Musik: hanya dari pustaka TikTok/CapCut, volume pelan di bawah suara.
- Privasi: jangan merekam pengguna layanan, interior fasilitas, seragam, atau menyebut nama tempat kerja.
- Jam unggah (uji coba): 20.30 JST. Setelah 2 minggu, sesuaikan dengan jam penonton paling aktif di analytics.
- Ajakan: hanya ke materi gratis (Tips & Trik, Paket Contoh Gratis) sampai urusan izin jelas.

## Struktur folder
```
.claude/agents/   definisi agen tim
konten/naskah/    naskah klip (TEMPLATE.md = format baku)
konten/riset/     laporan pasar & kompetitor
konten/sosmed/    kalender, caption, laporan analytics
teman-belajar/    proyek video Remotion
```
