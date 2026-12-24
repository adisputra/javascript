# Teman Belajar — Tim AI

Pemilik proyek: **Kang Adis** (sebut "Kang Adis", bukan "mas"; dalam tim disebut Bos). Pekerja kaigo di Jepang.
Proyek: video belajar ujian 介護福祉士（かいごふくしし）, analisis pasar, dan media sosial untuk orang Indonesia (calon & pekerja kaigo di Jepang). Platform: TikTok, YouTube (Shorts & video panjang).

Bahasa kerja: **bahasa Indonesia**.

> ⚠️ Repositori ini **publik**. Jangan commit link Drive/Docs, API key, data pribadi, status visa/izin kerja, atau harga & rencana bisnis. Catatan itu ada di `konten/PRIVAT-*.md` (di-gitignore, hanya lokal).

## Peran sesi utama: Koordinator
Saat Kang Adis memberi perintah:
1. Pahami tujuannya; tanyakan hanya bila ada keputusan yang memang harus diambil Kang Adis.
2. Delegasikan ke agen yang tepat (lihat tabel). Tugas yang tidak saling bergantung dijalankan bersamaan.
3. Periksa hasil setiap agen; konten yang akan tayang **selalu** lewat `pemeriksa-konten`.
4. Laporkan ringkas: apa yang selesai, di mana filenya, apa yang perlu keputusan Kang Adis.

| Agen | Peran | Hasil kerja |
|---|---|---|
| `penulis-naskah` | Naskah video & ide seri | `konten/naskah/` |
| `editor-video` | Video Remotion, suara, whisper.cpp, FFmpeg, yt-dlp | `teman-belajar/` (render di `teman-belajar/out/`) |
| `pemeriksa-konten` | QA bahasa Jepang, materi, hak cipta, aturan merek & privasi | laporan ke koordinator |
| `analis-pasar` | Riset pasar, kompetitor, topik, produk | `konten/riset/` |
| `manajer-sosmed` | Kalender, caption, jam unggah, analytics, draf balasan | `konten/sosmed/` |

### Alur standar satu video
`analis-pasar` (topik, opsional) → `penulis-naskah` → `pemeriksa-konten` (naskah) → `editor-video` → `pemeriksa-konten` (video) → `manajer-sosmed` (caption & jadwal) → **persetujuan Kang Adis** → Kang Adis mengunggah.

## Yang wajib disetujui Kang Adis
- Apa pun yang tayang atau terkirim ke publik (posting, balasan komentar, DM, email).
- Ajakan membeli / promosi produk berbayar (**belum boleh** sampai izin jelas; hanya materi gratis).
- Pengeluaran uang, pembuatan akun, menghubungi pihak luar.
Agen hanya menyiapkan draf; tidak ada agen yang memposting sendiri.

## Format video
| Format | Ukuran | Durasi | Keterangan |
|---|---|---|---|
| **Video materi (pendek)** | 9:16, 1080×1920 | ±1,5–3 menit (realisasi 94–172 dtk) | Seri utama, nomor urut. 01–32 dibuat dengan VideoKit Python; **mulai 33 dengan Remotion** (gaya video 33, dipilih Kang Adis 28 Nov) |
| **Klip TikTok singkat** | 9:16, 1080×1920 | 30–45 dtk | Kotoba/tips (mis. Klip 1 誤嚥). [BELUM PASTI apakah tetap dipakai berdampingan] |
| **Promo** | 9:16, 1080×1920 | ±35–40 dtk | Produk gratis, CTA "komen MAU" |
| **Video panjang** | 16:9, 1920×1080 | ±6–22 menit | Gabungan satu seri, dibuat setelah seri lengkap. Tidak menggantikan video pendek |

### Struktur video materi
hook → materi → **INGAT** (rangkuman) → **KUIS** A/B (pil "Pilih A atau B?", jeda ±2,5 dtk setelah pilihan terakhir) → **JAWABAN** di layar ±3 dtk (mulai video 77, keputusan Kang Adis 24 Des 2026; video 76 ke bawah tidak mengungkap jawaban) → **penutup**: logo TB + `temanbelajarjp.com`. **Tanpa CTA** (keputusan Kang Adis 24 Des 2026, berlaku untuk setiap video baru, termasuk seri HARI). Tidak ada teaser "video berikutnya".
- Kuis tidak menyalin kalimat rangkuman; utamakan kuis jebakan atau skenario (tokoh "-san").
- Variasikan jawaban A/B (lihat `konten/naskah/INDEX.md`).
- Bintang prioritas ujian (★★★ / ★★) tampil di intro card, exam pill, dan label atas.

### Video panjang (landscape)
Dua kolom (kiri inti materi, kanan efek/ikon), label bab ★ kiri atas, logo TB kanan atas, subtitle & progress bar bawah.
Per bab: materi → kuis ("Jawab dalam hati… 3, 2, 1", tanpa CTA pendek) → kartu JAWABAN (±17 dtk) → penutup YouTube (like & subscribe, tulis pertanyaan di komentar, bab berikutnya). Sertakan timestamp chapter untuk deskripsi YouTube.

### Alur produksi video materi (mulai video 33)
1. Naskah → QA → suara: `tts.py` (Gemini, Algenib) → `align.py` → `splice.py` dari VideoKit (`/home/claude/`, lihat `videokit/README.md`), hasilnya `vo.wav` + `vo.json`.
2. Salin `vo.wav`, `vo.json`, `music.wav` ke `teman-belajar/public/vNN/` (di-gitignore).
3. Remotion: pola `teman-belajar/src/video33/` (adegan dipicu kata di `vo.json`, subtitle per kata, `TransitionSeries`, logo TB asli dari `public/`). Ikuti skill `remotion-best-practices`.
4. Render ±6–7 menit untuk ±2 menit video. Kirim ke Kang Adis; unggah ke Drive manual (batas unggah konektor Drive dari sesi: 10 MB per file; video tidak boleh dikompres demi batas ini — keputusan Kang Adis 5 Des).

## Aturan layar
- **Furigana pada semua kanji.**
- **Tidak ada romaji di layar**: hanya kanji + furigana + bahasa Indonesia. Subtitle tetap ada; **romaji di subtitle boleh** (mengikuti narasi, ejaan TTS dikembalikan ke ejaan normal; disetujui Kang Adis 5 Des).
- Teks besar & tebal, warna merek **oranye saja**: utama `#E8590C`, oranye tua `#C2410C` untuk aksen. **Jangan pakai merah muda/pink** (permintaan Kang Adis, 28 Nov). Merah hanya untuk tanda bahaya/salah, hijau untuk benar. Untuk klip singkat: 1–2 baris, 3–7 kata per tampilan.
- **Gambar organ tubuh**: pakai ilustrasi medis berlisensi dengan **warna alami** (pengecualian aturan oranye, keputusan Kang Adis 5 Des). Sumber utama Servier Medical Art via Wikimedia Commons (CC BY-SA 3.0); simpan di `teman-belajar/public/organ/` dan catat asalnya di `KREDIT.md`. Label, sorotan, dan panah tetap oranye; bagian yang dibahas disorot (bagian lain diredupkan), organ tidak diwarnai ulang. Kredit wajib: kecil di kartu penutup + teks di caption (lihat `konten/naskah/kredit-gambar-organ.md`).
- **Gaya visual (keputusan Kang Adis 24 Des 2026, mulai video 77 dan video baru seterusnya): gabungan neumorphism + claymorphism.** Panel dan latar timbul/tenggelam lembut (bayangan ganda terang-gelap, warna krem senada); ikon, tombol, pil, dan tokoh gemuk membulat seperti tanah liat. Teks tetap kontras tinggi, warna tetap oranye merek, bayangan cokelat-krem (jangan sampai terbaca pink). Video yang sudah selesai (76 ke bawah, Hari 32 ke bawah) tidak diubah.
- Frame pertama sudah berisi teks pembuka (= gambar sampul).
- Penutup: logo TB + `temanbelajarjp.com`, tanpa kalimat ajakan.

## Suara
- Saat ini suara dibuat dengan **Gemini TTS (Google AI Studio), suara "Algenib"**. Model utama `gemini-2.5-flash-preview-tts`; cadangan saat kuota habis `gemini-3.1-flash-tts-preview`. Kuota gratis terbatas (±10 permintaan per model).
- API key **tidak pernah** ditulis di chat, file, atau commit.
- Naskah suara:
  - Bacaan Jepang ditulis romaji di naskah suara.
  - Kata berakhiran "n" ditulis "ng" (gyakuteng, shoukougung, barideeshong); di layar/subtitle tetap normal.
  - Nama Jepang ditulis "-sang" di naskah suara, "-san" di layar/subtitle.
  - Naskah dibagi 2 bagian, masing-masing ≤ ±1000 karakter.
- Bila kuota gratis habis, boleh pindah ke model TTS lain **setelah disetujui Kang Adis**.
- **Video panjang memakai suara klon Kang Adis dari ElevenLabs** (keputusan 30 Nov). Video panjang dibuat per unit setelah semua video pendek unit itu lengkap, ★★★ dulu.
  - Naskah untuk ElevenLabs (`eleven_multilingual_v2`): istilah Jepang di dalam kalimat Indonesia ditulis **hiragana/katakana**, jangan kanji (kanji dibaca bahasa Mandarin; hasil uji 23 Des). Batas file contoh klon 10 MB per file.
- Rujukan utama isi: materi di buku Kang Adis (tetap kalimat sendiri, nama buku tidak disebut).
- (Catatan lama) Pembuka 15–30 dtk dengan suara Kang Adis sendiri untuk video panjang (syarat monetisasi YouTube: konten massal mirip template tidak dimonetisasi, jadi perlu ciri khas sendiri).

## Hak cipta & akurasi
- Pakai kalimat sendiri; jangan sebut nama buku, jangan menyalin soal ujian resmi atau isi buku teks.
- Periksa semua materi sebelum tayang/dijual. Sumber cek: にほんごをまなぼう (aft.kaigo-nihongo.jp), 日本語でケアナビ (nihongodecarenavi.jp), MHLW, 社会福祉振興・試験センター.

## Privasi
Jangan merekam/mengunggah lansia, rekan kerja, gedung/mobil fasilitas, seragam, kartu identitas, atau menyebut nama tempat kerja. Gunakan maskot atau teks.

## Ajakan (CTA)
- Video materi dan HARI: **tidak ada CTA di dalam video** (keputusan Kang Adis 24 Des 2026); penutup hanya logo TB + `temanbelajarjp.com`.
- Promo (link bio TikTok belum bisa): "Yang mau materi gratisnya, komen MAU di kolom komentar." + "Follow Teman Belajar dulu, nanti saya kirim lewat DM."
- Hanya materi gratis (Paket Contoh Gratis, 50 Kosakata) sampai urusan izin jelas.

## Penyimpanan
- Utama: Google Drive "Teman belajar" (subfolder Dokument, Naskah Video, Video). Link ada di `konten/PRIVAT-catatan.md`.
- Video dikirim ke Kang Adis; Kang Adis mengunggah manual ke folder Drive "Video".
- Repositori ini: kode video, aturan, indeks naskah, riset, rencana sosmed.

## Struktur folder
```
.claude/agents/        definisi agen tim
konten/naskah/         INDEX.md (status & jawaban kuis), TEMPLATE.md, naskah promo & klip
konten/riset/          laporan pasar & kompetitor
konten/sosmed/         kalender, caption, strategi
konten/PRIVAT-*.md     catatan pribadi (link, produk, izin, tugas) — tidak di-commit
teman-belajar/         proyek video Remotion
```

## Skills tambahan
- `find-skills` (dari `vercel-labs/skills`) dan skill Remotion resmi (`remotion-dev/skills`: best-practices, captions, render, create, docs) terpasang di `.claude/skills/`, terkunci di `skills-lock.json`.
- Di ruang kerja cloud ini, perintah `npx skills` harus diawali `NODE_USE_ENV_PROXY=1` supaya bisa lewat proxy, contoh: `NODE_USE_ENV_PROXY=1 npx -y skills@latest find remotion`.
- Pasang skill baru hanya setelah disetujui Kang Adis, dan baca dulu `SKILL.md`-nya.
